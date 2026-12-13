
package com.linklens;

import org.springframework.stereotype.Service;

import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

@Service
public class CrawlerService {

    private static final int WORKER_COUNT = 4;
    private static final int MAX_PAGES = 20;

    private final ExecutorService crawlCoordinator = Executors.newCachedThreadPool();

    private final ConcurrentHashMap<String, CrawlState> crawlSessions = new ConcurrentHashMap<>();

    public String startCrawl(String startUrl) {

        String sessionId = UUID.randomUUID().toString();

        CrawlState crawlState = new CrawlState(MAX_PAGES);

        crawlSessions.put(sessionId, crawlState);

        crawlState.scheduleUrl(startUrl);

        crawlCoordinator.submit(() -> runCrawl(crawlState));

        return sessionId;
    }

    public CrawlState getCrawlSession(String sessionId) {
        return crawlSessions.get(sessionId);
    }

    private void runCrawl(CrawlState crawlState) {

        ExecutorService workers = Executors.newFixedThreadPool(WORKER_COUNT);

        try {
            for (int i = 0; i < WORKER_COUNT; i++) {
                workers.submit(new PageWorker(crawlState));
            }

            workers.shutdown();

            if (!workers.awaitTermination(2, TimeUnit.MINUTES)) {
                workers.shutdownNow();
            }

        } catch (InterruptedException e) {
            workers.shutdownNow();
            Thread.currentThread().interrupt();
        }
    }

    public void shutdown() {
        crawlCoordinator.shutdown();
    }
}
