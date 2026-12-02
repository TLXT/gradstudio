import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';

const copy = {
  customer: { title: 'Trang khách hàng', note: 'Chat và yêu cầu booking chưa sẵn sàng.' },
  admin: { title: 'Trang quản trị', note: 'Tư vấn và quản lý booking chưa sẵn sàng.' },
  staff: { title: 'Trang nhân viên', note: 'Danh sách công việc và thư viện ảnh chưa sẵn sàng.' },
  superadmin: { title: 'Trang Superadmin', note: 'Quản lý tài khoản và cài đặt chưa sẵn sàng.' },
};
export default function RoleHome() {
  const { user } = useAuth();
  const content = copy[user.role];
  return <section className="page role-page">
    <p className="eyebrow">GRADSTUDIO / KHÔNG GIAN CỦA BẠN</p>
    <h1>{content.title}</h1>
    <p className="lead">Chào {user.name}.</p>
    <div className="paper account-card"><h2>Thông tin tài khoản</h2><dl className="account-details"><div><dt>Họ tên</dt><dd>{user.name}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div></dl></div>
    <p className="state state--empty">{content.note}</p>
    <Link className="button" to="/">Xem danh mục dịch vụ</Link>
  </section>;
}
