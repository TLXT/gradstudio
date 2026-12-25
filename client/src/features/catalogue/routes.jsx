import { Navigate, useLocation } from 'react-router-dom';
import { chatPath, conversationPath } from '../customer-chat/paths.js';
import CataloguePage from './CataloguePage.jsx';

const previousSections = new Map([
  ['#goi-chup', '#packages'],
  ['#anh-tham-khao', '#gallery'],
]);

function CatalogueRoute() {
  const { search, hash } = useLocation();
  if (hash !== '#chat') return <CataloguePage />;
  const query = new URLSearchParams(search);
  const id = query.get('conversationId');
  query.delete('conversationId');
  return <Navigate replace to={{ pathname: id ? conversationPath(id) : chatPath, search: query.toString() }} />;
}

function PreviousServicesRoute() {
  const { search, hash } = useLocation();
  return <Navigate replace to={{ pathname: '/', search, hash: previousSections.get(hash) ?? hash }} />;
}

export const catalogueRoutes = [
  { path: '/', element: <CatalogueRoute /> },
  { path: '/dich-vu', element: <PreviousServicesRoute /> },
];
