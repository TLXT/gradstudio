import { EmptyState } from '../../components/DataState.jsx';
import { MessageText } from '../conversations/MessageMedia.jsx';
import { ScheduleSummary } from './ProposalSummary.jsx';
import { historyProposalLabel, scheduleParts } from './proposals.js';
const when = (value) => {
  const date = new Date(value);
  return Number.isFinite(date.valueOf())
    ? new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' }).format(
        date,
      )
    : value;
};
function ShootRequest({ request, catalogue }) {
  return (
    <div className="customer-chat-request">
      <p>
        <strong>Yêu cầu đặt chụp</strong>
      </p>
      <dl>
        <div>
          <dt>Loại chụp</dt>
          <dd>{catalogue?.shootTypes.find((item) => item.id === request.shootTypeId)?.name || request.shootTypeId}</dd>
        </div>
        <div>
          <dt>Ngày/giờ mong muốn</dt>
          <dd>
            {request.preferredDate} · {request.preferredTime} (giờ Việt Nam)
          </dd>
        </div>
      </dl>
      <p>Dịch vụ thêm</p>
      {request.extraIds.length ? (
        <ul>
          {request.extraIds.map((id) => (
            <li key={id}>{catalogue?.extras.find((item) => item.id === id)?.name || id}</li>
          ))}
        </ul>
      ) : (
        <EmptyState>Không chọn dịch vụ thêm.</EmptyState>
      )}
    </div>
  );
}

function ProposalMessage({ message, activeProposal }) {
  const current = message.proposalId === activeProposal?.id;
  const { shoot } = scheduleParts(message.schedule);
  return (
    <div className="customer-chat-proposal-message" data-current={current}>
      <div className="customer-chat-proposal-message-title">
        <strong>Đề xuất {message.proposalId}</strong>
        <span className="customer-chat-proposal-status" data-status={current ? activeProposal.status : 'history'}>
          {historyProposalLabel(message.proposalId, activeProposal)}
        </span>
      </div>
      {current ? (
        <a className="text-link" href="#proposal-section-title">
          Xem đề xuất hiện tại
        </a>
      ) : (
        <details>
          <summary>
            <span>Chi tiết lịch</span>
            <span>
              {shoot.date} · {shoot.time}
            </span>
          </summary>
          <ScheduleSummary schedule={message.schedule} labels={message.resourceLabels} />
        </details>
      )}
    </div>
  );
}

export default function Transcript({ messages, catalogue, activeProposal }) {
  if (!messages.length) return <EmptyState>Hội thoại chưa có tin nhắn.</EmptyState>;
  return (
    <ol className="customer-chat-messages">
      {messages.map((message, index) => (
        <li
          key={message.id}
          className="customer-chat-message"
          data-role={message.sender.role}
          data-type={message.type}
          style={{ '--chat-delay': `${Math.min(index, 3) * 40}ms` }}
        >
          <p className="customer-chat-sender">
            {message.sender.name}
            <time dateTime={message.createdAt}>{when(message.createdAt)}</time>
          </p>
          {message.type === 'text' ? (
            <MessageText text={message.text} />
          ) : message.type === 'booking_request' ? (
            <ShootRequest request={message.request} catalogue={catalogue} />
          ) : (
            <ProposalMessage message={message} activeProposal={activeProposal} />
          )}
        </li>
      ))}
    </ol>
  );
}
