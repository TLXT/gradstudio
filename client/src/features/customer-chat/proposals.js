import { ApiError } from '../../api/client.js';
export const proposalLabels = { pending: 'Đang chờ phản hồi', accepted: 'Đã đồng ý', declined: 'Đã từ chối' };
const invalid = () => {
  throw new ApiError('Chưa đọc được đề xuất lịch. Vui lòng làm mới hội thoại.', {
    status: 502,
    code: 'INVALID_RESPONSE',
  });
};
const timestamp = (value) =>
  typeof value === 'string' && /(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value));
export function validateProposal(proposal) {
  if (
    !proposal ||
    typeof proposal.id !== 'string' ||
    !proposal.id ||
    !Object.hasOwn(proposalLabels, proposal.status) ||
    !timestamp(proposal.createdAt)
  )
    invalid();
  if (proposal.decidedAt !== null && !timestamp(proposal.decidedAt)) invalid();
  const schedule = proposal.schedule;
  if (!schedule || !schedule.shoot || !(schedule.makeup === null || typeof schedule.makeup === 'object')) invalid();
  for (const slot of [schedule.makeup, schedule.shoot].filter(Boolean)) {
    if (
      typeof slot.staffId !== 'string' ||
      !slot.staffId ||
      !timestamp(slot.startsAt) ||
      !timestamp(slot.endsAt) ||
      Date.parse(slot.startsAt) >= Date.parse(slot.endsAt)
    )
      invalid();
  }
  if (typeof schedule.shoot.roomId !== 'string' || !schedule.shoot.roomId) invalid();
  return proposal;
}
export const canRespond = (conversation, messageId) =>
  !!conversation?.activeProposal?.id &&
  conversation.activeProposal.status === 'pending' &&
  !conversation.bookingId &&
  (messageId === undefined || messageId === conversation.activeProposal.id);
export const historyProposalLabel = (messageId, active) =>
  messageId === active?.id ? proposalLabels[active.status] : 'Đề xuất cũ';
export const proposalPackage = (conversation, catalogue) =>
  catalogue?.services.flatMap((service) => service.packages).find((item) => item.id === conversation.packageId) ?? null;
const date = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});
const time = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
export function scheduleParts(schedule) {
  const slot = (value) =>
    value
      ? {
          ...value,
          date: date.format(new Date(value.startsAt)),
          time: `${time.format(new Date(value.startsAt))}–${time.format(new Date(value.endsAt))}`,
        }
      : null;
  return { makeup: slot(schedule.makeup), shoot: slot(schedule.shoot) };
}
