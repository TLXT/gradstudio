import { Navigate, useLocation, useParams } from 'react-router-dom';
import { ChatHomePage, ConversationPage } from './ChatPage.jsx';
import { chatPath, conversationPath } from './paths.js';

function PreviousChatRoute() {
  const { conversationId } = useParams();
  const { search, hash } = useLocation();
  const query = new URLSearchParams(search);
  if (query.has('package') && !query.has('packageId')) query.set('packageId', query.get('package'));
  query.delete('package');
  return (
    <Navigate
      replace
      to={{ pathname: conversationId ? conversationPath(conversationId) : chatPath, search: query.toString(), hash }}
    />
  );
}

export const customerChatRoutes = [
  { path: chatPath, element: <ChatHomePage /> },
  { path: `${chatPath}/:conversationId`, element: <ConversationPage /> },
];

export const previousChatRoutes = [
  { path: '/conversations', element: <PreviousChatRoute /> },
  { path: '/conversations/:conversationId', element: <PreviousChatRoute /> },
];
