import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { AnimeTrailer } from '../types/anime';

interface TrailerModalProps {
  trailer: AnimeTrailer | null;
  title: string;
  onClose: () => void;
}

export function TrailerModal({ trailer, title, onClose }: TrailerModalProps) {
  useEffect(() => {
    if (!trailer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [trailer, onClose]);

  if (!trailer) return null;

  const embedUrl =
    trailer.site.toLowerCase() === 'dailymotion'
      ? `https://www.dailymotion.com/embed/video/${trailer.id}?autoplay=1`
      : `https://www.youtube.com/embed/${trailer.id}?autoplay=1&rel=0`;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-up"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} Trailer`}
    >
      <div
        className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-black shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-950/90 border-b border-white/10">
          <h3 className="font-display text-sm sm:text-base font-bold text-white truncate pr-4">
            {title} — Official Trailer
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close trailer"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-rose-500 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="aspect-video w-full bg-black">
          <iframe
            src={embedUrl}
            title={`${title} Trailer`}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
