package com.linklens;

import org.springframework.stereotype.Service;

import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

@Service
public class CrawlerService {

    private static final int WORKER_COUNT = 4;
    private static final int MAX_PAGES = 20;

    private final ExecutorService crawlCoordinator = Executors.newCachedThreadPool();

    public String startCrawl(String startUrl) {

        String sessionId = UUID.randomUUID().toString();

        CrawlState crawlState = new CrawlState(MAX_PAGES);

        crawlState.scheduleUrl(startUrl);

        crawlCoordinator.submit(() -> runCrawl(crawlState));

        return sessionId;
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