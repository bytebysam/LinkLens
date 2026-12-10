package com.linklens;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;

import java.util.ArrayList;
import java.util.List;

public class Main {

    public static void main(String[] args) throws InterruptedException {

        try {
            String startUrl = "https://www.wikipedia.org";

            Document homepage = Jsoup.connect(startUrl)
                    .userAgent("LinkLens/1.0")
                    .timeout(10000)
                    .get();

            System.out.println("LinkLens Multithreaded Crawler");
            System.out.println("Homepage: " + homepage.title());

            Elements links = homepage.select("a[href]");
            List<String> urls = new ArrayList<>();

            for (Element link : links) {
                String url = link.attr("abs:href");

                if (url.matches("https://[a-z0-9-]+\\.wikipedia\\.org/?")
                        && !urls.contains(url)) {
                    urls.add(url);
                }

                if (urls.size() == 2) {
                    break;
                }
            }

            List<String> worker1Urls = new ArrayList<>();
            List<String> worker2Urls = new ArrayList<>();

            for (int i = 0; i < urls.size(); i++) {
                if (i % 2 == 0) {
                    worker1Urls.add(urls.get(i));
                } else {
                    worker2Urls.add(urls.get(i));
                }
            }

            Thread worker1 = new Thread(
                    new PageWorker(worker1Urls), "Worker-1");

            Thread worker2 = new Thread(
                    new PageWorker(worker2Urls), "Worker-2");

            System.out.println("\nStarting workers...");

            worker1.start();
            worker2.start();

            worker1.join();
            worker2.join();

            System.out.println("\nAll workers completed!");

        } catch (Exception e) {
            System.out.println("Crawler error: " + e.getMessage());
        }
    }
}
