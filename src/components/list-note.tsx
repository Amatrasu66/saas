/** Loading, error and empty line for a list. */
export function ListNote({ loading, error, onRetry, empty }: {
  loading: boolean;
  error?: unknown;
  onRetry?: () => void;
  empty: string;
}) {
  if (loading) return <p className="note" role="status">Loading…</p>;
  if (error) {
    return (
      <div className="note" role="alert">
        Could not load this list.
        {onRetry && <button type="button" onClick={onRetry}>Try again</button>}
      </div>
    );
  }
  return <p className="note">{empty}</p>;
}
