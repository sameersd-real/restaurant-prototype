import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, size = 16, interactive = false, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onChange?.(s)}
          aria-label={interactive ? `Rate ${s} stars` : undefined}
          style={{
            background: 'none', border: 'none', padding: 0,
            cursor: interactive ? 'pointer' : 'default',
            display: 'flex', alignItems: 'center'
          }}
        >
          <Star
            size={size}
            fill={s <= rating ? 'var(--color-primary)' : 'transparent'}
            stroke={s <= rating ? 'var(--color-primary)' : 'var(--color-muted)'}
          />
        </button>
      ))}
    </div>
  );
}
