import { useState, type FormEvent } from 'react'
import './App.css'

const workers = [
  { name: 'Worker 01', status: 'Idle', color: 'idle', task: 'Waiting for URLs' },
  { name: 'Worker 02', status: 'Active', color: 'active', task: 'Processing en.wikipedia.org' },
  { name: 'Worker 03', status: 'Active', color: 'active', task: 'Processing ja.wikipedia.org' },
  { name: 'Worker 04', status: 'Idle', color: 'idle', task: 'Waiting for URLs' },
]

const urls = [
  { url: 'en.wikipedia.org', title: 'English Wikipedia', status: 'Completed', time: '1.2s' },
  { url: 'ja.wikipedia.org', title: 'Japanese Wikipedia', status: 'Processing', time: '0.8s' },
  { url: 'de.wikipedia.org', title: 'German Wikipedia', status: 'Completed', time: '1.5s' },
  { url: 'fr.wikipedia.org', title: 'French Wikipedia', status: 'Queued', time: '—' },
]

const icons: Record<string, string> = {
  overview: 'M3 3h8v8H3z M13 3h8v5h-8z M13 10h8v11h-8z M3 13h8v8H3z',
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
  const [modalOpen, setModalOpen] = useState(false)
  const [startUrl, setStartUrl] = useState('https://www.wikipedia.org')
  const [maxPages, setMaxPages] = useState('5')
  const [workerCount, setWorkerCount] = useState(4)
  const [message, setMessage] = useState('')

  function handleStartCrawl(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const pageLimit = Number(maxPages)

    if (
      !Number.isInteger(pageLimit) ||
      pageLimit < 1 ||
      pageLimit > 1000
    ) {
      setMessage('Maximum pages must be between 1 and 1000.')
      return
    }

    try {
      const parsedUrl = new URL(startUrl)

      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        setMessage('Please enter a valid HTTP or HTTPS URL.')
        return
      }

      setMessage(
        `Configuration saved: ${parsedUrl.hostname} · ${pageLimit} pages · ${workerCount} workers. Backend connection is not configured yet.`
      )

      setModalOpen(false)
    } catch {
      setMessage('Please enter a valid starting URL.')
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
          <a className="nav-item selected" href="#overview">
            <span><Icon name="overview" /></span> Overview
          </a>
          <a className="nav-item" href="#crawler">
            <span><Icon name="crawler" /></span> Crawler control
          </a>
          <a className="nav-item" href="#urls">
            <span><Icon name="urls" /></span> URL explorer
          </a>
          <a className="nav-item" href="#workers">
            <span><Icon name="workers" /></span> Workers
          </a>
          <a className="nav-item" href="#analytics">
            <span><Icon name="analytics" /></span> Analytics
          </a>
        </nav>

        <div className="nav-label second-label">SYSTEM</div>

        <nav className="navigation">
          <a className="nav-item" href="#history">
            <span><Icon name="history" /></span> Crawl history
          </a>
          <a className="nav-item" href="#settings">
            <span><Icon name="settings" /></span> Settings
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="connection-dot"></div>
          <div>
            <strong>System online</strong>
            <small>Local environment</small>
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> Overview
          </div>

          <div className="topbar-right">
            <span className="environment">? LOCAL ENVIRONMENT</span>
            <div className="avatar">LL</div>
          </div>
        </header>

        <section className="page-heading">
          <div>
            <div className="eyebrow">NETWORK INTELLIGENCE PLATFORM</div>
            <h1>Command Center<span>.</span></h1>
            <p>
              Monitor your crawler, inspect discovered URLs and track system activity.
            </p>
          </div>

          <button
            className="primary-button"
            id="crawler"
            onClick={() => {
              setMessage('')
              setModalOpen(true)
            }}
          >
            + New crawl
          </button>
        </section>

        {message && (
          <div className="status-banner">
            <div className="status-icon">
              <Icon name="network" />
            </div>

            <div className="status-copy">
              <strong>Configuration received</strong>
              <span>{message}</span>
            </div>

            <button
              className="modal-close"
              onClick={() => setMessage('')}
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        )}

        <section className="status-banner">
          <div className="status-icon">
            <Icon name="network" />
          </div>

          <div className="status-copy">
            <strong>Crawler is ready</strong>
            <span>Waiting for a crawl session to begin.</span>
          </div>

          <div className="ready-label">
            <i></i> READY
          </div>
        </section>

        <section className="stats-grid">
          <article className="stat-card">
            <div className="stat-top">
              <span>DISCOVERED URLS</span>
              <span className="stat-icon"><Icon name="urls" /></span>
            </div>
            <h2>0</h2>
            <p>Total unique URLs found</p>
          </article>

          <article className="stat-card">
            <div className="stat-top">
              <span>PAGES CRAWLED</span>
              <span className="stat-icon"><Icon name="page" /></span>
            </div>
            <h2>0</h2>
            <p>Successfully processed</p>
          </article>

          <article className="stat-card">
            <div className="stat-top">
              <span>FAILED REQUESTS</span>
              <span className="stat-icon"><Icon name="warning" /></span>
            </div>
            <h2>0</h2>
            <p>Requests that encountered errors</p>
          </article>

          <article className="stat-card">
            <div className="stat-top">
              <span>ACTIVE WORKERS</span>
              <span className="stat-icon"><Icon name="workers" /></span>
            </div>
            <h2>4<span className="stat-unit"> / 4</span></h2>
            <p>Configured worker threads</p>
          </article>
        </section>

        <div className="content-grid">
          <section className="panel" id="workers">
            <div className="panel-heading">
              <div>
                <h3>Worker monitor</h3>
                <p>Thread activity overview</p>
              </div>
              <span className="panel-tag">4 THREADS</span>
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
                  </div>

                  <span className={`worker-status ${worker.color}`}>
                    <i></i>{worker.status}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel activity-panel" id="analytics">
            <div className="panel-heading">
              <div>
                <h3>Crawl activity</h3>
                <p>Session performance</p>
              </div>
              <span className="panel-tag">LIVE VIEW</span>
            </div>

            <div className="empty-chart">
              <div className="chart-symbol">
                <Icon name="analytics" size={28} />
              </div>
              <strong>No activity yet</strong>
              <span>Start a crawl to see activity here.</span>
            </div>

            <div className="chart-footer">
              <span>REQUESTS / MIN</span>
              <strong>—</strong>
            </div>
          </section>
        </div>

        <section className="panel urls-panel" id="urls">
          <div className="panel-heading">
            <div>
              <h3>Discovered URLs</h3>
              <p>Recently discovered pages</p>
            </div>
            <button className="secondary-button">View all ?</button>
          </div>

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
                {urls.map((item) => (
                  <tr key={item.url}>
                    <td className="domain-cell">{item.url}</td>
                    <td>{item.title}</td>
                    <td>
                      <span className={`table-status ${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>{item.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="demo-note">
            PREVIEW DATA · NOT CONNECTED TO THE JAVA CRAWLER YET
          </div>
        </section>

        <footer className="footer">
          <span>LINKLENS <b>v1.0</b></span>
          <span>BUILT FOR NETWORK INTELLIGENCE</span>
        </footer>
      </main>

      {modalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setModalOpen(false)
            }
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
                <h2 id="modal-title">
                  Start a new crawl<span>.</span>
                </h2>
                <p>Configure the starting point and crawler limits.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
              >
                ×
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

              <div className="form-row">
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
                    <option value={1}>1 worker</option>
                    <option value={2}>2 workers</option>
                    <option value={3}>3 workers</option>
                    <option value={4}>4 workers</option>
                    <option value={5}>5 workers</option>
                    <option value={6}>6 workers</option>
                    <option value={8}>8 workers</option>
                  </select>
                </div>
              </div>

              <div className="modal-note">
                <Icon name="warning" size={16} />
                This is a frontend preview. The Java crawler API will be connected later.
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  Save configuration ?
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
