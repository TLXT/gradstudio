import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../../components/DataState.jsx';
import { getCatalogue } from '../catalogue/api.js';
import { chatApi, statusLabels } from './api.js';
import { chatPath, conversationPath } from './paths.js';
import { useResource } from './useResource.js';
import ResourceState from './ResourceState.jsx';
import OpeningForms from './OpeningForms.jsx';
import MessageComposer from './MessageComposer.jsx';
import Transcript from './Transcript.jsx';
import ProposalDecision from './ProposalDecision.jsx';
import './customer-chat.css';

export function ChatHomePage() {
  const conversations = useResource(chatApi.list), catalogue = useResource(getCatalogue);
  return <div className="page customer-chat"><p className="eyebrow">GRADSTUDIO / KHÁCH HÀNG</p><h1>Chat và yêu cầu đặt chụp</h1>
    <Link className="text-link" to="/customer">← Về trang khách hàng</Link>
    <section aria-labelledby="conversation-list-title"><div className="customer-chat-heading"><h2 id="conversation-list-title">Hội thoại của tôi</h2><button type="button" className="button button--secondary" disabled={conversations.status === 'loading'} onClick={conversations.reload}>Làm mới danh sách</button></div>
      <ResourceState resource={conversations}>{items => items.length ? <ul className="customer-chat-list">{items.map(item => <li key={item.id} className="paper"><Link to={conversationPath(item.id)}>Mở hội thoại {item.id}</Link><p>{statusLabels[item.status]}</p><p>Mã gói: {item.packageId || 'Chưa chọn gói'}</p></li>)}</ul> : <EmptyState>Chưa có hội thoại. Bạn có thể mở cuộc trò chuyện hoặc gửi yêu cầu mới.</EmptyState>}</ResourceState>
    </section>
    <section className="customer-chat-catalogue" aria-labelledby="chat-catalogue-title"><h2 id="chat-catalogue-title">Danh mục cho yêu cầu mới</h2><ResourceState resource={catalogue}>{() => <p>Các lựa chọn bên dưới được lấy từ danh mục studio.</p>}</ResourceState></section>
    <OpeningForms catalogue={catalogue} />
  </div>;
}
function ConversationView({ id }) {
  const loader = useCallback(signal => chatApi.detail(id, signal), [id]);
  const conversation = useResource(loader), catalogue = useResource(getCatalogue);
  return <div className="page customer-chat"><p className="eyebrow">GRADSTUDIO / HỘI THOẠI</p><h1>Hội thoại với studio</h1><p className="fine-print">Mã hội thoại: {id}</p><Link className="text-link" to={chatPath}>← Danh sách và yêu cầu mới</Link>
    <section aria-labelledby="conversation-title"><div className="customer-chat-heading"><h2 id="conversation-title">Nội dung hội thoại</h2><button className="button button--secondary" type="button" disabled={conversation.status === 'loading'} onClick={conversation.reload}>Làm mới hội thoại</button></div>
      <p className="fine-print">Bấm Làm mới để nhận nội dung mới từ studio.</p>
      <ResourceState resource={conversation}>{data => <><p>{statusLabels[data.status]}</p><Transcript messages={data.messages} activeProposal={data.activeProposal} catalogue={catalogue.status === 'ready' ? catalogue.data : null} /></>}</ResourceState>
    </section>
    <section className="customer-chat-catalogue" aria-labelledby="message-catalogue-title"><h2 id="message-catalogue-title">Thông tin dịch vụ</h2><ResourceState resource={catalogue}>{() => <p>Tên loại chụp và dịch vụ thêm được đối chiếu với danh mục studio.</p>}</ResourceState></section>
    <ProposalDecision conversationId={id} resource={conversation} catalogue={catalogue} />
    {conversation.data && <MessageComposer conversationId={id} disabled={conversation.status !== 'ready'} onPosted={() => conversation.reload(true)} />}
    <p className="fine-print">Yêu cầu đặt chụp mới mở một hội thoại riêng. Trong hội thoại này bạn có thể gửi thêm tin nhắn.</p><Link className="button button--secondary" to={chatPath}>Mở yêu cầu đặt chụp mới</Link>
  </div>;
}
export function ConversationPage() { const { conversationId } = useParams(); return <ConversationView key={conversationId} id={conversationId} />; }
