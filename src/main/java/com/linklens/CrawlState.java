package com.linklens;

import java.util.Set;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.atomic.AtomicInteger;

public class CrawlState {

    private final BlockingQueue<String> urlQueue =
            new LinkedBlockingQueue<>();

    private final Set<String> discoveredUrls =
            ConcurrentHashMap.newKeySet();

    private final AtomicInteger activePages = new AtomicInteger(0);

    private final int maxPages;

    public CrawlState(int maxPages) {
        this.maxPages = maxPages;
    }

    public synchronized boolean scheduleUrl(String url) {

        if (discoveredUrls.size() >= maxPages) {
            return false;
        }

        if (discoveredUrls.add(url)) {
            urlQueue.add(url);
            return true;
        }

        return false;
    }

    public BlockingQueue<String> getUrlQueue() {
        return urlQueue;
    }

    public boolean isDiscovered(String url) {
        return discoveredUrls.contains(url);
    }

    public int getDiscoveredCount() {
        return discoveredUrls.size();
    }

    public void pageStarted() {
        activePages.incrementAndGet();
    }

    public void pageFinished() {
        activePages.decrementAndGet();
    }

    public boolean isFinished() {
        return urlQueue.isEmpty() && activePages.get() == 0;
    }
}
