package com.linklens;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;

import java.util.List;

public class PageWorker implements Runnable {

    private final List<String> urls;

    public PageWorker(List<String> urls) {
        this.urls = urls;
    }

    @Override
    public void run() {

        for (String url : urls) {

            try {
                Document page = Jsoup.connect(url)
                        .userAgent("LinkLens/1.0")
                        .timeout(10000)
                        .get();

                System.out.println("\nWorker: " +
                        Thread.currentThread().getName());

                System.out.println("URL: " + url);
                System.out.println("Title: " + page.title());

            } catch (Exception e) {
                System.out.println("\nWorker: " +
                        Thread.currentThread().getName());

                System.out.println("Failed: " + url);
                System.out.println("Reason: " + e.getMessage());
            }
        }
    }
}
