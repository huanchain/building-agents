import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Moon,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  TOTAL_RESOURCES,
  buildMarkdownDocument,
} from './data/resources';
import ResourceCard from './components/ResourceCard';
import Sidebar from './components/Sidebar';
import VideoModal from './components/VideoModal';

const STORAGE_KEYS = {
  completed: 'building-agents:completed',
  bookmarked: 'building-agents:bookmarked',
  theme: 'building-agents:theme',
};

function readStoredSet(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage failures
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [completedIds, setCompletedIds] = useState(() =>
    readStoredSet(STORAGE_KEYS.completed)
  );
  const [bookmarkedIds, setBookmarkedIds] = useState(() =>
    readStoredSet(STORAGE_KEYS.bookmarked)
  );
  const [copiedId, setCopiedId] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const searchRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.completed,
        JSON.stringify([...completedIds])
      );
    } catch {
      // ignore
    }
  }, [completedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.bookmarked,
        JSON.stringify([...bookmarkedIds])
      );
    } catch {
      // ignore
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (message) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(''), 2200);
  };

  const toggleDone = (id) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleBookmark = (id) => {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCopyLink = async (item) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      showToast(`Copied link: ${item.title}`);
      setTimeout(() => {
        setCopiedId((current) => (current === item.id ? null : current));
      }, 1500);
    } catch {
      showToast('Unable to copy link');
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownDocument());
      showToast('Copied full document as Markdown');
    } catch {
      showToast('Unable to copy Markdown');
    }
  };

  const filteredCategories = useMemo(() => {
    const trimmed = query.trim().toLowerCase();

    return CATEGORIES.filter(
      (cat) => selectedCategory === 'all' || cat.id === selectedCategory
    )
      .map((cat) => {
        const items = cat.items.filter((item) => {
          if (statusFilter === 'done' && !completedIds.has(item.id)) {
            return false;
          }
          if (statusFilter === 'todo' && completedIds.has(item.id)) {
            return false;
          }
          if (statusFilter === 'saved' && !bookmarkedIds.has(item.id)) {
            return false;
          }

          if (!trimmed) return true;
          const haystack = [
            item.title,
            item.url,
            cat.title,
            ...(item.tags || []),
            ...(item.authors?.map((a) => a.name) || []),
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(trimmed);
        });

        return { ...cat, items };
      })
      .filter((cat) => cat.items.length > 0);
  }, [query, selectedCategory, statusFilter, completedIds, bookmarkedIds]);

  const visibleCount = useMemo(
    () => filteredCategories.reduce((sum, c) => sum + c.items.length, 0),
    [filteredCategories]
  );

  const completedCount = completedIds.size;
  const progressPercent = Math.round((completedCount / TOTAL_RESOURCES) * 100);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setStatusFilter('all');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a
            href="#top"
            className="brand-mark"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <span className="brand-dot">AI</span>
            <span>Building Agents</span>
          </a>

          <div className="topbar-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={handleCopyMarkdown}
              title="Copy full document as Markdown"
            >
              <Copy size={14} />
              <span className="hide-mobile">Copy Markdown</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => window.print()}
              title="Print or save as PDF"
            >
              <Printer size={14} />
              <span className="hide-mobile">Print / PDF</span>
            </button>

            <button
              type="button"
              className="icon-btn square"
              onClick={() =>
                setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
              }
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      <section id="top" className="hero">
        <div className="hero-grid">
          <div>
            <div className="hero-kicker">
              <span className="hero-kicker-dot" />
              <span>
                CURATED FIELD GUIDE · {CATEGORIES.length} SECTIONS ·{' '}
                {TOTAL_RESOURCES} RESOURCES
              </span>
            </div>
            <h1 className="hero-title">
              Building <em>AI Agents</em> &amp; LLM Systems
            </h1>
            <p className="hero-subtitle">
              An interactive learning document collecting essential videos,
              open-source repositories, lab guides, textbooks, foundational
              papers, hands-on courses, and newsletters—all searchable and
              trackable in one place.
            </p>
          </div>

          <div className="progress-panel" aria-label="Reading progress">
            <div className="progress-header">
              <span className="progress-label">Study Progress</span>
              <span className="progress-value">{progressPercent}%</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="progress-meta">
              <span>
                <strong>{completedCount}</strong> / {TOTAL_RESOURCES} completed
              </span>
              <span>
                <strong>{bookmarkedIds.size}</strong> saved
              </span>
            </div>
          </div>
        </div>
      </section>

      <main className="workspace">
        <Sidebar
          categories={CATEGORIES}
          selectedCategory={selectedCategory}
          completedIds={completedIds}
          onSelectCategory={setSelectedCategory}
        />

        <div>
          <div className="controls">
            <div className="controls-top">
              <div className="search-wrap">
                <Search size={16} className="search-icon" />
                <input
                  ref={searchRef}
                  type="search"
                  className="search-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search titles, authors, MCP, RAG, Anthropic, GitHub..."
                  aria-label="Search resources"
                />
                {query ? (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={13} />
                  </button>
                ) : (
                  <span className="search-kbd" aria-hidden="true">
                    /
                  </span>
                )}
              </div>

              <div className="status-tabs" role="tablist" aria-label="Filter by status">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'todo', label: 'Remaining' },
                  { id: 'done', label: 'Completed' },
                  { id: 'saved', label: 'Saved' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === tab.id}
                    className={`status-tab ${
                      statusFilter === tab.id ? 'active' : ''
                    }`}
                    onClick={() => setStatusFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="category-pills" aria-label="Filter by category">
              <button
                type="button"
                className={`cat-pill ${
                  selectedCategory === 'all' ? 'active' : ''
                }`}
                onClick={() => setSelectedCategory('all')}
              >
                <span>All</span>
                <span className="cat-pill-count">{TOTAL_RESOURCES}</span>
              </button>

              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`cat-pill ${
                    selectedCategory === cat.id ? 'active' : ''
                  }`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.title}</span>
                  <span className="cat-pill-count">{cat.items.length}</span>
                </button>
              ))}
            </div>
          </div>

          {filteredCategories.length === 0 ? (
            <div className="empty-state">
              <Sparkles size={28} />
              <h3>No matching resources</h3>
              <p>
                Nothing matched your current search or filter settings. Reset
                filters to view all {TOTAL_RESOURCES} resources.
              </p>
              <button
                type="button"
                className="primary-btn"
                onClick={resetFilters}
              >
                <RotateCcw size={15} />
                <span>Reset filters</span>
              </button>
            </div>
          ) : (
            <div className="sections-stack">
              {filteredCategories.map((category) => {
                const sectionDone = category.items.filter((i) =>
                  completedIds.has(i.id)
                ).length;

                return (
                  <section
                    key={category.id}
                    id={category.id}
                    className={`doc-section accent-${category.accent}`}
                  >
                    <div className="section-header">
                      <div>
                        <div className="section-title-row">
                          <span className="section-badge" aria-hidden="true">
                            {category.emoji}
                          </span>
                          <h2 className="section-title">{category.title}</h2>
                        </div>
                        <p className="section-tagline">{category.tagline}</p>
                      </div>
                      <span className="section-stat">
                        {sectionDone}/{category.items.length} done
                      </span>
                    </div>

                    <div
                      className={
                        category.id === 'videos'
                          ? 'video-grid'
                          : 'resource-grid'
                      }
                    >
                      {category.items.map((item) => (
                        <ResourceCard
                          key={item.id}
                          item={item}
                          accent={category.accent}
                          isDone={completedIds.has(item.id)}
                          isBookmarked={bookmarkedIds.has(item.id)}
                          isCopied={copiedId === item.id}
                          onToggleDone={toggleDone}
                          onToggleBookmark={toggleBookmark}
                          onCopy={handleCopyLink}
                          onWatchVideo={setActiveVideo}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <footer className="doc-footer">
        <span>
          Showing {visibleCount} of {TOTAL_RESOURCES} curated resources across{' '}
          {CATEGORIES.length} categories.
        </span>
        <span>Built with React · Press / to search</span>
      </footer>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />

      {toastMessage && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={15} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
