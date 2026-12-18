package com.linklens;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.net.URI;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/images")
@CrossOrigin(origins = "http://localhost:5173")
public class SearxngImageSearchController {

    private static final int MAX_RESULTS = 48;

    private static final Pattern RESOLUTION_PATTERN =
            Pattern.compile("(\\d+)\\s*[x×]\\s*(\\d+)", Pattern.CASE_INSENSITIVE);

    private static final Pattern TOKEN_PATTERN =
            Pattern.compile("[\\p{L}\\p{N}]+");

    private final RestClient searxngClient;

    public SearxngImageSearchController(
            @Value("${linklens.searxng.base-url:http://localhost:8081}")
            String searxngBaseUrl) {
        this.searxngClient = RestClient.create(searxngBaseUrl);
    }

    @PostMapping(
            value = "/search",
            consumes = MediaType.APPLICATION_JSON_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> searchImages(@RequestBody SearchRequest request) {

        if (request == null || request.query() == null ||
                request.query().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Enter a search keyword."));
        }

        String query = request.query().trim().replaceAll("\\s+", " ");

        if (query.length() > 200) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error",
                            "Search keywords must be 200 characters or fewer."));
        }

        try {
            Map<String, Object> searchResponse = searxngClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/search")
                            .queryParam("q", query)
                            .queryParam("categories", "images")
                            .queryParam("format", "json")
                            .build())
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() { });

            if (searchResponse == null) {
                return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                        .body(Map.of("error",
                                "SearXNG returned an empty response."));
            }

            List<ImageSearchResult> images = mapRelevantResults(
                    searchResponse.get("results"), query);

            return ResponseEntity.ok(new ImageSearchResponse(
                    query,
                    images.size(),
                    List.copyOf(images),
                    "SearXNG",
                    "Results are filtered using search metadata."));

        } catch (RestClientException exception) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("error",
                            "Unable to reach SearXNG. Check port 8081."));
        }
    }

    private List<ImageSearchResult> mapRelevantResults(
            Object rawResults, String query) {

        if (!(rawResults instanceof List<?> resultList)) {
            return List.of();
        }

        Set<String> queryTokens = tokenize(query);
        Map<String, ImageSearchResult> uniqueImages = new LinkedHashMap<>();

        for (Object item : resultList) {

            if (!(item instanceof Map<?, ?> result)) {
                continue;
            }

            String imageUrl = text(result.get("img_src"));

            if (!isHttpUrl(imageUrl) || uniqueImages.containsKey(imageUrl)) {
                continue;
            }

            String title = text(result.get("title"));
            String description = text(result.get("content"));
            String sourcePageUrl = text(result.get("url"));

            String searchableText = String.join(
                    " ", title, description, sourcePageUrl, imageUrl);

            Set<String> resultTokens = tokenize(searchableText);

            // Every search term must be present in the result metadata.
            if (!resultTokens.containsAll(queryTokens)) {
                continue;
            }

            // Prevent neighbouring BMW M models from replacing the requested model.
            if (isDifferentBmwMModel(queryTokens,
                    title + " " + sourcePageUrl)) {
                continue;
            }

            String previewUrl = text(result.get("thumbnail_src"));

            if (!isHttpUrl(previewUrl)) {
                previewUrl = text(result.get("thumbnail"));
            }

            if (!isHttpUrl(previewUrl)) {
                previewUrl = imageUrl;
            }

            String engine = text(result.get("engine"));

            Integer width = null;
            Integer height = null;

            Matcher resolution = RESOLUTION_PATTERN.matcher(
                    text(result.get("resolution")));

            if (resolution.find()) {
                width = parseDimension(resolution.group(1));
                height = parseDimension(resolution.group(2));
            }

            uniqueImages.put(imageUrl, new ImageSearchResult(
                    imageUrl,
                    previewUrl,
                    description,
                    title,
                    sourcePageUrl,
                    width,
                    height,
                    engine));

            if (uniqueImages.size() >= MAX_RESULTS) {
                break;
            }
        }

        return new ArrayList<>(uniqueImages.values());
    }

    private boolean isDifferentBmwMModel(
            Set<String> queryTokens, String resultTitleAndSource) {

        if (!queryTokens.contains("bmw")) {
            return false;
        }

        String requestedModel = queryTokens.stream()
                .filter(token -> token.matches("m[1-8]"))
                .findFirst()
                .orElse(null);

        if (requestedModel == null) {
            return false;
        }

        return tokenize(resultTitleAndSource).stream()
                .anyMatch(token ->
                        token.matches("m[1-8]") &&
                        !token.equals(requestedModel));
    }

    private Set<String> tokenize(String value) {

        Set<String> tokens = new LinkedHashSet<>();

        Matcher matcher = TOKEN_PATTERN.matcher(
                value == null ? "" : value.toLowerCase());

        while (matcher.find()) {
            tokens.add(matcher.group());
        }

        return tokens;
    }

    private boolean isHttpUrl(String value) {

        if (value == null || value.isBlank()) {
            return false;
        }

        try {
            URI uri = URI.create(value.trim());
            String scheme = uri.getScheme();

            return uri.getHost() != null &&
                    ("http".equalsIgnoreCase(scheme) ||
                     "https".equalsIgnoreCase(scheme));

        } catch (IllegalArgumentException exception) {
            return false;
        }
    }

    private Integer parseDimension(String value) {
        try {
            return Integer.valueOf(value);
        } catch (NumberFormatException exception) {
            return null;
        }
    }

    private String text(Object value) {
        return value == null ? "" : value.toString().trim();
    }

    public record SearchRequest(String query) { }

    public record ImageSearchResult(
            String imageUrl,
            String previewUrl,
            String altText,
            String title,
            String sourcePageUrl,
            Integer width,
            Integer height,
            String engine) { }

    public record ImageSearchResponse(
            String query,
            int totalImages,
            List<ImageSearchResult> images,
            String provider,
            String relevanceNote) { }
}