import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';

export default function VideoModal({ video, onClose }) {
  useEffect(() => {
    if (!video) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [video, onClose]);

  if (!video) return null;

  const embedSrc = video.youtubeId
    ? `https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0`
    : `https://www.youtube.com/embed/videoseries?list=${video.playlistId}`;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      onClick={onClose}
    >
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{video.title}</h3>
          <div className="modal-header-actions">
            <a
              className="icon-btn"
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={14} />
              <span>YouTube</span>
            </a>
            <button
              type="button"
              className="icon-btn square"
              onClick={onClose}
              aria-label="Close video player"
            >
              <X size={16} />
            </button>
          </div>
        </div>
        <div className="modal-video-frame">
          <iframe
            src={embedSrc}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
