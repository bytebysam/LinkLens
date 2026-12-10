package com.linklens;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;

import java.util.Set;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

public class Main {

    private static final String STOP = "STOP";

    private static final int WORKER_COUNT = 4;
    private static final int MAX_PAGES = 5;

    public static void main(String[] args) {

        BlockingQueue<String> urlQueue = new LinkedBlockingQueue<>();

        Set<String> discoveredUrls = ConcurrentHashMap.newKeySet();

        ExecutorService executor = null;

        try {
            String startUrl = "https://www.wikipedia.org";

            Document homepage = Jsoup.connect(startUrl)
                    .userAgent("LinkLens/1.0")
                    .timeout(10000)
                    .get();

            System.out.println("LinkLens Multithreaded Crawler");
            System.out.println("Homepage: " + homepage.title());

            Elements links = homepage.select("a[href]");

            for (Element link : links) {

                String url = link.attr("abs:href");

                if (url.matches("https://[a-z0-9-]+\\.wikipedia\\.org/?")
                        && discoveredUrls.add(url)) {

                    urlQueue.add(url);
                }

                if (urlQueue.size() >= MAX_PAGES) {
                    break;
                }
            }

            executor = Executors.newFixedThreadPool(WORKER_COUNT);

            System.out.println("\nWorkers: " + WORKER_COUNT);
            System.out.println("Maximum pages: " + MAX_PAGES);
            System.out.println("\nStarting crawler...");

            for (int i = 0; i < WORKER_COUNT; i++) {
                executor.submit(new PageWorker(urlQueue));
            }

            for (int i = 0; i < WORKER_COUNT; i++) {
                urlQueue.put(STOP);
            }

            executor.shutdown();

            if (!executor.awaitTermination(30, TimeUnit.SECONDS)) {
                executor.shutdownNow();
                System.out.println("Some workers did not finish in time.");
            }

            System.out.println("\nCrawling completed!");
            System.out.println("Unique URLs discovered: "
                    + discoveredUrls.size());

        } catch (Exception e) {

            System.out.println("Crawler error: " + e.getMessage());

            if (executor != null) {
                executor.shutdownNow();
            }
        }
    }
}
