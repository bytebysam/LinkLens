
package com.linklens;

import org.jsoup.Connection;
import org.jsoup.Jsoup;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.InetAddress;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/images")
@CrossOrigin(origins = "http://localhost:5173")
public class ImageDownloadController {

    private static final int MAX_IMAGE_BYTES = 8 * 1024 * 1024;
    private static final int MAX_REDIRECTS = 5;

    @GetMapping("/download")
    public ResponseEntity<?> downloadImage(
            @RequestParam("url") String imageUrl) {

        try {
            String currentUrl = validatePublicUrl(imageUrl);

            for (int i = 0; i <= MAX_REDIRECTS; i++) {

                Connection.Response response = Jsoup.connect(currentUrl)
                        .userAgent("LinkLens/1.0")
                        .timeout(15000)
                        .maxBodySize(MAX_IMAGE_BYTES + 1)
                        .ignoreContentType(true)
                        .ignoreHttpErrors(true)
                        .followRedirects(false)
                        .execute();

                int status = response.statusCode();

                // Validate every redirect destination.
                if (status >= 300 && status < 400) {

                    String location = response.header("Location");

                    if (location == null || location.isBlank()) {
                        return error(
                                HttpStatus.BAD_GATEWAY,
                                "Invalid redirect from image server.");
                    }

                    currentUrl = validatePublicUrl(
                            URI.create(currentUrl)
                                    .resolve(location)
                                    .toString());

                    continue;
                }

                if (status < 200 || status >= 300) {
                    return error(
                            HttpStatus.BAD_GATEWAY,
                            "Image server returned HTTP status: " + status);
                }

                String contentType = response.contentType();

                if (contentType == null ||
                        !contentType.toLowerCase(Locale.ROOT)
                                .startsWith("image/")) {

                    return error(
                            HttpStatus.BAD_REQUEST,
                            "The supplied URL does not point to an image.");
                }

                String cleanContentType = contentType.split(";")[0].trim();

                String lengthHeader = response.header("Content-Length");

                if (lengthHeader != null) {
                    try {
                        if (Long.parseLong(lengthHeader) > MAX_IMAGE_BYTES) {
                            return error(
                                    HttpStatus.PAYLOAD_TOO_LARGE,
                                    "Image exceeds the 8 MB download limit.");
                        }
                    } catch (NumberFormatException ignored) {
                        // Actual body size is checked below.
                    }
                }

                byte[] imageBytes = response.bodyAsBytes();

                if (imageBytes.length == 0) {
                    return error(
                            HttpStatus.BAD_GATEWAY,
                            "The image file is empty.");
                }

                if (imageBytes.length > MAX_IMAGE_BYTES) {
                    return error(
                            HttpStatus.PAYLOAD_TOO_LARGE,
                            "Image exceeds the 8 MB download limit.");
                }

                String extension = getExtension(cleanContentType);

                HttpHeaders headers = new HttpHeaders();

                headers.setContentType(
                        MediaType.parseMediaType(cleanContentType));

                headers.setContentLength(imageBytes.length);

                headers.setContentDisposition(
                        ContentDisposition.attachment()
                                .filename(
                                        "linklens-image." + extension,
                                        StandardCharsets.UTF_8)
                                .build());

                headers.setCacheControl(CacheControl.noStore());

                return new ResponseEntity<>(
                        imageBytes,
                        headers,
                        HttpStatus.OK);
            }

            return error(
                    HttpStatus.BAD_GATEWAY,
                    "Too many redirects from image server.");

        } catch (IllegalArgumentException e) {

            return error(HttpStatus.BAD_REQUEST, e.getMessage());

        } catch (Exception e) {

            return error(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to download this image.");
        }
    }

    private String getExtension(String contentType) {

        return switch (contentType.toLowerCase(Locale.ROOT)) {
            case "image/jpeg", "image/jpg" -> "jpg";
            case "image/png" -> "png";
            case "image/gif" -> "gif";
            case "image/webp" -> "webp";
            case "image/avif" -> "avif";
            case "image/bmp" -> "bmp";
            case "image/tiff" -> "tiff";
            case "image/svg+xml" -> "svg";
            case "image/x-icon", "image/vnd.microsoft.icon" -> "ico";
            default -> "img";
        };
    }

    private ResponseEntity<Map<String, String>> error(
            HttpStatus status,
            String message) {

        return ResponseEntity.status(status)
                .body(Map.of("error", message));
    }

    private String validatePublicUrl(String value) {

        try {
            URI uri = URI.create(value.trim());

            String scheme = uri.getScheme();
            String host = uri.getHost();

            if (scheme == null ||
                    !(scheme.equalsIgnoreCase("http") ||
                            scheme.equalsIgnoreCase("https"))) {

                throw new IllegalArgumentException(
                        "Only HTTP and HTTPS image URLs are supported.");
            }

            if (host == null || uri.getUserInfo() != null) {
                throw new IllegalArgumentException(
                        "Invalid image URL.");
            }

            int port = uri.getPort();

            if (port != -1 &&
                    !(scheme.equalsIgnoreCase("http") && port == 80) &&
                    !(scheme.equalsIgnoreCase("https") && port == 443)) {

                throw new IllegalArgumentException(
                        "Non-standard ports are not allowed.");
            }

            String lowerHost = host.toLowerCase(Locale.ROOT);

            if (lowerHost.equals("localhost") ||
                    lowerHost.endsWith(".localhost") ||
                    lowerHost.endsWith(".local") ||
                    lowerHost.endsWith(".internal")) {

                throw new IllegalArgumentException(
                        "Local network addresses are not allowed.");
            }

            InetAddress[] addresses = InetAddress.getAllByName(host);

            if (addresses.length == 0) {
                throw new IllegalArgumentException(
                        "Image host could not be resolved.");
            }

            for (InetAddress address : addresses) {

                if (!isPublicAddress(address)) {
                    throw new IllegalArgumentException(
                            "Private or restricted network addresses are not allowed.");
                }
            }

            return uri.toASCIIString();

        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalArgumentException(
                    "Invalid or unreachable image URL.");
        }
    }

    private boolean isPublicAddress(InetAddress address) {

        if (address.isAnyLocalAddress() ||
                address.isLoopbackAddress() ||
                address.isLinkLocalAddress() ||
                address.isSiteLocalAddress() ||
                address.isMulticastAddress()) {

            return false;
        }

        byte[] bytes = address.getAddress();

        if (bytes.length == 4) {

            int a = bytes[0] & 0xFF;
            int b = bytes[1] & 0xFF;

            if (a == 0 || a == 10 || a == 127 || a >= 224) {
                return false;
            }

            if (a == 169 && b == 254) {
                return false;
            }

            if (a == 172 && b >= 16 && b <= 31) {
                return false;
            }

            if (a == 192 &&
                    (b == 0 || b == 168)) {
                return false;
            }

            if (a == 100 && b >= 64 && b <= 127) {
                return false;
            }

            if (a == 198 && (b == 18 || b == 19)) {
                return false;
            }

            return true;
        }

        // Only allow globally routable IPv6 unicast addresses.
        return bytes.length == 16 &&
                (bytes[0] & 0xE0) == 0x20 &&
                (bytes[0] & 0xFE) != 0xFC;
    }
}
