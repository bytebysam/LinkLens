package com.linklens;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.atomic.AtomicInteger;

public class CrawlState {

    private final BlockingQueue<String> urlQueue =
            new LinkedBlockingQueue<>();

    private final Set<String> discoveredUrls =
            ConcurrentHashMap.newKeySet();

    private final AtomicInteger successfulPages =
            new AtomicInteger(0);

    private final AtomicInteger failedPages =
            new AtomicInteger(0);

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

    public synchronized void pageFinished(boolean successful) {

        if (successful) {
            successfulPages.incrementAndGet();
        } else {
            failedPages.incrementAndGet();
        }

        activePages--;
        notifyAll();
    }

    public synchronized void pageFinished() {
        activePages--;
        notifyAll();
    }

    public int getDiscoveredCount() {
        return discoveredUrls.size();
    }

    public int getSuccessfulCount() {
        return successfulPages.get();
    }

    public int getFailedCount() {
        return failedPages.get();
    }

    public synchronized int getActiveCount() {
        return activePages;
    }

    public int getPendingCount() {
        return urlQueue.size();
    }
}
