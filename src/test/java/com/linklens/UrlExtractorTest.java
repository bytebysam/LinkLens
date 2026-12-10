package com.linklens;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class UrlExtractorTest {

    @Test
    void shouldExtractWikipediaUrls() {

        String html = """
                <a href="https://en.wikipedia.org/">English</a>
                <a href="https://ja.wikipedia.org/">Japanese</a>
                <a href="https://google.com/">Google</a>
                """;

        Document document = Jsoup.parse(html);

        List<String> urls = UrlExtractor.extractWikipediaUrls(document);

        assertEquals(2, urls.size());
        assertTrue(urls.contains("https://en.wikipedia.org/"));
        assertTrue(urls.contains("https://ja.wikipedia.org/"));
    }

    @Test
    void shouldRemoveDuplicateUrls() {

        String html = """
                <a href="https://en.wikipedia.org/">English</a>
                <a href="https://en.wikipedia.org/">English Again</a>
                """;

        Document document = Jsoup.parse(html);

        List<String> urls = UrlExtractor.extractWikipediaUrls(document);

        assertEquals(1, urls.size());
    }

    @Test
    void shouldReturnEmptyListWhenNoValidUrlsExist() {

        String html = """
                <a href="https://google.com/">Google</a>
                <a href="https://github.com/">GitHub</a>
                """;

        Document document = Jsoup.parse(html);

        List<String> urls = UrlExtractor.extractWikipediaUrls(document);

        assertTrue(urls.isEmpty());
    }
}
