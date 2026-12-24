import { Link } from 'react-router-dom';
import { roleHome } from '../navigation.js';
import { useAuth } from '../../auth/AuthContext.jsx';

export function ForbiddenPage() {
  const auth = useAuth();
  return (
    <section className="page narrow">
      <p className="eyebrow">GRADSTUDIO / 403</p>
      <h1>Không đủ quyền</h1>
      <p>Tài khoản này không được mở trang vừa yêu cầu.</p>
      <Link className="button" to={auth.user ? roleHome(auth.user.role) : '/sign-in'}>
        {auth.user ? 'Về trang của tôi' : 'Đăng nhập'}
      </Link>
      <Link className="text-link" to="/">
        Xem dịch vụ công khai
      </Link>
    </section>
  );
}
export function NotFoundPage() {
  return (
    <section className="page narrow">
      <p className="eyebrow">GRADSTUDIO / 404</p>
      <h1>Không tìm thấy trang</h1>
      <p>Địa chỉ này chưa có trong ứng dụng.</p>
      <Link className="button" to="/">
        Về danh mục dịch vụ
      </Link>
    </section>
  );
}

export function UnexpectedPage() {
  return (
    <main className="container page narrow">
      <h1>Trang này gặp lỗi</h1>
      <p>
        Bạn có thể tải lại trang hoặc quay về danh mục dịch vụ. Nếu vừa gửi yêu cầu, hãy kiểm tra trạng thái trước khi
        gửi lại.
      </p>
      <button className="button" type="button" onClick={() => window.location.reload()}>
        Tải lại trang
      </button>
      <Link className="text-link" to="/">
        Về danh mục dịch vụ
      </Link>
    </main>
  );
}
