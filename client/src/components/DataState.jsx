export function LoadingState({ children = 'Đang tải dữ liệu…' }) {
  return (
    <p className="state state--loading" role="status">
      <span className="loading-dot" aria-hidden="true" />
      {children}
    </p>
  );
}
export function ErrorState({ error, onRetry }) {
  return (
    <div className="state state--error" role="alert">
      <p>{error?.message || 'Chưa tải được dữ liệu. Vui lòng thử lại.'}</p>
      <button className="button button--secondary" type="button" onClick={onRetry}>
        Thử lại
      </button>
    </div>
  );
}
export function EmptyState({ children = 'Chưa có dữ liệu.' }) {
  return <p className="state state--empty">{children}</p>;
}
export function FieldError({ id, children }) {
  return children ? (
    <p id={id} className="field-error">
      {children}
    </p>
  ) : null;
}
