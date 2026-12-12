package com.linklens;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;

public class PageWorker implements Runnable {

    private final CrawlState crawlState;

    public PageWorker(CrawlState crawlState) {
        this.crawlState = crawlState;
    }

    @Override
    public void run() {

        while (!Thread.currentThread().isInterrupted()) {

            String url;

            try {
                url = crawlState.takeNextUrl();

                if (url == null) {
                    break;
                }

            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            }

            try {
                Document page = Jsoup.connect(url)
                        .userAgent("LinkLens/1.0")
                        .timeout(10000)
                        .get();

                System.out.println("\nWorker: "
                        + Thread.currentThread().getName());

                System.out.println("URL: " + url);
                System.out.println("Title: " + page.title());

                for (String discoveredUrl :
                        UrlExtractor.extractWikipediaUrls(page)) {

                    crawlState.scheduleUrl(discoveredUrl);
                }

            } catch (Exception e) {

                System.out.println("\nFailed: " + url);
                System.out.println("Reason: " + e.getMessage());

            } finally {
                crawlState.pageFinished();
            }
        }
    }
}
