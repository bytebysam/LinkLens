package com.linklens;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;

import java.util.LinkedHashSet;
import java.util.Set;

public class Main {

    public static void main(String[] args) throws Exception {

        String startUrl = "https://www.wikipedia.org";

        Document homepage = Jsoup.connect(startUrl)
                .timeout(10000)
                .get();

        System.out.println("Starting Crawler...");
        System.out.println("Homepage: " + homepage.title());

        Elements links = homepage.select("a[href]");

        Set<String> urls = new LinkedHashSet<>();

        for (Element link : links) {
            String url = link.attr("abs:href");

            if (url.startsWith("https://")
                    && url.contains("wikipedia.org")) {
                urls.add(url);
            }

            if (urls.size() == 5) {
                break;
            }
        }

        System.out.println("\nVisiting discovered pages...\n");

        for (String url : urls) {

            try {
                Document page = Jsoup.connect(url)
                        .timeout(10000)
                        .get();

                System.out.println("URL: " + url);
                System.out.println("Title: " + page.title());
                System.out.println("--------------------------");

            } catch (Exception e) {
                System.out.println("Failed: " + url);
                System.out.println("Reason: " + e.getMessage());
            }
        }

        System.out.println("\nCrawling completed!");
    }
}
