package com.linklens;

import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;

import java.util.ArrayList;
import java.util.List;

public class UrlExtractor {

    public static List<String> extractWikipediaUrls(Document page) {

        List<String> urls = new ArrayList<>();

        Elements links = page.select("a[href]");

        for (Element link : links) {

            String url = link.attr("abs:href");

            if (UrlValidator.isValidWikipediaUrl(url)
                    && !urls.contains(url)) {
                urls.add(url);
            }
        }

        return urls;
    }
}
