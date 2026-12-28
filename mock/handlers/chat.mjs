import { randomUUID } from 'node:crypto';
import { M02Error, m02Route, rejectFields, requireObject, statusFilter } from '../lib/m02-request.mjs';
import { requireAvailableSchedule, scheduleLabels, validDate, validateSchedule } from './schedule.mjs';

const statuses = ['unanswered', 'advising', 'confirmed', 'completed'];
const chatRoles = ['admin', 'customer'];
const now = () => new Date().toISOString();

const senderView = ({ id, name, role }) => ({ id, name, role });
const summary = ({ id, customer, packageId, status, bookingId, updatedAt }) => ({
  id,
  customer,
  packageId,
  status,
  bookingId,
  updatedAt,
});

const withResourceLabels = (state, item) => ({ ...item, resourceLabels: scheduleLabels(state, item.schedule) });

function detail(state, conversation) {
  const proposal = conversation.proposals.find((item) => item.id === conversation.activeProposalId);
  return {
    ...summary(conversation),
    activeProposal: proposal ? withResourceLabels(state, proposal) : null,
    messages: conversation.messages.map((item) => (item.type === 'proposal' ? withResourceLabels(state, item) : item)),
  };
}

function allowed(conversation, user) {
  return user.role === 'admin' || conversation.customer.id === user.id;
}

function getConversation(state, id, user) {
  const conversation = state.conversations.find((item) => item.id === id);
  if (!conversation || !allowed(conversation, user)) throw new M02Error(404, 'Không tìm thấy hội thoại.');
  return conversation;
}

function validateText(value, field = 'text') {
  const text = typeof value === 'string' ? value.trim() : '';
  rejectFields({ [field]: (!text || text.length > 3000) && 'Nhập nội dung từ 1 đến 3.000 ký tự.' });
  return text;
}

function validatePackage(state, value) {
  const pkg = state.catalogue.packages.find((item) => item.id === value);
  rejectFields({ packageId: !pkg && 'Chọn gói có trong danh mục.' });
  return pkg;
}

function validateShootRequest(state, value) {
  const request = requireObject(value, 'message.request');
  const { shootTypeId, preferredDate, preferredTime, extraIds } = request;
  const validExtras =
    Array.isArray(extraIds) &&
    new Set(extraIds).size === extraIds.length &&
    extraIds.every((id) => state.catalogue.extras.some((item) => item.id === id));
  rejectFields({
    'message.request.shootTypeId':
      !state.catalogue.shootTypes.some((item) => item.id === shootTypeId) && 'Chọn loại buổi chụp.',
    'message.request.preferredDate': !validDate(preferredDate) && 'Chọn ngày hợp lệ.',
    'message.request.preferredTime':
      (typeof preferredTime !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(preferredTime)) &&
      'Nhập giờ theo HH:mm.',
    'message.request.extraIds': !validExtras && 'Chọn dịch vụ thêm có trong danh mục, mỗi dịch vụ một lần.',
  });
  return { shootTypeId, preferredDate, preferredTime, extraIds };
}

function initialMessage(state, value) {
  const message = requireObject(value, 'message');
  if (message.type === 'text') return { type: 'text', text: validateText(message.text, 'message.text') };
  if (message.type === 'booking_request') {
    return { type: 'booking_request', request: validateShootRequest(state, message.request) };
  }
  rejectFields({ 'message.type': 'Chọn tin nhắn hoặc yêu cầu chụp.' });
}

function appendMessage(conversation, user, content, createdAt = now()) {
  const message = { id: `msg-${randomUUID()}`, ...content, sender: senderView(user), createdAt };
  conversation.messages.push(message);
  conversation.updatedAt = createdAt;
  return message;
}

function listConversations({ state, user, query }) {
  const filter = statusFilter(query, statuses);
  const conversations = state.conversations.filter(
    (item) => allowed(item, user) && (filter === null || item.status === filter),
  );
  conversations.sort((first, second) => Date.parse(second.updatedAt) - Date.parse(first.updatedAt));
  return { status: 200, body: conversations.map(summary) };
}

