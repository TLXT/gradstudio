import { ChatHomePage, ConversationPage } from './ChatPage.jsx';
export const customerChatRoutes = [
  { path: '/customer/chat', element: <ChatHomePage /> },
  { path: '/customer/chat/:conversationId', element: <ConversationPage /> },
];
