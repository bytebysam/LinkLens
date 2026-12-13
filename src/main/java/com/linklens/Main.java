
package com.linklens;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

public class Main {

    private static final int WORKER_COUNT = 4;
    private static final int MAX_PAGES = 20;

    public static void main(String[] args) {

        String startUrl = "https://www.wikipedia.org";

        CrawlState crawlState = new CrawlState(MAX_PAGES);

        ExecutorService executor =
                Executors.newFixedThreadPool(WORKER_COUNT);

        try {
            System.out.println("================================");
            System.out.println("   LINKLENS MULTITHREADED CRAWLER");
            System.out.println("================================");

            System.out.println("Starting URL: " + startUrl);
            System.out.println("Worker threads: " + WORKER_COUNT);
            System.out.println("Maximum pages: " + MAX_PAGES);

            crawlState.scheduleUrl(startUrl);

            System.out.println("\nStarting workers...\n");

            for (int i = 0; i < WORKER_COUNT; i++) {
                executor.submit(new PageWorker(crawlState));
            }

            executor.shutdown();

            if (!executor.awaitTermination(2, TimeUnit.MINUTES)) {
                System.out.println("Crawl timed out. Stopping workers...");
                executor.shutdownNow();
            }

            System.out.println("\n================================");
            System.out.println("         CRAWL COMPLETED");
            System.out.println("================================");

            System.out.println("\n========== CRAWL STATISTICS ==========");

            System.out.println("URLs Discovered    : "
                    + crawlState.getDiscoveredCount());

            System.out.println("Pages Successful   : "
                    + crawlState.getSuccessfulCount());

            System.out.println("Pages Failed       : "
                    + crawlState.getFailedCount());

            System.out.println("Active Pages       : "
                    + crawlState.getActiveCount());

            System.out.println("Pending URLs       : "
                    + crawlState.getPendingCount());

            System.out.println("======================================");

        } catch (InterruptedException e) {
            executor.shutdownNow();
            Thread.currentThread().interrupt();
            System.out.println("Crawler interrupted.");

        } catch (Exception e) {
            executor.shutdownNow();
            System.out.println("Crawler error: " + e.getMessage());
        }
    }
}
