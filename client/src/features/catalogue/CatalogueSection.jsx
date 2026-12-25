import { LoadingState, ErrorState } from '../../components/DataState.jsx';
export default function CatalogueSection({ id, title, result, onRetry, children }) {
  return (
    <section
      id={id}
      className="catalogue-section"
      aria-labelledby={`${id}-title`}
      aria-busy={result.status === 'loading'}
    >
      <h2 id={`${id}-title`} tabIndex={-1}>
        {title}
      </h2>
      {result.status === 'loading' ? (
        <LoadingState>Đang tải {title.toLowerCase()}…</LoadingState>
      ) : result.status === 'error' ? (
        <ErrorState error={result.error} onRetry={onRetry} />
      ) : (
        children(result.data)
      )}
    </section>
  );
}
