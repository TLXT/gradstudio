import { useState } from 'react';
import { formatDateTime, proposalStates } from '../m02/format.js';
import { useAction } from '../m02/state.js';
import { Field, FormNotice, ScheduleSummary, Status } from '../m02/ui.jsx';
import { MessageMediaTools, MessageText } from './MessageMedia.jsx';
import { outgoingMessage } from './message-media.js';

// Without a catalogue the ID stands in, so the message can still be read.
const nameOf = (items, id) => items?.find((item) => item.id === id)?.name ?? id;

export function Message({ message, activeProposal, catalogue, children }) {
  return (
    <li className="m02-message" data-role={message.sender.role} data-type={message.type}>
      <header>
        <strong>{message.sender.name}</strong>
        <time className="m02-muted" dateTime={message.createdAt}>
          {formatDateTime(message.createdAt)}
        </time>
      </header>
      {message.type === 'text' && <MessageText text={message.text} />}
      {message.type === 'booking_request' && (
        <div className="m02-stack">
          <p>Loại buổi chụp: {nameOf(catalogue?.shootTypes, message.request.shootTypeId)}</p>
          <p>
            Yêu cầu chụp ngày {message.request.preferredDate}, lúc {message.request.preferredTime}.
          </p>
          {message.request.extraIds.length > 0 && (
            <p>Dịch vụ thêm: {message.request.extraIds.map((id) => nameOf(catalogue?.extras, id)).join(', ')}</p>
          )}
        </div>
      )}
      {message.type === 'proposal' && (
        <div className="m02-stack">
          <strong>Đề xuất giờ chụp</strong>
          <ScheduleSummary schedule={message.schedule} labels={message.resourceLabels} />
          {activeProposal?.id === message.proposalId ? (
            <p>
              <Status values={proposalStates} value={activeProposal.status} />
            </p>
          ) : (
            <p className="m02-muted">Đề xuất trước</p>
          )}
          {children}
        </div>
      )}
    </li>
  );
}

export function ReplyForm({ send, id, onReply }) {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState([]);
  const action = useAction();

  async function submit(event) {
    event.preventDefault();
    const message = outgoingMessage(text, attachments);
    if (!message || message.length > 3000) {
      action.invalidate({ text: 'Nhập tin nhắn từ 1 đến 3.000 ký tự.' });
      return;
    }
    if (
      await action.run(async () => {
        const sent = await send(id, message);
        onReply(sent.id);
      }, 'Đã gửi tin nhắn.')
    ) {
      setText('');
      setAttachments([]);
    }
  }

  return (
    <form className="m02-form" noValidate onSubmit={submit}>
      <FormNotice action={action} />
      <Field
        as="textarea"
        label="Tin nhắn trả lời"
        name="text"
        value={text}
        error={action.error}
        disabled={action.pending}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) {
            return;
          }
          event.preventDefault();
          if (!event.repeat) event.currentTarget.form.requestSubmit();
        }}
        onChange={(event) => {
          setText(event.target.value);
          action.clear();
        }}
      />
      <MessageMediaTools
        attachments={attachments}
        onChange={(items) => {
          setAttachments(items);
          action.clear();
        }}
        disabled={action.pending}
      >
        <button className="m02-button" type="submit" disabled={action.pending}>
          Gửi tin nhắn
        </button>
      </MessageMediaTools>
    </form>
  );
}
