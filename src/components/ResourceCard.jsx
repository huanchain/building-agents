import {
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  ListVideo,
  Play,
} from 'lucide-react';
import { getDomainLabel } from '../data/resources';

export default function ResourceCard({
  item,
  accent,
  isDone,
  isBookmarked,
  isCopied,
  onToggleDone,
  onToggleBookmark,
  onCopy,
  onWatchVideo,
}) {
  const domain = getDomainLabel(item.url);
  const paddedOrder = String(item.order).padStart(2, '0');
  const isVideoCard = Boolean(item.youtubeId || item.playlistId);

  return (
    <article className={`card accent-${accent} ${isDone ? 'is-done' : ''}`}>
      {isVideoCard && (
        <button
          type="button"
          className="video-thumb-btn"
          onClick={() => onWatchVideo(item)}
          aria-label={`Play ${item.title}`}
        >
          {item.youtubeId ? (
            <img
              className="video-thumb-img"
              src={`https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`}
              alt={item.title}
              loading="lazy"
            />
          ) : (
            <div className="playlist-cover">
              <ListVideo size={30} />
              <span className="playlist-cover-label">YouTube Playlist</span>
              <span className="playlist-cover-title">{item.title}</span>
            </div>
          )}
          <span className="thumb-index">#{paddedOrder}</span>
          <span className="play-overlay">
            <span className="play-circle">
              <Play size={20} fill="currentColor" style={{ marginLeft: 2 }} />
            </span>
          </span>
        </button>
      )}

      <div className="card-body">
        <div className="card-top">
          <button
            type="button"
            className={`check-btn ${isDone ? 'checked' : ''}`}
            onClick={() => onToggleDone(item.id)}
            aria-label={isDone ? `Mark ${item.title} incomplete` : `Mark ${item.title} complete`}
            aria-pressed={isDone}
            title={isDone ? 'Completed' : 'Mark as completed'}
          >
            {isDone && <Check size={13} strokeWidth={3} />}
          </button>

          <div className="card-main">
            <a
              className="card-title-link"
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {!isVideoCard && (
                <span className="card-index-inline">{paddedOrder}</span>
              )}
              <span className="card-title">{item.title}</span>
            </a>

            {item.authors?.length > 0 && (
              <div className="card-authors">
                by{' '}
                {item.authors.map((author, idx) => (
                  <span key={author.name}>
                    {idx > 0 && (idx === item.authors.length - 1 ? ' & ' : ', ')}
                    {author.url ? (
                      <a
                        className="author-link"
                        href={author.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {author.name}
                      </a>
                    ) : (
                      <span>{author.name}</span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card-footer">
          <div className="card-meta-left">
            <span className="domain-chip">{domain}</span>
            {item.tags?.slice(0, 2).map((tag) => (
              <span key={tag} className="tag-chip">
                {tag}
              </span>
            ))}
          </div>

          <div className="card-actions">
            <button
              type="button"
              className={`mini-btn ${isBookmarked ? 'bookmarked' : ''}`}
              onClick={() => onToggleBookmark(item.id)}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark resource'}
              title={isBookmarked ? 'Bookmarked' : 'Bookmark'}
            >
              <Bookmark
                size={15}
                fill={isBookmarked ? 'currentColor' : 'none'}
              />
            </button>

            <button
              type="button"
              className="mini-btn"
              onClick={() => onCopy(item)}
              aria-label={`Copy link for ${item.title}`}
              title="Copy link"
            >
              {isCopied ? <Check size={15} /> : <Copy size={14} />}
            </button>

            <a
              className="mini-btn"
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${item.title}`}
              title="Open link"
            >
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
