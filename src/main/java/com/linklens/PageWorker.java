package com.linklens;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;

import java.util.concurrent.BlockingQueue;

public class PageWorker implements Runnable {

    private final BlockingQueue<String> urlQueue;
    private static final String STOP = "STOP";

    public PageWorker(BlockingQueue<String> urlQueue) {
        this.urlQueue = urlQueue;
    }

    @Override
    public void run() {

        try {
            while (true) {

                String url = urlQueue.take();

                if (url.equals(STOP)) {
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

                } catch (Exception e) {
                    System.out.println("\nFailed: " + url);
                    System.out.println("Reason: " + e.getMessage());
                }
            }

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
