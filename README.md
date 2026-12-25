# LinkLens

**A web crawling and image discovery application built with Java and React.**

LinkLens brings together two ways of exploring the web: a multithreaded crawler that fetches and processes pages, and an image search feature that helps users find, preview, filter, and download images.

The crawler explores Java concurrency through worker threads, shared queues, and thread-safe URL tracking. The image search feature uses a SearXNG instance through a Spring Boot API, with a React interface for browsing image results.

> **Project status:** The repository contains a working crawler prototype and an image search interface with backend integration. Recursive crawling and the comments collection/analysis feature are not included in the current scope.

## What LinkLens can do

- **Crawl web pages:** Fetch and process discovered URLs using multiple Java worker threads.
- **Search for images:** Search image results through SearXNG using a keyword.
- **Browse image results:** View previews, titles, source pages, and available image dimensions.
- **Filter results:** Narrow image results by landscape, portrait, or square orientation.
- **Download images:** Use the backend download endpoint to download selected images.
- **Track URLs safely:** Use concurrent collections to manage discovered URLs during crawling.

## Tech stack

| Technology | Purpose |
|---|---|
| Java 25 | Crawler and Spring Boot backend |
| Spring Boot | REST API for crawling and image search |
| React, TypeScript, Vite | Frontend interface |
| SearXNG | Image search provider |
| Jsoup | HTML fetching and parsing |
| ExecutorService | Concurrent crawler workers |
| BlockingQueue | Shared URL work queue |
| ConcurrentHashMap | Thread-safe URL tracking |
| Maven | Java build and dependency management |

## Web crawler

The crawler is a hands-on exploration of Java concurrency. It fetches a starting page, extracts matching links, and processes URLs concurrently.

Current crawler concepts include:
- Creating concurrent workers with `Runnable`
- Managing threads with `ExecutorService`
- Coordinating work with `BlockingQueue`
- Tracking shared state with concurrent collections
- Handling network exceptions and worker shutdown

The current crawler processes a limited set of discovered links. Recursive crawling and production-grade crawl policies are planned, not yet implemented.

## Image search

The image search feature lets users enter a keyword and browse image results returned by a locally configured SearXNG instance.

It currently supports:
- Keyword-based image search
- Image previews and source-page links
- Available image dimensions and result metadata
- Orientation filters for landscape, portrait, and square images
- Duplicate and relevance filtering in the backend
- Image downloads through the Spring Boot API

The frontend sends search requests to the backend, which queries SearXNG and returns structured image results. The SearXNG service must be running for image search to work.

## How the crawler works

1. The application fetches a starting webpage.
2. Jsoup extracts matching links.
3. A concurrent set tracks discovered URLs, while a blocking queue stores URLs to process.
4. A fixed thread pool starts the configured worker tasks.
5. Each worker takes a URL from the shared queue, fetches the page, and processes its title.
6. Stop signals allow workers to finish, and the executor is shut down.

```text
Starting webpage
       |
       v
   Jsoup parser
       |
       v
 Discovered URLs ------> Concurrent URL set
       |
       v
  LinkedBlockingQueue
       |
       +----------------------+
       |                      |
       v                      v
   Worker 1               Worker 2 ... Worker N
       |                      |
       v                      v
  Fetch + process         Fetch + process
       |                      |
       +----------+-----------+
                  |
                  v
          Executor shutdown
```

## Getting started

### Prerequisites

- JDK 25 or later
- Apache Maven 3.10 or later
- Node.js and npm
- Docker (for running the SearXNG service)
- Internet connection

Verify your installations:

```powershell
java -version
mvn -version
node -version
npm -version
```

### Backend

Clone the repository:

```powershell
git clone https://github.com/bytebysam/LinkLens.git
cd LinkLens
```

Build and run the Spring Boot application using your preferred Maven workflow.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

The frontend expects the backend at `http://localhost:8080`. The image search API expects SearXNG at `http://localhost:8081` by default; this can be changed using the `linklens.searxng.base-url` application property.

## Project structure

```text
LinkLens/
├── frontend/
│   └── src/
│       ├── App.tsx
│       └── ImageSearch.tsx
├── src/
│   ├── main/java/com/linklens/
│   │   ├── CrawlerService.java
│   │   ├── PageWorker.java
│   │   ├── SearxngImageSearchController.java
│   │   └── ImageDownloadController.java
│   └── test/
├── searxng/
├── pom.xml
└── README.md
```

## What's next

- Expand the crawler to support bounded recursive crawling.
- Add crawl statistics and configurable crawl limits.
- Improve automated tests and error handling.
- Continue refining image search and result handling.

## Responsible use

Use crawling and image search responsibly. Respect website terms, robots.txt policies, rate limits, copyright, and the rights of image owners. Check image licences and usage terms before reusing or publishing downloaded images.

## Author

**Sam** — Computer Science student

- GitHub: [@bytebysam](https://github.com/bytebysam)
- Project: [LinkLens](https://github.com/bytebysam/LinkLens)
