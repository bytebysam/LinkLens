package com.linklens;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class UrlValidatorTest {

    @Test
    void shouldAcceptValidWikipediaUrls() {
        assertTrue(UrlValidator.isValidWikipediaUrl("https://en.wikipedia.org/"));
        assertTrue(UrlValidator.isValidWikipediaUrl("https://ja.wikipedia.org/"));
        assertTrue(UrlValidator.isValidWikipediaUrl("https://de.wikipedia.org"));
    }

    @Test
    void shouldRejectInvalidUrls() {
        assertFalse(UrlValidator.isValidWikipediaUrl("http://en.wikipedia.org"));
        assertFalse(UrlValidator.isValidWikipediaUrl("https://google.com"));
        assertFalse(UrlValidator.isValidWikipediaUrl(null));
    }
}
