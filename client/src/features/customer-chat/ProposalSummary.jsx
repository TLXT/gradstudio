import { EmptyState } from '../../components/DataState.jsx';
import { formatPrice } from '../catalogue/model.js';
import ResourceState from './ResourceState.jsx';
import { scheduleParts, proposalPackage } from './proposals.js';

export function ScheduleSummary({ schedule, labels = {} }) {
  const slots = scheduleParts(schedule);
  return (
    <dl className="customer-chat-schedule">
      <div>
        <dt>Trang điểm</dt>
        <dd>
          {slots.makeup ? (
            <>
              <strong>
                {slots.makeup.date} · {slots.makeup.time}
              </strong>
              <span>Nhân viên: {labels.makeupStaff ?? slots.makeup.staffId}</span>
            </>
          ) : (
            'Không có lịch trang điểm.'
          )}
        </dd>
      </div>
      <div>
        <dt>Chụp ảnh</dt>
        <dd>
          <strong>
            {slots.shoot.date} · {slots.shoot.time}
          </strong>
          <span>Nhân viên: {labels.photographer ?? slots.shoot.staffId}</span>
          <span>Phòng: {labels.room ?? slots.shoot.roomId}</span>
        </dd>
      </div>
    </dl>
  );
}
export default function ProposalSummary({ conversation, catalogue, headingLevel = 4 }) {
  const Heading = headingLevel === 6 ? 'h6' : 'h4';
  return (
    <>
      <section className="customer-chat-proposal-package" aria-labelledby="proposal-package-title">
        <Heading id="proposal-package-title">Giá tham khảo</Heading>
        <ResourceState resource={catalogue}>
          {(data) => {
            const item = proposalPackage(conversation, data);
            return item ? (
              <>
                <p className="catalogue-price">{formatPrice(item)}</p>
                <p>{item.name}</p>
              </>
            ) : (
              <EmptyState>Chưa có thông tin gói và giá.</EmptyState>
            );
          }}
        </ResourceState>
      </section>
      <p className="customer-chat-timezone">Giờ Việt Nam</p>
      <ScheduleSummary
        schedule={conversation.activeProposal.schedule}
        labels={conversation.activeProposal.resourceLabels}
      />
    </>
  );
}
