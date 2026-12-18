
import { useEffect, useState, type FormEvent } from 'react'
import './App.css'
import ImageSearch from './ImageSearch'

type CrawlStats = {
  discoveredUrls: number
  successfulPages: number
  failedPages: number
  activePages: number
  pendingUrls: number
}

type StartCrawlResponse = {
  message: string
  sessionId: string
}

type Page =
  | 'Overview'
    | 'Image Search'
  | 'Crawler Control'
  | 'URL Explorer'
  | 'Workers'
  | 'Analytics'
  | 'Crawl History'
  | 'Settings'

const workers = [
  {
    name: 'Worker 01',
    status: 'Idle',
    color: 'idle',
    task: 'Waiting for URLs',
    completed: 12,
    uptime: '00:04:32',
  },
  {
    name: 'Worker 02',
    status: 'Active',
    color: 'active',
    task: 'Processing en.wikipedia.org',
    completed: 28,
    uptime: '00:04:32',
  },
  {
    name: 'Worker 03',
    status: 'Active',
    color: 'active',
    task: 'Processing ja.wikipedia.org',
    completed: 19,
    uptime: '00:04:32',
  },
  {
    name: 'Worker 04',
    status: 'Idle',
    color: 'idle',
    task: 'Waiting for URLs',
    completed: 9,
    uptime: '00:04:32',
  },
]

const urls = [
  { url: 'en.wikipedia.org', title: 'English Wikipedia', status: 'Completed', time: '1.2s' },
  { url: 'ja.wikipedia.org', title: 'Japanese Wikipedia', status: 'Processing', time: '0.8s' },
  { url: 'de.wikipedia.org', title: 'German Wikipedia', status: 'Completed', time: '1.5s' },
  { url: 'fr.wikipedia.org', title: 'French Wikipedia', status: 'Queued', time: '-' },
]

const icons: Record<string, string> = {
  overview: 'M3 3h8v8H3z M13 3h8v5h-8z M13 10h8v11h-8z M3 13h8v8H3z',
    image: 'M3 3h18v18H3z M7 14l3-3 3 3 2-2 4 4 M8 8h.01',
  crawler: 'M12 2v4 M12 18v4 M4.93 4.93l2.83 2.83 M16.24 16.24l2.83 2.83 M2 12h4 M18 12h4 M4.93 19.07l2.83-2.83 M16.24 7.76l2.83-2.83',
  urls: 'M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71 M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71',
  workers: 'M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M10 11a4 4 0 100-8 4 4 0 000 8 M20 8v6 M23 11h-6',
  analytics: 'M3 3v18h18 M8 15l4-4 4 4 6-7',
  history: 'M3 12a9 9 0 109-9 9 9 0 00-9 9 M3 4v5h5 M12 7v5l3 2',
  settings: 'M12 8a4 4 0 100 8 4 4 0 000-8 M19.4 15a1.7 1.7 0 00.34 1.88l.06.06-1.7 2.94-.09-.03a1.7 1.7 0 00-1.75.5l-.07.07h-3.4l-.07-.07a1.7 1.7 0 00-1.75-.5l-.09.03-1.7-2.94.06-.06A1.7 1.7 0 009.6 15l-.03-.09v-3.4l.03-.09a1.7 1.7 0 00-.34-1.88l-.06-.06 1.7-2.94.09.03a1.7 1.7 0 001.75-.5l.07-.07h3.4l.07.07a1.7 1.7 0 001.75.5l.09-.03 1.7 2.94-.06.06A1.7 1.7 0 0019.4 12l.03.09v2.82z',
  network: 'M12 2a10 10 0 100 20 10 10 0 000-20 M2 12h20 M12 2a15 15 0 010 20 M12 2a15 15 0 000 20',
  page: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M8 13h8 M8 17h8',
  warning: 'M12 9v4 M12 17h.01 M10.3 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.7 3.86a2 2 0 00-3.4 0',
}

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  )
}

