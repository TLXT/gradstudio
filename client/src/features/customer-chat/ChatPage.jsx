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
  const catalogue = useResource(getCatalogue);
  return <div className="page customer-chat"><p className="eyebrow">GRADSTUDIO / KHÁCH HÀNG</p><h1>Chat và yêu cầu đặt chụp</h1>
    <Link className="text-link" to="/customer">← Về trang khách hàng</Link>
    <ChatHomeContent catalogue={catalogue} />
  </div>;
}
export function ChatHomeContent({ catalogue, onSelect, headingLevel = 2 }) {
  const conversations = useResource(chatApi.list), Heading = headingLevel === 3 ? 'h3' : 'h2';
  return <>
    <section aria-labelledby="conversation-list-title"><div className="customer-chat-heading"><Heading id="conversation-list-title">Hội thoại của tôi</Heading><button type="button" className="button button--secondary" disabled={conversations.status === 'loading'} onClick={conversations.reload}>Làm mới danh sách</button></div>
      <ResourceState resource={conversations}>{items => items.length ? <ul className="customer-chat-list">{items.map(item => <li key={item.id} className="paper">{onSelect ? <button type="button" className="text-button" onClick={() => onSelect(item)}>Mở hội thoại {item.id}</button> : <Link to={conversationPath(item.id)}>Mở hội thoại {item.id}</Link>}<p>{statusLabels[item.status]}</p><p>Mã gói: {item.packageId || 'Chưa chọn gói'}</p></li>)}</ul> : <EmptyState>Chưa có hội thoại. Bạn có thể mở cuộc trò chuyện hoặc gửi yêu cầu mới.</EmptyState>}</ResourceState>
    </section>
    <section className="customer-chat-catalogue" aria-labelledby="chat-catalogue-title"><Heading id="chat-catalogue-title">Danh mục cho yêu cầu mới</Heading><ResourceState resource={catalogue}>{() => <p>Các lựa chọn bên dưới được lấy từ danh mục studio.</p>}</ResourceState></section>
    <OpeningForms catalogue={catalogue} onCreated={onSelect} headingLevel={headingLevel} />
  </>;
}
function ConversationView({ id }) {
  const catalogue = useResource(getCatalogue);
  return <ConversationContent id={id} catalogue={catalogue} />;
}
export function ConversationContent({ id, catalogue, embedded = false }) {
  const loader = useCallback(signal => chatApi.detail(id, signal), [id]);
  const conversation = useResource(loader), Heading = embedded ? 'h3' : 'h1', SectionHeading = embedded ? 'h4' : 'h2';
  return <div className="page customer-chat"><p className="eyebrow">GRADSTUDIO / HỘI THOẠI</p><Heading>Hội thoại với studio</Heading><p className="fine-print">Mã hội thoại: {id}</p><Link className="text-link" to={chatPath}>← Danh sách và yêu cầu mới</Link>
    <section aria-labelledby="conversation-title"><div className="customer-chat-heading"><SectionHeading id="conversation-title">Nội dung hội thoại</SectionHeading><button className="button button--secondary" type="button" disabled={conversation.status === 'loading'} onClick={conversation.reload}>Làm mới hội thoại</button></div>
      <p className="fine-print">Bấm Làm mới để nhận nội dung mới từ studio.</p>
      <ResourceState resource={conversation}>{data => <><p>{statusLabels[data.status]}</p><Transcript messages={data.messages} activeProposal={data.activeProposal} catalogue={catalogue.status === 'ready' ? catalogue.data : null} /></>}</ResourceState>
    </section>
    <section className="customer-chat-catalogue" aria-labelledby="message-catalogue-title"><SectionHeading id="message-catalogue-title">Thông tin dịch vụ</SectionHeading><ResourceState resource={catalogue}>{() => <p>Tên loại chụp và dịch vụ thêm được đối chiếu với danh mục studio.</p>}</ResourceState></section>
    <ProposalDecision conversationId={id} resource={conversation} catalogue={catalogue} headingLevel={embedded ? 4 : 2} />
    {conversation.data && <MessageComposer conversationId={id} disabled={conversation.status !== 'ready'} onPosted={() => conversation.reload(true)} headingLevel={embedded ? 4 : 2} />}
    <p className="fine-print">Yêu cầu đặt chụp mới mở một hội thoại riêng. Trong hội thoại này bạn có thể gửi thêm tin nhắn.</p><Link className="button button--secondary" to={chatPath}>Mở yêu cầu đặt chụp mới</Link>
  </div>;
}
export function ConversationPage() { const { conversationId } = useParams(); return <ConversationView key={conversationId} id={conversationId} />; }
