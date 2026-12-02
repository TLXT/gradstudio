import { LoadingState, ErrorState } from '../../components/DataState.jsx';
export default function ResourceState({ resource, children }) {
  if (resource.status === 'loading') return <LoadingState>Đang tải dữ liệu…</LoadingState>;
  if (resource.status === 'error') return <ErrorState error={resource.error} onRetry={resource.reload} />;
  return children(resource.data);
}
