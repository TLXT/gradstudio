import { Link } from 'react-router-dom';
import { accountShortcut } from '../../../app/navigation.js';
import { useAuth } from '../../../auth/AuthContext.jsx';
import { chatPath } from '../../customer-chat/paths.js';
import { Brand } from './ServicesHeader.jsx';
export default function ServicesFooter() {
  const { user } = useAuth();
  const shortcut = accountShortcut(user?.role);
  return (
    <footer className="services-footer">
      <div className="container services-footer-inner">
        <div>
          <Brand />
          <p>Những ngày đáng nhớ, được giữ lại.</p>
        </div>
        <nav aria-label="Điều hướng cuối trang">
          <a href="#packages">Gói chụp</a>
          <Link to={chatPath}>Chat với studio</Link>
          <Link to={shortcut.path}>{shortcut.label}</Link>
        </nav>
      </div>
    </footer>
  );
}
