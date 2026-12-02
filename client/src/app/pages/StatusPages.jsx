import { Link } from 'react-router-dom';
import { roleHome } from '../navigation.js';
import { useAuth } from '../../auth/AuthContext.jsx';

export function ForbiddenPage() {
  const auth = useAuth();
  return <section className="page narrow"><p className="eyebrow">GRADSTUDIO / 403</p><h1>Không đủ quyền</h1>
    <p>Tài khoản này không được mở trang vừa yêu cầu.</p>
    <Link className="button" to={auth.user ? roleHome(auth.user.role) : '/sign-in'}>{auth.user ? 'Về trang của tôi' : 'Đăng nhập'}</Link>
    <Link className="text-link" to="/">Xem dịch vụ công khai</Link>
  </section>;
}
export function NotFoundPage() {
  return <section className="page narrow"><p className="eyebrow">GRADSTUDIO / 404</p><h1>Không tìm thấy trang</h1><p>Địa chỉ này chưa có trong ứng dụng.</p><Link className="button" to="/">Về danh mục dịch vụ</Link></section>;
}
