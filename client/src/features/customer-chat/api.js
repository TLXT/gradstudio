import { api, ApiError } from '../../api/client.js';
import { validateProposal } from './proposals.js';
export const statusLabels = {
  unanswered: 'Chưa trả lời',
  advising: 'Đang tư vấn',
  confirmed: 'Đã chốt lịch',
  completed: 'Hoàn thành',
};
const invalid = () => {
  throw new ApiError('Chưa đọc được dữ liệu hội thoại. Vui lòng thử lại.', { status: 502, code: 'INVALID_RESPONSE' });
};
function summary(value) {
  if (
    !value ||
    typeof value.id !== 'string' ||
    !value.customer ||
    typeof value.customer.name !== 'string' ||
    !Object.hasOwn(statusLabels, value.status)
  )
    invalid();
  return value;
}
function message(value) {
  if (
    !value ||
    typeof value.id !== 'string' ||
    !['text', 'booking_request', 'proposal'].includes(value.type) ||
    typeof value.sender?.name !== 'string' ||
    typeof value.createdAt !== 'string'
  )
    invalid();
  if (value.type === 'text' && typeof value.text !== 'string') invalid();
  if (value.type === 'booking_request' && (!value.request || !Array.isArray(value.request.extraIds))) invalid();
  if (value.type === 'proposal' && !value.schedule?.shoot) invalid();
  return value;
}
function detail(value) {
  summary(value);
  if (!Array.isArray(value.messages)) invalid();
  value.messages.forEach(message);
  if (value.activeProposal !== null) validateProposal(value.activeProposal);
  return value;
}
export function createChatApi(client) {
  const path = (id) => `/api/conversations/${encodeURIComponent(id)}`;
  return {
    async list(signal) {
      const result = await client.request('/api/conversations', { signal });
      if (!Array.isArray(result)) invalid();
      return result.map(summary);
    },
    async create(body, signal) {
      return detail(await client.request('/api/conversations', { method: 'POST', body, signal }));
    },
    async detail(id, signal) {
      return detail(await client.request(path(id), { signal }));
    },
    async send(id, text, signal) {
      return message(
        await client.request(`${path(id)}/messages`, { method: 'POST', body: { text: text.trim() }, signal }),
      );
    },
    async decide(id, proposalId, decision, signal) {
      if (!['accept', 'decline'].includes(decision))
        throw new ApiError('Chọn đồng ý hoặc từ chối.', {
          status: 400,
          code: 'VALIDATION_ERROR',
          fieldErrors: { decision: 'Chọn đồng ý hoặc từ chối.' },
        });
      const result = validateProposal(
        await client.request(`${path(id)}/proposals/${encodeURIComponent(proposalId)}/decision`, {
          method: 'POST',
          body: { decision },
          signal,
        }),
      );
      if (result.id !== proposalId || result.status !== (decision === 'accept' ? 'accepted' : 'declined')) invalid();
      return result;
    },
  };
}
export const chatApi = createChatApi(api);
