export const chatPath = '/customer/chat';
export const conversationPath = id => `${chatPath}/${encodeURIComponent(id)}`;
