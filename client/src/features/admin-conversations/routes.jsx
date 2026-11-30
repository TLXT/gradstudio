import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { conversationStates, formatDateTime, proposalStates } from '../m02/format.js';
import { useAction, useResource } from '../m02/state.js';
import { Field, FormNotice, Page, Panel, ReadState, ScheduleSummary, Status } from '../m02/ui.jsx';
import { conversationPath, conversationRoute, createConversationApi } from './api.js';

function ConversationList({ api }) {
  const [status, setStatus] = useState('');
  const path = '/api/conversations' + (status ? `?status=${encodeURIComponent(status)}` : '');
  const resource = useResource(api.read, path);
  return (
    <Page title="Hội thoại">
      <Panel title="Danh sách hội thoại">
        <Field as="select" label="Lọc trạng thái" name="status" value={status} onChange={event => setStatus(event.target.value)}>
          <option value="">Tất cả trạng thái</option>
          {Object.entries(conversationStates).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Field>
        <ReadState resource={resource} label="hội thoại">{items => items.length ? (
          <ul className="m02-list">
            {items.map(item => <li key={item.id}>
              <Link className="m02-list-link" to={conversationRoute(item.id)}>
                <strong>{item.customer.name}</strong>
                <Status values={conversationStates} value={item.status} />
                {item.updatedAt && <time className="m02-muted" dateTime={item.updatedAt}>{formatDateTime(item.updatedAt)}</time>}
              </Link>
            </li>)}
          </ul>
        ) : <p className="m02-muted">Chưa có hội thoại trong danh sách này.</p>}</ReadState>
      </Panel>
    </Page>
  );
}

const extraLabels = { makeup: 'Makeup', costume: 'Thuê trang phục' };
const shootLabels = { 'graduation-individual': 'Tốt nghiệp cá nhân' };

function Message({ message, activeProposal }) {
  return (
    <li className="m02-message" data-role={message.sender.role}>
      <header>
        <strong>{message.sender.name}</strong>
        <time className="m02-muted" dateTime={message.createdAt}>{formatDateTime(message.createdAt)}</time>
      </header>
      {message.type === 'text' && <p>{message.text}</p>}
      {message.type === 'booking_request' && (
        <div className="m02-stack">
          <p>Loại buổi chụp: {shootLabels[message.request.shootTypeId] ?? message.request.shootTypeId}</p>
          <p>Yêu cầu chụp ngày {message.request.preferredDate}, lúc {message.request.preferredTime}.</p>
          {message.request.extraIds.length > 0 && <p>Dịch vụ thêm: {message.request.extraIds.map(id => extraLabels[id] ?? id).join(', ')}</p>}
        </div>
      )}
      {message.type === 'proposal' && (
        <div className="m02-stack">
          <strong>Đề xuất giờ chụp</strong>
          <ScheduleSummary schedule={message.schedule} />
          {activeProposal?.id === message.proposalId ? (
            <p><Status values={proposalStates} value={activeProposal.status} /></p>
          ) : <p className="m02-muted">Đề xuất trước</p>}
        </div>
      )}
    </li>
  );
}

function ReplyForm({ api, id, onReply }) {
  const [text, setText] = useState('');
  const action = useAction();

  async function submit(event) {
    event.preventDefault();
    const message = text.trim();
    if (!message || message.length > 3000) {
      action.invalidate({ text: 'Nhập tin nhắn từ 1 đến 3.000 ký tự.' });
      return;
    }
    if (await action.run(() => api.reply(id, message), 'Đã gửi tin nhắn.')) {
      setText('');
      onReply();
    }
  }

  return (
    <form className="m02-form" noValidate onSubmit={submit}>
      <FormNotice action={action} />
      <Field as="textarea" label="Tin nhắn trả lời" name="text" required value={text} error={action.error} disabled={action.pending}
        onChange={event => { setText(event.target.value); action.clear(); }} />
      <div className="m02-actions"><button className="m02-button" type="submit" disabled={action.pending}>Gửi tin nhắn</button></div>
    </form>
  );
}

function ConversationDetail({ api }) {
  const { conversationId } = useParams();
  const resource = useResource(api.read, conversationPath(conversationId));
  const links = <Link className="m02-button m02-button--quiet" to="/admin/conversations">Danh sách hội thoại</Link>;
  return (
    <Page title={resource.data?.customer.name ?? 'Chi tiết hội thoại'} tools={links}>
      <ReadState resource={resource} label="hội thoại">{conversation => (
        <Panel title="Tin nhắn">
          <div className="m02-actions">
            <Status values={conversationStates} value={conversation.status} />
            <button className="m02-button m02-button--quiet" type="button" onClick={resource.reload} disabled={resource.status === 'loading'}>Làm mới hội thoại</button>
            {conversation.bookingId ?
              <Link className="m02-button" to={`/admin/bookings/${encodeURIComponent(conversation.bookingId)}`}>Xem booking</Link>
              : <Link className="m02-button" to={conversationRoute(conversation.id) + '/schedule'}>Kiểm tra lịch</Link>}
          </div>
          {conversation.messages.length ? (
            <ol className="m02-list m02-stack">
              {conversation.messages.map(message => <Message key={message.id} message={message} activeProposal={conversation.activeProposal} />)}
            </ol>
          ) : <p className="m02-muted">Hội thoại chưa có tin nhắn.</p>}
          <ReplyForm key={conversation.id} api={api} id={conversation.id} onReply={resource.reload} />
        </Panel>
      )}</ReadState>
    </Page>
  );
}

export function createConversationRoutes(request) {
  const api = createConversationApi(request);
  return [
    { path: '/admin/conversations', element: <ConversationList api={api} /> },
    { path: '/admin/conversations/:conversationId', element: <ConversationDetail api={api} /> },
  ];
}
