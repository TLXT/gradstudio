export const conversationPath = (id) => `/api/conversations/${encodeURIComponent(id)}`;
export const conversationRoute = (id) => `/admin/conversations/${encodeURIComponent(id)}`;

export function createConversationApi(request) {
  return {
    read: request,
    reply: (id, text) => request(conversationPath(id) + '/messages', { method: 'POST', body: { text } }),
  };
}