function App() {
  const [activePage, setActivePage] = useState<Page>('Overview')
  const [modalOpen, setModalOpen] = useState(false)
  const [startUrl, setStartUrl] = useState(() => localStorage.getItem('linklens.startUrl') || 'https://www.wikipedia.org')
  const [maxPages, setMaxPages] = useState(() => localStorage.getItem('linklens.maxPages') || '5')
  const [workerCount, setWorkerCount] = useState(() => Number(localStorage.getItem('linklens.workerCount')) || 4)
  const [message, setMessage] = useState('')
  const [urlSearch, setUrlSearch] = useState('')
  const [urlStatus, setUrlStatus] = useState('All')
  const [urlSort, setUrlSort] = useState('domain')
  const [selectedUrl, setSelectedUrl] = useState<(typeof urls)[number] | null>(null)
  const [settingsMessage, setSettingsMessage] = useState('')
  const [crawlStatus, setCrawlStatus] = useState<'Idle' | 'Running' | 'Paused' | 'Completed' | 'Stopped'>('Idle')
  const [crawlProgress, setCrawlProgress] = useState(0)
  const [crawlElapsed, setCrawlElapsed] = useState(0)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [crawlStats, setCrawlStats] = useState<CrawlStats | null>(null)

  useEffect(() => {
    if (crawlStatus !== 'Running') return

    const timer = window.setInterval(() => {
      setCrawlElapsed((current) => current + 1)
    }, 1000)

    return () => window.clearInterval(timer)
  }, [crawlStatus])

  useEffect(() => {
    if (!sessionId) return

    let cancelled = false

    const fetchCrawlStats = async () => {
      try {
        const response = await fetch(
          `http://localhost:8080/api/crawl/${sessionId}`
        )

        if (!response.ok) {
          throw new Error('Unable to retrieve crawl statistics.')
        }

        const stats: CrawlStats = await response.json()

        if (cancelled) return

        setCrawlStats(stats)

        const isComplete =
          stats.activePages === 0 && stats.pendingUrls === 0

        const processedPages =
          stats.successfulPages + stats.failedPages

        const progress = isComplete
          ? 100
          : Math.min(
              99,
              Math.round(
                (processedPages / Math.max(stats.discoveredUrls, 1)) * 100
              )
            )

        setCrawlProgress(progress)

        if (isComplete && stats.discoveredUrls > 0) {
          setCrawlStatus('Completed')
        }
      } catch (error) {
        if (!cancelled) {
          setMessage(
            error instanceof Error
              ? error.message
              : 'Could not connect to the LinkLens backend.'
          )
        }
      }
    }

    void fetchCrawlStats()
    const timer = window.setInterval(() => {
      void fetchCrawlStats()
    }, 1000)

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [sessionId])

  function handleSaveSettings() {
    const pageLimit = Number(maxPages)

    try {
      const parsedUrl = new URL(startUrl)

      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        setSettingsMessage('Please enter a valid HTTP or HTTPS URL.')
        return
      }

      if (!Number.isInteger(pageLimit) || pageLimit < 1 || pageLimit > 1000) {
        setSettingsMessage('Maximum pages must be between 1 and 1000.')
        return
      }

      localStorage.setItem('linklens.startUrl', startUrl)
      localStorage.setItem('linklens.maxPages', String(pageLimit))
      localStorage.setItem('linklens.workerCount', String(workerCount))

      setMaxPages(String(pageLimit))
      setSettingsMessage('Settings saved successfully.')
    } catch {
      setSettingsMessage('Please enter a valid starting URL.')
    }
  }

  function handleResetSettings() {
    const defaultUrl = 'https://www.wikipedia.org'

    setStartUrl(defaultUrl)
    setMaxPages('5')
    setWorkerCount(4)

    localStorage.removeItem('linklens.startUrl')
    localStorage.removeItem('linklens.maxPages')
    localStorage.removeItem('linklens.workerCount')

    setSettingsMessage('Settings restored to defaults.')
  }
  async function launchCrawl(url: string) {
    try {
      const response = await fetch('http://localhost:8080/api/crawl/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
                body: JSON.stringify({
                    startUrl: url,
                    maxPages: Number(maxPages),
                    workerCount: Number(workerCount),
                }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to start the crawl.')
      }

      const crawlResult = result as StartCrawlResponse

      setSessionId(crawlResult.sessionId)
      setCrawlStats(null)
      setCrawlProgress(0)
      setCrawlElapsed(0)
      setCrawlStatus('Running')
      setMessage(
        `Crawl started for ${new URL(url).hostname}. Session ID: ${crawlResult.sessionId}`
      )

      return true
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Could not connect to the LinkLens backend.'
      )
      return false
    }
  }

  async function handleStartSimulation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const pageLimit = Number(maxPages)

    if (!Number.isInteger(pageLimit) || pageLimit < 1 || pageLimit > 1000) {
      setMessage('Maximum pages must be between 1 and 1000.')
      return
    }

    try {
      const parsedUrl = new URL(startUrl)

      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        setMessage('Please enter a valid HTTP or HTTPS URL.')
        return
      }

      await launchCrawl(parsedUrl.toString())
    } catch {
      setMessage('Please enter a valid starting URL.')
    }
  }

  function handleStopSimulation() {
    setMessage(
      'Stopping a running crawl is not supported by the backend yet. The crawl will continue until its queue is empty.'
    )
  }

  async function handleStartCrawl(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const pageLimit = Number(maxPages)

    if (!Number.isInteger(pageLimit) || pageLimit < 1 || pageLimit > 1000) {
      setMessage('Maximum pages must be between 1 and 1000.')
      return
    }

    try {
      const parsedUrl = new URL(startUrl)

      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        setMessage('Please enter a valid HTTP or HTTPS URL.')
        return
      }

      const started = await launchCrawl(parsedUrl.toString())

      if (started) {
        setModalOpen(false)
      }
    } catch {
      setMessage('Please enter a valid starting URL.')
    }
  }

  const navigation: { label: Page; icon: string }[] = [
    { label: 'Overview', icon: 'overview' },
        { label: 'Image Search', icon: 'image' },
    { label: 'Crawler Control', icon: 'crawler' },
    { label: 'URL Explorer', icon: 'urls' },
    { label: 'Workers', icon: 'workers' },
    { label: 'Analytics', icon: 'analytics' },
    { label: 'Crawl History', icon: 'history' },
    { label: 'Settings', icon: 'settings' },
  ]

  function PanelHeading({ title, subtitle }: { title: string; subtitle: string }) {
    return (
      <div className="panel-heading">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
      </div>
    )
  }

  function WorkerPanel() {
    const activeWorkers = workers.filter(
      (worker) => worker.status === 'Active'
    ).length

    const completedTasks = workers.reduce(
      (total, worker) => total + worker.completed,
      0
    )

    return (
      <section className="panel">
        <PanelHeading
          title="Worker monitor"
          subtitle="Thread activity and task performance"
        />

        <div className="stats-grid" style={{ marginBottom: '20px' }}>
          <article className="stat-card">
            <div className="stat-top"><span>ACTIVE WORKERS</span></div>
            <h2>{activeWorkers} / {workers.length}</h2>
            <p>Currently processing URLs</p>
          </article>

          <article className="stat-card">
            <div className="stat-top"><span>COMPLETED TASKS</span></div>
            <h2>{completedTasks}</h2>
            <p>Total tasks in preview data</p>
          </article>
        </div>

        <div className="worker-list">
          {workers.map((worker) => (
            <div className="worker-row" key={worker.name}>
              <div className="worker-symbol">
                <Icon name="workers" />
              </div>

              <div className="worker-info">
                <strong>{worker.name}</strong>
                <small>{worker.task}</small>
                <small>
                  {worker.completed} tasks completed ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Uptime: {worker.uptime}
                </small>
              </div>

              <span className={`worker-status ${worker.color}`}>
                <i></i>{worker.status}
              </span>
            </div>
          ))}
        </div>

        <div className="demo-note">
          SAMPLE WORKER METRICS - NOT CONNECTED TO THE JAVA CRAWLER YET
        </div>
      </section>
    )
  }
  function UrlTable({ interactive = false }: { interactive?: boolean }) {
    const visibleUrls = urls
      .filter((item) => {
        const search = urlSearch.toLowerCase()
        const matchesSearch =
          item.url.toLowerCase().includes(search) ||
          item.title.toLowerCase().includes(search)

        const matchesStatus =
          urlStatus === 'All' || item.status === urlStatus

        return !interactive || (matchesSearch && matchesStatus)
      })
      .sort((a, b) => {
        if (!interactive) return 0

        if (urlSort === 'title') {
          return a.title.localeCompare(b.title)
        }

        if (urlSort === 'status') {
          return a.status.localeCompare(b.status)
        }

        return a.url.localeCompare(b.url)
      })

    return (
      <section className="panel urls-panel">
        <PanelHeading
          title={interactive ? 'URL Explorer' : 'Discovered URLs'}
          subtitle={interactive ? 'Search, filter and organize discovered pages' : 'Recently discovered pages'}
        />

        {interactive && (
          <div style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '20px'
          }}>
            <input
              type="search"
              value={urlSearch}
              onChange={(event) => setUrlSearch(event.target.value)}
              placeholder="Search domains or page titles..."
              aria-label="Search URLs"
              style={{
                flex: '1 1 220px',
                minWidth: '180px',
                padding: '11px 14px',
                borderRadius: '8px',
                border: '1px solid #30323d',
                background: '#101116',
                color: '#e9eaf0',
                font: 'inherit'
              }}
            />

            <select
              value={urlStatus}
              onChange={(event) => setUrlStatus(event.target.value)}
              aria-label="Filter by status"
              style={{
                padding: '11px 14px',
                borderRadius: '8px',
                border: '1px solid #30323d',
                background: '#101116',
                color: '#e9eaf0',
                font: 'inherit'
              }}
            >
              <option value="All">All statuses</option>
              <option value="Completed">Completed</option>
              <option value="Processing">Processing</option>
              <option value="Queued">Queued</option>
            </select>

            <select
              value={urlSort}
              onChange={(event) => setUrlSort(event.target.value)}
              aria-label="Sort URLs"
              style={{
                padding: '11px 14px',
                borderRadius: '8px',
                border: '1px solid #30323d',
                background: '#101116',
                color: '#e9eaf0',
                font: 'inherit'
              }}
            >
              <option value="domain">Sort by domain</option>
              <option value="title">Sort by title</option>
              <option value="status">Sort by status</option>
            </select>
          </div>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>DOMAIN</th>
                <th>PAGE TITLE</th>
                <th>STATUS</th>
                <th>RESPONSE TIME</th>
              </tr>
            </thead>
            <tbody>
              {visibleUrls.length > 0 ? (
                visibleUrls.map((item) => (
                  <tr key={item.url}>
                    <td className="domain-cell">
  <button
    type="button"
    onClick={() => setSelectedUrl(item)}
    style={{
      background: 'none',
      border: 'none',
      padding: 0,
      color: '#8da8ff',
      cursor: 'pointer',
      font: 'inherit',
      textAlign: 'left'
    }}
  >
    {item.url}
  </button>
</td>
                    <td>{item.title}</td>
                    <td>
                      <span className={`table-status ${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>{item.time}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '28px' }}>
                    No URLs match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {selectedUrl && (
          <div
            style={{
              marginTop: '20px',
              padding: '22px',
              border: '1px solid #30323d',
              borderRadius: '10px',
              background: '#101116'
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '18px'
            }}>
              <div>
                <div className="eyebrow">URL DETAILS</div>
                <h3 style={{ margin: '8px 0 0' }}>{selectedUrl.title}</h3>
              </div>
              <button
                type="button"
                className="secondary-button"
                onClick={() => setSelectedUrl(null)}
              >
                Close
              </button>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '16px'
            }}>
              <div>
                <small>DOMAIN</small>
                <p>{selectedUrl.url}</p>
              </div>
              <div>
                <small>CRAWL STATUS</small>
                <p>
                  <span className={`table-status ${selectedUrl.status.toLowerCase()}`}>
                    {selectedUrl.status}
                  </span>
                </p>
              </div>
              <div>
                <small>RESPONSE TIME</small>
                <p>{selectedUrl.time}</p>
              </div>
            </div>
          </div>
        )}

        <div className="demo-note">
          PREVIEW DATA - NOT CONNECTED TO THE JAVA CRAWLER YET
        </div>
      </section>
    )
  }
  function renderPage() {
    switch (activePage) {
            case 'Image Search':
                return <ImageSearch />

      case 'Overview':
        return (
          <>
            <section className="status-banner">
              <div className="status-icon"><Icon name="network" /></div>
              <div className="status-copy">
                <strong>Welcome to LinkLens</strong>
                <span>
                  Your website exploration workspace is ready. Connect the Java crawler
                  to begin a live crawl.
                </span>
              </div>
              <div className="ready-label"><i></i> PREVIEW</div>
            </section>

            <section className="panel" style={{ marginBottom: '20px' }}>
              <PanelHeading
                title="What is LinkLens?"
                subtitle="Explore websites and understand how their pages connect."
              />

              <p style={{ lineHeight: 1.8, color: '#aeb1bd', marginBottom: '22px' }}>
                LinkLens is a multithreaded web crawler. Give it a starting website,
                and it can visit pages, discover links, and build a picture of how
                those pages connect. Multiple workers can explore different pages
                at the same time.
              </p>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '16px'
              }}>
                <div>
                  <strong>01. Choose a website</strong>
                  <p style={{ color: '#858998', lineHeight: 1.6 }}>
                    Enter the website you want LinkLens to explore.
                  </p>
                </div>

                <div>
                  <strong>02. Explore pages</strong>
                  <p style={{ color: '#858998', lineHeight: 1.6 }}>
                    Worker threads visit pages and find links to other pages.
                  </p>
                </div>

                <div>
                  <strong>03. View the results</strong>
                  <p style={{ color: '#858998', lineHeight: 1.6 }}>
                    Review discovered URLs and see which pages succeeded or failed.
                  </p>
                </div>
              </div>

              <details style={{ marginTop: '20px', color: '#aeb1bd' }}>
                <summary style={{ cursor: 'pointer', color: '#8da8ff' }}>
                  Technical details: how does it work?
                </summary>
                <ul style={{ lineHeight: 1.9, paddingLeft: '22px' }}>
                  <li><strong>Java:</strong> Runs the crawler.</li>
                  <li><strong>Multithreading:</strong> Allows multiple pages to be processed concurrently.</li>
                  <li><strong>ExecutorService:</strong> Manages the worker threads.</li>
                  <li><strong>BlockingQueue:</strong> Holds URLs waiting to be processed.</li>
                  <li><strong>Jsoup:</strong> Fetches and reads webpage content.</li>
                  <li><strong>ConcurrentHashMap:</strong> Helps track discovered URLs safely.</li>
                </ul>
              </details>
            </section>

            <section className="stats-grid">
              {[
                {
                  title: 'DISCOVERED URLS',
                  value: crawlStats ? String(crawlStats.discoveredUrls) : '—',
                  description: 'Unique URLs found in this crawl',
                  icon: 'urls'
                },
                {
                  title: 'PAGES CRAWLED',
                  value: crawlStats ? String(crawlStats.successfulPages) : '—',
                  description: 'Successful page visits',
                  icon: 'page'
                },
                {
                  title: 'FAILED REQUESTS',
                  value: crawlStats ? String(crawlStats.failedPages) : '—',
                  description: 'Page requests that encountered errors',
                  icon: 'warning'
                },
                {
                  title: 'WORKER THREADS',
                  value: String(workerCount),
                  description: 'Configured workers for a crawl',
                  icon: 'workers'
                },
              ].map((stat) => (
                <article className="stat-card" key={stat.title}>
                  <div className="stat-top">
                    <span>{stat.title}</span>
                    <span className="stat-icon"><Icon name={stat.icon} /></span>
                  </div>
                  <h2>{stat.value}</h2>
                  <p>{stat.description}</p>
                </article>
              ))}
            </section>

            <div className="content-grid">
              <WorkerPanel />

              <section className="panel activity-panel">
                <PanelHeading
                  title="Crawl activity"
                  subtitle="Understand how your crawl is progressing"
                />
                <div className="empty-chart">
                  <div className="chart-symbol">
                    <Icon name="analytics" size={28} />
                  </div>
                  <strong>No live activity yet</strong>
                  <span>
                    Connect the Java crawler to see page visits and activity here.
                  </span>
                </div>
                <div className="chart-footer">
                  <span>REQUESTS / MIN</span>
                  <strong>—</strong>
                </div>
              </section>
            </div>

            <UrlTable />
          </>
        )

      case 'Crawler Control':
        return (
          <section className="panel">
            <PanelHeading
              title="Crawler Control"
              subtitle="Configure and manage a crawl session"
            />

            <form onSubmit={handleStartSimulation}>
              <div style={{ display: 'grid', gap: '18px', maxWidth: '620px' }}>
                <div>
                  <label htmlFor="control-url" style={{ display: 'block', marginBottom: '8px' }}>Starting URL</label>
                  <input
                    id="control-url"
                    type="url"
                    value={startUrl}
                    onChange={(event) => setStartUrl(event.target.value)}
                    placeholder="https://example.com"
                    required
                    disabled={crawlStatus === 'Running' || crawlStatus === 'Paused'}
                  />
                </div>

                <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px' }}>
                  <div>
                    <label htmlFor="control-pages" style={{ display: 'block', marginBottom: '8px' }}>Maximum pages</label>
                    <input
                      id="control-pages"
                      type="number"
                      min="1"
                      max="1000"
                      value={maxPages}
                      onChange={(event) => setMaxPages(event.target.value)}
                      required
                      disabled={crawlStatus === 'Running' || crawlStatus === 'Paused'}
                    />
                  </div>

                  <div>
                    <label htmlFor="control-workers" style={{ display: 'block', marginBottom: '8px' }}>Worker threads</label>
                    <select
                      id="control-workers"
                      value={workerCount}
                      onChange={(event) => setWorkerCount(Number(event.target.value))}
                      disabled={crawlStatus === 'Running' || crawlStatus === 'Paused'}
                    >
                      {[1, 2, 3, 4, 5, 6, 8].map((count) => (
                        <option key={count} value={count}>{count} workers</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{
                  padding: '20px',
                  border: '1px solid #30323d',
                  borderRadius: '10px',
                  background: '#101116'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap'
                  }}>
                    <strong>Session status</strong>
                                        <span className={`worker-status ${crawlStatus === 'Running' ? 'active' : 'idle'
                    }`}>
                      <i></i>{crawlStatus}
                    </span>
                  </div>

                  <div style={{
                    height: '10px',
                    background: '#30323d',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    margin: '22px 0 10px'
                  }}>
                    <div style={{
                      width: `${crawlProgress}%`,
                      height: '100%',
                      background: '#6489ed',
                      borderRadius: '10px',
                      transition: 'width 0.4s ease'
                    }} />
                  </div>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: '#858998',
                    fontSize: '13px'
                  }}>
                    <span>{crawlProgress}% complete</span>
                    <span>Elapsed: {crawlElapsed}s</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  {(crawlStatus === 'Idle' || crawlStatus === 'Completed' || crawlStatus === 'Stopped') && (
                    <button type="submit" className="primary-button">
                      Start crawl
                    </button>
                  )}

                  {crawlStatus === 'Running' && (
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setCrawlStatus('Paused')}
                    >
                      Pause
                    </button>
                  )}

                  {crawlStatus === 'Paused' && (
                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => setCrawlStatus('Running')}
                    >
                      Resume
                    </button>
                  )}

                  {(crawlStatus === 'Running' || crawlStatus === 'Paused') && (
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={handleStopSimulation}
                    >
                      Stop
                    </button>
                  )}
                </div>
              </div>
            </form>

            <div className="demo-note">
              CONNECTED TO THE JAVA CRAWLER API. PAUSE AND STOP CONTROLS ARE NOT
              AVAILABLE YET.
            </div>
          </section>
        )

      case 'URL Explorer':
        return <UrlTable interactive />

      case 'Workers':
        return <WorkerPanel />

      case 'Analytics': {
        const requestData = [
          { time: '09:00', requests: 18 },
          { time: '10:00', requests: 32 },
          { time: '11:00', requests: 24 },
          { time: '12:00', requests: 45 },
          { time: '13:00', requests: 38 },
          { time: '14:00', requests: 56 },
          { time: '15:00', requests: 49 },
        ]

        const maxRequests = 60
        const chartPoints = requestData
          .map((item, index) => {
            const x = 40 + index * 83
            const y = 180 - (item.requests / maxRequests) * 145
            return `${x},${y}`
          })
          .join(' ')

        const statusData = [
          { label: 'Successful', count: 121, color: '#70c9a0' },
          { label: 'Failed', count: 7, color: '#e5a36b' },
          { label: 'Pending', count: 12, color: '#6489ed' },
        ]

        return (
          <>
            <section className="stats-grid">
              <article className="stat-card">
                <div className="stat-top"><span>TOTAL REQUESTS</span></div>
                <h2>140</h2>
                <p>Requests in preview data</p>
              </article>

              <article className="stat-card">
                <div className="stat-top"><span>SUCCESS RATE</span></div>
                <h2>94.5%</h2>
                <p>Successful requests</p>
              </article>

              <article className="stat-card">
                <div className="stat-top"><span>AVG RESPONSE TIME</span></div>
                <h2>1.24s</h2>
                <p>Average response duration</p>
              </article>

              <article className="stat-card">
                <div className="stat-top"><span>FAILED REQUESTS</span></div>
                <h2>7</h2>
                <p>Requests with errors</p>
              </article>
            </section>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.7fr) minmax(260px, 1fr)',
              gap: '20px',
              alignItems: 'stretch'
            }}>
              <section className="panel activity-panel">
                <PanelHeading
                  title="Request activity"
                  subtitle="Requests processed over time"
                />

                <div style={{ width: '100%', overflow: 'hidden' }}>
                  <svg
                    viewBox="0 0 560 230"
                    role="img"
                    aria-label="Sample line chart showing requests increasing and decreasing from 9 AM to 3 PM"
                    style={{ width: '100%', display: 'block' }}
                  >
                    {[35, 85, 135, 185].map((y) => (
                      <line
                        key={y}
                        x1="40"
                        y1={y}
                        x2="540"
                        y2={y}
                        stroke="#30323d"
                        strokeDasharray="4 5"
                      />
                    ))}

                    <polyline
                      points={chartPoints}
                      fill="none"
                      stroke="#6489ed"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {requestData.map((item, index) => {
                      const x = 40 + index * 83
                      const y = 180 - (item.requests / maxRequests) * 145

                      return (
                        <circle
                          key={item.time}
                          cx={x}
                          cy={y}
                          r="5"
                          fill="#6489ed"
                          stroke="#12141b"
                          strokeWidth="2"
                        />
                      )
                    })}

                    {requestData.map((item, index) => (
                      <text
                        key={item.time}
                        x={40 + index * 83}
                        y="215"
                        fill="#858998"
                        fontSize="11"
                        textAnchor="middle"
                      >
                        {item.time}
                      </text>
                    ))}
                  </svg>
                </div>

                <div className="chart-footer">
                  <span>REQUESTS / HOUR</span>
                  <strong>262</strong>
                </div>
              </section>

              <section className="panel">
                <PanelHeading
                  title="Request status"
                  subtitle="Distribution by result"
                />

                <div style={{
                  display: 'flex',
                  height: '12px',
                  overflow: 'hidden',
                  borderRadius: '10px',
                  background: '#30323d',
                  margin: '28px 0'
                }}>
                  {statusData.map((item) => (
                    <div
                      key={item.label}
                      style={{
                        width: `${(item.count / 140) * 100}%`,
                        background: item.color
                      }}
                    />
                  ))}
                </div>

                {statusData.map((item) => (
                  <div
                    key={item.label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '20px',
                      gap: '12px'
                    }}
                  >
                    <span style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '9px',
                      color: '#aeb1bd'
                    }}>
                      <i style={{
                        width: '9px',
                        height: '9px',
                        borderRadius: '50%',
                        background: item.color
                      }} />
                      {item.label}
                    </span>
                    <strong>{item.count}</strong>
                  </div>
                ))}
              </section>
            </div>

            <div className="demo-note">
              SAMPLE ANALYTICS DATA - NOT CONNECTED TO THE JAVA CRAWLER YET
            </div>
          </>
        )
      }

      case 'Crawl History': {
        const crawlHistory = [
          {
            id: 'CR-001',
            url: 'wikipedia.org',
            date: 'Dec 11, 2026',
            pages: 48,
            duration: '00:02:14',
            status: 'Completed',
          },
          {
            id: 'CR-002',
            url: 'github.com',
            date: 'Dec 10, 2026',
            pages: 32,
            duration: '00:01:42',
            status: 'Completed',
          },
          {
            id: 'CR-003',
            url: 'developer.mozilla.org',
            date: 'Dec 09, 2026',
            pages: 17,
            duration: '00:00:58',
            status: 'Failed',
          },
          {
            id: 'CR-004',
            url: 'example.com',
            date: 'Dec 08, 2026',
            pages: 10,
            duration: '00:00:31',
            status: 'Completed',
          },
        ]

        return (
          <section className="panel">
            <PanelHeading
              title="Crawl History"
              subtitle="Review previous crawler sessions"
            />

            <div className="stats-grid" style={{
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              marginBottom: '22px'
            }}>
              <article className="stat-card">
                <div className="stat-top"><span>TOTAL SESSIONS</span></div>
                <h2>{crawlHistory.length}</h2>
                <p>Recorded sessions</p>
              </article>

              <article className="stat-card">
                <div className="stat-top"><span>COMPLETED</span></div>
                <h2>{crawlHistory.filter((item) => item.status === 'Completed').length}</h2>
                <p>Successful sessions</p>
              </article>

              <article className="stat-card">
                <div className="stat-top"><span>PAGES CRAWLED</span></div>
                <h2>{crawlHistory.reduce((total, item) => total + item.pages, 0)}</h2>
                <p>Total in preview data</p>
              </article>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>SESSION</th>
                    <th>STARTING URL</th>
                    <th>DATE</th>
                    <th>PAGES</th>
                    <th>DURATION</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {crawlHistory.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td className="domain-cell">{item.url}</td>
                      <td>{item.date}</td>
                      <td>{item.pages}</td>
                      <td>{item.duration}</td>
                      <td>
                        <span
                          className="table-status"
                          style={{
                            color: item.status === 'Completed' ? '#70c9a0' : '#e5a36b',
                            background: item.status === 'Completed'
                              ? 'rgba(112, 201, 160, 0.10)'
                              : 'rgba(229, 163, 107, 0.10)',
                          }}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="demo-note">
              SAMPLE HISTORY DATA - NOT CONNECTED TO THE JAVA CRAWLER YET
            </div>
          </section>
        )
      }

      case 'Settings':
        return (
          <section className="panel">
            <PanelHeading
              title="Application Settings"
              subtitle="Configure your default crawler behaviour"
            />

            <div style={{ display: 'grid', gap: '20px', maxWidth: '620px' }}>
              <div>
                <label htmlFor="settings-url">Default starting URL</label>
                <input
                  id="settings-url"
                  type="url"
                  value={startUrl}
                  onChange={(event) => setStartUrl(event.target.value)}
                  placeholder="https://example.com"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    marginTop: '9px',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    border: '1px solid #30323d',
                    background: '#101116',
                    color: '#e9eaf0',
                    font: 'inherit'
                  }}
                />
              </div>

              <div>
                <label htmlFor="settings-workers">Default worker count</label>
                <select
                  id="settings-workers"
                  value={workerCount}
                  onChange={(event) => setWorkerCount(Number(event.target.value))}
                  style={{
                    display: 'block',
                    width: '100%',
                    marginTop: '9px',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    border: '1px solid #30323d',
                    background: '#101116',
                    color: '#e9eaf0',
                    font: 'inherit'
                  }}
                >
                  {[1, 2, 3, 4, 5, 6, 8].map((count) => (
                    <option key={count} value={count}>{count} workers</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="settings-pages">Maximum pages per crawl</label>
                <input
                  id="settings-pages"
                  type="number"
                  min="1"
                  max="1000"
                  value={maxPages}
                  onChange={(event) => setMaxPages(event.target.value)}
                  style={{
                    display: 'block',
                    width: '100%',
                    boxSizing: 'border-box',
                    marginTop: '9px',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    border: '1px solid #30323d',
                    background: '#101116',
                    color: '#e9eaf0',
                    font: 'inherit'
                  }}
                />
                <small style={{ display: 'block', marginTop: '7px', color: '#858998' }}>
                  Choose a value between 1 and 1000.
                </small>
              </div>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button className="primary-button" onClick={handleSaveSettings}>
                  Save settings
                </button>
                <button className="secondary-button" onClick={handleResetSettings}>
                  Reset to defaults
                </button>
              </div>

              {settingsMessage && (
                <p role="status" style={{ color: '#70c9a0' }}>
                  {settingsMessage}
                </p>
              )}
            </div>

            <div className="demo-note">
              SETTINGS ARE SAVED IN THIS BROWSER - JAVA CRAWLER CONNECTION NOT CONFIGURED
            </div>
          </section>
        )
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">L</div>
          <div>
            <h2>LinkLens<span>.</span></h2>
            <small>NETWORK INTELLIGENCE</small>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="navigation">
                    {navigation.slice(0, 6).map((item) => (
            <button
              key={item.label}
              className={`nav-item ${activePage === item.label ? 'selected' : ''}`}
              onClick={() => setActivePage(item.label)}
            >
              <span><Icon name={item.icon} /></span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="nav-label second-label">SYSTEM</div>
        <nav className="navigation">
                    {navigation.slice(6).map((item) => (
            <button
              key={item.label}
              className={`nav-item ${activePage === item.label ? 'selected' : ''}`}
              onClick={() => setActivePage(item.label)}
            >
              <span><Icon name={item.icon} /></span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="connection-dot"></div>
          <div>
            <strong>System online</strong>
            <small>Local environment</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> {activePage}
          </div>
          <div className="topbar-right">
            <span className="environment">LOCAL ENVIRONMENT</span>
            <div className="avatar">LL</div>
          </div>
        </header>

        <section className="page-heading">
          <div>
                        <div className="eyebrow">{activePage === 'Image Search' ? 'IMAGE DISCOVERY & DOWNLOAD' : 'NETWORK INTELLIGENCE PLATFORM'}</div>
            <h1>{activePage === 'Overview' ? 'Command Center' : activePage}<span>.</span></h1>
            <p>
              {activePage === 'Overview'
                ? 'Monitor your crawler, inspect discovered URLs and track system activity.'
                                : activePage === 'Image Search'
                                    ? 'Find images on public webpages, preview them and download available files.'
                : `Manage and monitor ${activePage.toLowerCase()}.`}
            </p>
          </div>
                    {activePage !== 'Image Search' && (
          <button
            className="primary-button"
            onClick={() => {
              setMessage('')
              setModalOpen(true)
            }}
          >
            + New crawl
          </button>
                    )}
        </section>

        {message && (
          <div className="status-banner">
            <div className="status-icon"><Icon name="network" /></div>
            <div className="status-copy">
              <strong>Configuration received</strong>
              <span>{message}</span>
            </div>
            <button className="modal-close" onClick={() => setMessage('')} aria-label="Dismiss">
              X
            </button>
          </div>
        )}

        {renderPage()}

        <footer className="footer">
          <span>LINKLENS <b>v1.0</b></span>
          <span>BUILT FOR NETWORK INTELLIGENCE</span>
        </footer>
      </main>

      {modalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModalOpen(false)
          }}
        >
          <section
            className="crawl-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="modal-heading">
              <div>
                <div className="eyebrow">CRAWLER CONFIGURATION</div>
                <h2 id="modal-title">Start a new crawl<span>.</span></h2>
                <p>Configure the starting point and crawler limits.</p>
              </div>
              <button className="modal-close" onClick={() => setModalOpen(false)} aria-label="Close">
                X
              </button>
            </div>

            <form onSubmit={handleStartCrawl}>
              <label htmlFor="start-url">Starting URL</label>
              <input
                id="start-url"
                type="url"
                value={startUrl}
                onChange={(event) => setStartUrl(event.target.value)}
                placeholder="https://example.com"
                required
              />

              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px' }}>
                <div>
                  <label htmlFor="max-pages">Maximum pages</label>
                  <input
                    id="max-pages"
                    type="number"
                    min="1"
                    max="1000"
                    value={maxPages}
                    onChange={(event) => setMaxPages(event.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="worker-count">Worker threads</label>
                  <select
                    id="worker-count"
                    value={workerCount}
                    onChange={(event) => setWorkerCount(Number(event.target.value))}
                  >
                    {[1, 2, 3, 4, 5, 6, 8].map((count) => (
                      <option key={count} value={count}>{count} workers</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="modal-note">
                <Icon name="warning" size={16} />
                This starts a real crawl using the connected Java backend. The backend currently uses 4 workers and a 20-page limit.
              </div>

              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Start crawl
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default App



