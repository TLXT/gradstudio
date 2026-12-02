import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';
import { roleHome } from '../../app/navigation.js';
import { LoadingState, ErrorState } from '../../components/DataState.jsx';
import { ChatHomeContent, ConversationContent } from './ChatPage.jsx';
export default function InlineCustomerChat({ catalogue }) {
  const auth = useAuth(), location = useLocation(), navigate = useNavigate(), query = new URLSearchParams(location.search), conversationId = query.get('conversationId');
  function select(conversation) { const next = new URLSearchParams(location.search); next.set('conversationId', conversation.id); navigate({ pathname: '/', search: next.toString(), hash: '#chat' }); }
  return <section className="container services-chat" aria-labelledby="chat-title" id="chat" tabIndex={-1}><div className="services-chat-paper customer-chat">
    <div className="services-chat-header"><div className="services-chat-identity"><span className="services-initial" aria-hidden="true">G</span><div><h2 id="chat-title">Chat với studio</h2><p className="services-chat-subtitle">Trao đổi về buổi chụp của bạn</p></div></div></div>
    <div className="services-chat-content">{auth.status === 'checking' ? <LoadingState>Đang khôi phục phiên…</LoadingState> : auth.status === 'error' ? <ErrorState error={auth.error} onRetry={auth.retry} /> : auth.status !== 'authenticated' ? <><p>Đăng nhập bằng tài khoản khách để gửi tin nhắn hoặc yêu cầu đặt chụp.</p><Link className="button" to="/sign-in" state={{ from: `/${location.search}#chat` }}>Đăng nhập để tư vấn</Link></> : auth.user.role !== 'customer' ? <><p>Khung tư vấn này dành cho tài khoản khách hàng.</p><Link className="button button--secondary" to={roleHome(auth.user.role)}>Đến trang của tôi</Link></> : conversationId ? <><button type="button" className="button button--secondary" onClick={() => { query.delete('conversationId'); navigate({ pathname: '/', search: query.toString(), hash: '#chat' }); }}>Danh sách và yêu cầu mới</button><ConversationContent key={conversationId} id={conversationId} catalogue={catalogue} embedded /></> : <ChatHomeContent catalogue={catalogue} headingLevel={3} onSelect={select} />}</div>
  </div></section>;
}
