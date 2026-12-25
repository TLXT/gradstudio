import { useState, useSyncExternalStore } from 'react';
import { api } from '../../api/client.js';
import { getApiIssue, subscribeApiIssue } from '../../api/availability.js';

function subscribeOnline(update) {
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  return () => {
    window.removeEventListener('online', update);
    window.removeEventListener('offline', update);
  };
}

const available = () => navigator.onLine;
const messages = {
  network: ['Không kết nối được với GradStudio', 'Bạn có thể thử kết nối lại rồi dùng nút Thử lại trên màn đang mở.'],
  server: ['Máy chủ đang gặp sự cố', 'Hãy thử kết nối lại sau ít phút.'],
  timeout: [
    'Máy chủ phản hồi quá lâu',
    'Hãy thử kết nối lại. Với thao tác đã gửi, kiểm tra trạng thái trước khi gửi lại.',
  ],
  response: ['Phản hồi từ máy chủ chưa đọc được', 'Hãy thử kết nối lại rồi mở lại dữ liệu đang xem.'],
};

export default function ConnectionNotice() {
  const online = useSyncExternalStore(subscribeOnline, available, () => true);
  const issue = useSyncExternalStore(subscribeApiIssue, getApiIssue, () => null);
  const [pending, setPending] = useState(false);
  const info = !online
    ? ['Bạn đang ngoại tuyến', 'Kiểm tra Wi-Fi hoặc mạng di động. Khi có mạng, dùng Thử lại để tải dữ liệu.']
    : messages[issue];
  if (!info) return null;

  async function retry() {
    setPending(true);
    try {
      await api.request('/api/catalogue', { auth: false });
    } catch {
      /* The API client publishes the current connection state. */
    } finally {
      setPending(false);
    }
  }

  return (
    <aside className="connection-notice" aria-label="Trạng thái kết nối">
      <div className="container connection-notice-inner">
        <div role="status">
          <strong>{info[0]}</strong>
          <p>{info[1]}</p>
        </div>
        {online && (
          <button className="button button--secondary" type="button" disabled={pending} onClick={retry}>
            {pending ? 'Đang kiểm tra…' : 'Thử kết nối'}
          </button>
        )}
      </div>
    </aside>
  );
}
