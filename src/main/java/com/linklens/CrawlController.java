
package com.linklens;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/crawl")
@CrossOrigin(origins = "http://localhost:5173")
public class CrawlController {

    private final CrawlerService crawlerService;

    public CrawlController(CrawlerService crawlerService) {
        this.crawlerService = crawlerService;
    }

    @PostMapping("/start")
    public ResponseEntity<Map<String, String>> startCrawl(
            @RequestBody StartCrawlRequest request) {

        if (request.startUrl() == null || request.startUrl().isBlank()) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Starting URL cannot be empty"));
        }

        String sessionId = crawlerService.startCrawl(request.startUrl());

        return ResponseEntity.ok(
                Map.of(
                        "message", "Crawl started successfully",
                        "sessionId", sessionId));
    }

    @GetMapping("/{sessionId}")
    public ResponseEntity<?> getCrawlStatistics(
            @PathVariable String sessionId) {

        CrawlState crawlState = crawlerService.getCrawlSession(sessionId);

        if (crawlState == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Crawl session not found"));
        }

        return ResponseEntity.ok(
                Map.of(
                        "sessionId", sessionId,
                        "discoveredUrls", crawlState.getDiscoveredCount(),
                        "successfulPages", crawlState.getSuccessfulCount(),
                        "failedPages", crawlState.getFailedCount(),
                        "activePages", crawlState.getActiveCount(),
                        "pendingUrls", crawlState.getPendingCount()));
    }

    public record StartCrawlRequest(String startUrl) {
    }
}
