export default function Sidebar({
  categories,
  selectedCategory,
  completedIds,
  onSelectCategory,
}) {
  const handleJump = (catId) => {
    if (selectedCategory !== 'all' && selectedCategory !== catId) {
      onSelectCategory('all');
      requestAnimationFrame(() => {
        document.getElementById(catId)?.scrollIntoView({ behavior: 'smooth' });
      });
      return;
    }
    document.getElementById(catId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <aside className="sidebar" aria-label="Document sections">
      <div>
        <h2 className="sidebar-heading">Contents</h2>
        <ul className="toc-list">
          <li>
            <button
              type="button"
              className={`toc-btn ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => {
                onSelectCategory('all');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <span className="toc-left">
                <span>✦</span>
                <span>All Sections</span>
              </span>
              <span className="toc-count">
                {categories.reduce((acc, c) => acc + c.items.length, 0)}
              </span>
            </button>
          </li>

          {categories.map((cat) => {
            const doneCount = cat.items.filter((i) =>
              completedIds.has(i.id)
            ).length;
            return (
              <li key={cat.id}>
                <button
                  type="button"
                  className={`toc-btn accent-${cat.accent} ${
                    selectedCategory === cat.id ? 'active' : ''
                  }`}
                  onClick={() => handleJump(cat.id)}
                >
                  <span className="toc-left">
                    <span>{cat.emoji}</span>
                    <span>{cat.title}</span>
                  </span>
                  <span className="toc-count">
                    {doneCount > 0
                      ? `${doneCount}/${cat.items.length}`
                      : cat.items.length}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="sidebar-tip">
        Press <kbd>/</kbd> to search across all videos, repos, guides, books,
        papers, courses, and newsletters. Progress and bookmarks save
        automatically in your browser.
      </div>
    </aside>
  );
}
