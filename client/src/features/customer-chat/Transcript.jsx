import { EmptyState } from '../../components/DataState.jsx';
import { MessageText } from '../conversations/MessageMedia.jsx';
import { ScheduleSummary } from './ProposalSummary.jsx';
import { historyProposalLabel } from './proposals.js';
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
            <>
              <p>
                <strong>Đề xuất {message.proposalId}</strong> ·{' '}
                {historyProposalLabel(message.proposalId, activeProposal)}
              </p>
              <ScheduleSummary schedule={message.schedule} labels={message.resourceLabels} />
              <p>Chỉ phản hồi tại mục Đề xuất lịch hiện tại khi còn chờ.</p>
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
