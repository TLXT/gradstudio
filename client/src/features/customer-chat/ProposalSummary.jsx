import { EmptyState } from '../../components/DataState.jsx';
import { formatPrice } from '../catalogue/model.js';
import ResourceState from './ResourceState.jsx';
import { scheduleParts, proposalPackage } from './proposals.js';

export function ScheduleSummary({ schedule }) {
  const slots = scheduleParts(schedule);
  return <>
    <dl className="customer-chat-schedule">
      <div><dt>Makeup</dt><dd>{slots.makeup ? <>{slots.makeup.date} · {slots.makeup.time} (giờ Việt Nam)<br />Mã nhân viên: {slots.makeup.staffId}</> : 'Không có lịch makeup trong đề xuất.'}</dd></div>
      <div><dt>Chụp</dt><dd>{slots.shoot.date} · {slots.shoot.time} (giờ Việt Nam)<br />Mã nhân viên: {slots.shoot.staffId}<br />Mã phòng: {slots.shoot.roomId}</dd></div>
    </dl>
    <p className="fine-print">Chưa có tên nhân sự/phòng trong thông tin được cung cấp.</p>
  </>;
}
export default function ProposalSummary({ conversation, catalogue, headingLevel = 4 }) {
  const Heading = headingLevel === 6 ? 'h6' : 'h4';
  return <>
    <ScheduleSummary schedule={conversation.activeProposal.schedule} />
    <section className="customer-chat-proposal-package" aria-labelledby="proposal-package-title"><Heading id="proposal-package-title">Gói và giá tham khảo</Heading>
      <ResourceState resource={catalogue}>{data => {
        const item = proposalPackage(conversation, data);
        return item ? <><p>{item.name}</p><p className="catalogue-price">Giá danh mục: {formatPrice(item)}</p></> : <EmptyState>Chưa có thông tin gói và giá.</EmptyState>;
      }}</ResourceState>
    </section>
  </>;
}