function createConversation({ state, user, body }) {
  const input = requireObject(body);
  const packageId = input.packageId == null ? null : validatePackage(state, input.packageId).id;
  const firstMessage = initialMessage(state, input.message);
  const conversation = {
    id: `conv-${randomUUID()}`,
    customer: { id: user.id, name: user.name },
    packageId,
    status: 'unanswered',
    bookingId: null,
    activeProposalId: null,
    messages: [],
    proposals: [],
  };
  appendMessage(conversation, user, firstMessage);
  state.conversations.push(conversation);
  return { status: 201, body: detail(state, conversation) };
}

function sendMessage({ state, user, params, body }) {
  const conversation = getConversation(state, params.conversationId, user);
  const text = validateText(requireObject(body).text);
  if (user.role === 'admin' && conversation.status === 'unanswered') conversation.status = 'advising';
  return { status: 201, body: appendMessage(conversation, user, { type: 'text', text }) };
}

function sendProposal({ state, user, params, body }) {
  const conversation = getConversation(state, params.conversationId, user);
  if (conversation.bookingId) throw new M02Error(409, 'Hội thoại đã có booking. Hãy dùng chức năng đổi lịch.');
  const input = requireObject(body);
  const pkg = validatePackage(state, input.packageId ?? conversation.packageId);
  if (
    pkg.isStartingPrice ||
    pkg.priceUnit !== 'booking' ||
    !Number.isInteger(pkg.priceVnd) ||
    pkg.priceVnd < 2 ||
    pkg.priceVnd > 2147483647 ||
    !Number.isInteger(pkg.photoQuota) ||
    pkg.photoQuota < 1
  ) {
    rejectFields({ packageId: 'Chọn gói có giá cố định theo booking và số lượng ảnh hợp lệ.' });
  }
  const schedule = validateSchedule(state, input.schedule);
  requireAvailableSchedule(state, schedule);
  const proposal = {
    id: `proposal-${String(conversation.proposals.length + 1).padStart(2, '0')}`,
    status: 'pending',
    schedule,
    createdAt: now(),
    decidedAt: null,
  };
  conversation.packageId = pkg.id;
  conversation.activeProposalId = proposal.id;
  conversation.proposals.push(proposal);
  conversation.status = 'advising';
  appendMessage(conversation, user, { type: 'proposal', proposalId: proposal.id, schedule }, proposal.createdAt);
  return { status: 201, body: withResourceLabels(state, proposal) };
}

function decideProposal({ state, user, params, body }) {
  const conversation = getConversation(state, params.conversationId, user);
  const proposal = conversation.proposals.find((item) => item.id === params.proposalId);
  if (!proposal) throw new M02Error(404, 'Không tìm thấy đề xuất.');
  const { decision } = requireObject(body);
  rejectFields({ decision: !['accept', 'decline'].includes(decision) && 'Chọn đồng ý hoặc từ chối.' });
  if (conversation.activeProposalId !== proposal.id) {
    throw new M02Error(409, 'Đề xuất đã được thay bằng lịch khác.');
  }
  const next = decision === 'accept' ? 'accepted' : 'declined';
  if (proposal.status === next) return { status: 200, body: withResourceLabels(state, proposal) };
  if (proposal.status !== 'pending') throw new M02Error(409, 'Đề xuất đã có phản hồi.');

  proposal.status = next;
  proposal.decidedAt = now();
  conversation.status = next === 'accepted' ? 'confirmed' : 'advising';
  conversation.updatedAt = proposal.decidedAt;
  return { status: 200, body: withResourceLabels(state, proposal) };
}

export const chatRoutes = [
  m02Route('GET', '/api/conversations', chatRoles, listConversations),
  m02Route('POST', '/api/conversations', ['customer'], createConversation),
  m02Route('GET', '/api/conversations/{conversationId}', chatRoles, ({ state, user, params }) => ({
    status: 200,
    body: detail(state, getConversation(state, params.conversationId, user)),
  })),
  m02Route('POST', '/api/conversations/{conversationId}/messages', chatRoles, sendMessage),
  m02Route('POST', '/api/conversations/{conversationId}/proposals', ['admin'], sendProposal),
  m02Route('POST', '/api/conversations/{conversationId}/proposals/{proposalId}/decision', ['customer'], decideProposal),
];
