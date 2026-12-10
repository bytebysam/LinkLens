# LinkLens

A Java-based multithreaded web crawler built to explore concurrent task processing, shared work queues, and thread-safe URL tracking.

LinkLens fetches the Wikipedia homepage, discovers a small set of language-specific Wikipedia links, and processes those URLs concurrently using a configurable Java thread pool.

> **Project status:** Learning project in active development. The current version processes a limited set of links discovered from the start page; recursive crawling and production-grade crawl policies are planned, not yet implemented.

## Why LinkLens?

The project is a hands-on exploration of Java concurrency through a practical networking task. It demonstrates how independent workers can share work safely, how a thread pool manages concurrent tasks, and how duplicate discoveries can be tracked with concurrent collections.

## Current features

- **HTML parsing:** Uses [Jsoup](https://jsoup.org/) to fetch and parse the start page.
- **Link extraction:** Selects language-specific Wikipedia homepage links.
- **Shared work queue:** Uses `LinkedBlockingQueue` to distribute URLs among workers.
- **Concurrent processing:** Uses `ExecutorService` with a fixed-size thread pool.
- **Thread-safe URL tracking:** Uses `ConcurrentHashMap.newKeySet()` to avoid adding the same discovered URL more than once during initial discovery.
- **Configurable limits:** Worker count and the number of URLs collected from the start page are controlled by constants.
- **Basic failure handling:** Reports failed page requests without stopping the other workers.
- **Graceful worker signalling:** Uses queue stop signals and executor shutdown/termination handling.

## Tech stack

| Technology | Purpose |
|---|---|
| Java 25 | Core language and concurrency APIs |
| Maven | Build and dependency management |
| Jsoup 1.20.1 | HTTP fetching and HTML parsing |
| ExecutorService | Worker-thread pool |
| BlockingQueue | Shared URL work queue |
| ConcurrentHashMap | Thread-safe URL set |

## How it works

1. The application fetches the Wikipedia homepage.
2. Jsoup extracts matching language-specific Wikipedia links.
3. A concurrent set tracks URLs discovered from the homepage, while a blocking queue stores the URLs to process.
4. A fixed thread pool starts the configured number of `PageWorker` tasks.
5. Each worker takes a URL from the shared queue, fetches the page, and prints its title.
6. Stop signals tell the workers to finish, and the executor is shut down.

```text
Wikipedia homepage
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
  Fetch + title           Fetch + title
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
- Internet connection

Verify your installations:

```powershell
java -version
mvn -version
```

### Build

Clone the repository:

```powershell
git clone https://github.com/bytebysam/LinkLens.git
cd LinkLens
```

Compile the project:

```powershell
mvn clean compile
```

### Run

```powershell
mvn org.codehaus.mojo:exec-maven-plugin:3.5.0:java "-Dexec.mainClass=com.linklens.Main"
```

The application prints the worker name, URL, and page title for each processed page. Network responses can vary; a website may reject or rate-limit a request.

## Configuration

The current settings are in `Main.java`:

```java
private static final int WORKER_COUNT = 4;
private static final int MAX_PAGES = 5;
```

- `WORKER_COUNT` controls the number of worker tasks in the fixed thread pool.
- `MAX_PAGES` currently limits how many matching URLs are collected from the homepage. It is **not yet a recursive crawl-depth or total-site page limit**.

## Project structure

```text
LinkLens/
├── src/
│   └── main/
│       └── java/
│           └── com/
│               └── linklens/
│                   ├── Main.java
│                   └── PageWorker.java
├── .gitignore
└── pom.xml
```

## Engineering concepts explored

- Creating concurrent workers with `Runnable`
- Managing threads with `ExecutorService`
- Coordinating work with `BlockingQueue`
- Tracking shared state with concurrent collections
- Handling network exceptions and worker shutdown

## Roadmap

- [ ] Add automated tests for URL filtering and queue behaviour
- [ ] Separate URL discovery, fetching, and result handling into focused components
- [ ] Track visited URLs across the full crawl lifecycle
- [ ] Discover links from fetched pages and support bounded recursive crawling
- [ ] Add crawl statistics (successful requests, failures, and elapsed time)
- [ ] Add configurable request delays, domain limits, and robots.txt handling
- [ ] Export crawl results to CSV or JSON
- [ ] Add structured logging and clearer configuration

## Responsible crawling

This project currently uses a small URL limit and a request timeout. Any expansion should respect each site's robots.txt policy, terms of service, rate limits, and server capacity. Do not use the crawler for aggressive or unauthorized scraping.

## Author

**Sam**  
Computer Science student | Java | Data Structures | Concurrency

- GitHub: [@bytebysam](https://github.com/bytebysam)
- Project repository: [LinkLens](https://github.com/bytebysam/LinkLens)

---

If you're reviewing this project, the source code is intentionally kept small so the concurrency flow can be followed from URL discovery to worker execution.
