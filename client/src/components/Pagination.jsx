export default function Pagination({ page, pages, onPage }) {
  if (!pages || pages <= 1) return null;
  return (
    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'center', marginTop: 'var(--spacing-xl)' }}>
      <button className="btn btn-ghost btn-sm" onClick={() => onPage(page - 1)} disabled={page <= 1}>
        Previous
      </button>
      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
        Page {page} of {pages}
      </span>
      <button className="btn btn-ghost btn-sm" onClick={() => onPage(page + 1)} disabled={page >= pages}>
        Next
      </button>
    </div>
  );
}
