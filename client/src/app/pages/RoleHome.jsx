import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';

const copy = {
  customer: {
    title: 'Trang khách hàng',
    links: [
      ['/customer/chat', 'Chat và yêu cầu đặt chụp'],
      ['/bookings', 'Lịch chụp của tôi'],
      ['/account/reminders', 'Nhắc lịch'],
    ],
  },
  admin: {
    title: 'Trang quản trị',
    links: [
      ['/admin/conversations', 'Hội thoại'],
      ['/admin/bookings', 'Quản lý lịch chụp'],
    ],
  },
  staff: { title: 'Trang nhân viên', links: [['/staff/jobs', 'Công việc của tôi']] },
  superadmin: {
    title: 'Trang Superadmin',
    links: [
      ['/superadmin/admins', 'Tài khoản Admin'],
      ['/superadmin/settings', 'Cài đặt studio'],
    ],
  },
};
export default function RoleHome({ profile = false }) {
  const { user } = useAuth();
  const content = copy[user.role];
  return (
    <section className="page role-page">
      <p className="eyebrow">GRADSTUDIO / KHÔNG GIAN CỦA BẠN</p>
      <h1>{profile ? 'Hồ sơ cá nhân' : content.title}</h1>
      <p className="lead">Chào {user.name}.</p>
      <div className="paper account-card">
        <h2>Thông tin tài khoản</h2>
        <dl className="account-details">
          <div>
            <dt>Họ tên</dt>
            <dd>{user.name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
        </dl>
      </div>
      <nav aria-label="Chức năng tài khoản">
        {content.links.map(([path, label]) => (
          <Link key={path} className="button" to={path}>
            {label}
          </Link>
        ))}
        <Link className="button" to="/">
          Xem danh mục dịch vụ
        </Link>
      </nav>
    </section>
  );
}
