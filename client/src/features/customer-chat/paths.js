export const chatPath = '/customer/chat';
export const packageChatPath = (id) => `${chatPath}?packageId=${encodeURIComponent(id)}`;
export const bookingHelpPath = (id) => `${chatPath}?bookingId=${encodeURIComponent(id)}#opening-text-title`;
export const conversationPath = (id) => `${chatPath}/${encodeURIComponent(id)}`;
