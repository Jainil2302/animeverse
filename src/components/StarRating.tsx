import { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number; // 0..5
  onChange: (value: number) => void;
  size?: number;
}

export function StarRating({ value, onChange, size = 22 }: StarRatingProps) {
  const [hovered, setHovered] = useState(0);
  const display = hovered || value;

  return (
    <div className="flex items-center gap-1.5" onMouseLeave={() => setHovered(0)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= display;
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star === value ? 0 : star)}
            onMouseEnter={() => setHovered(star)}
            aria-label={`Rate ${star} out of 5 stars`}
            className="transition-transform duration-150 hover:scale-125 focus:outline-none cursor-pointer"
          >
            <Star
              size={size}
              className={
                active
                  ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.55)]'
                  : 'text-slate-400/50 dark:text-slate-500/70'
              }
            />
          </button>
        );
      })}
      <span className="ml-2 text-xs font-semibold text-[var(--text-muted)]">
        {value > 0 ? `${value}/5 (${value * 2}/10)` : 'Tap to rate'}
      </span>
    </div>
  );
}
