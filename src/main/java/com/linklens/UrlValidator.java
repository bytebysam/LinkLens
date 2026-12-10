package com.linklens;

public class UrlValidator {

    private static final String WIKIPEDIA_PATTERN =
            "https://[a-z0-9-]+\\.wikipedia\\.org/?";

    public static boolean isValidWikipediaUrl(String url) {

        if (url == null) {
            return false;
        }

        return url.matches(WIKIPEDIA_PATTERN);
    }
}
