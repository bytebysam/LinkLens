package com.linklens;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.BlockingQueue;

public class CrawlState {

    private final BlockingQueue<String> urlQueue =
            new LinkedBlockingQueue<>();

    private final Set<String> discoveredUrls =
            ConcurrentHashMap.newKeySet();

    private final int maxPages;

    private int activePages = 0;

    public CrawlState(int maxPages) {
        this.maxPages = maxPages;
    }

    public synchronized boolean scheduleUrl(String url) {

        if (discoveredUrls.size() >= maxPages) {
            return false;
        }

        if (discoveredUrls.add(url)) {
            urlQueue.add(url);
            notifyAll();
            return true;
        }

        return false;
    }

    public synchronized String takeNextUrl()
            throws InterruptedException {

        while (urlQueue.isEmpty() && activePages > 0) {
            wait();
        }

        if (urlQueue.isEmpty()) {
            return null;
        }

        activePages++;

        return urlQueue.remove();
    }

    public synchronized void pageFinished() {
        activePages--;
        notifyAll();
    }

    public int getDiscoveredCount() {
        return discoveredUrls.size();
    }
}
