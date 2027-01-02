import { useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { bookingRoute } from '../admin-bookings/api.js';
import { getCatalogue } from '../catalogue/api.js';
import { Message, ReplyForm } from '../conversations/thread.jsx';
import { useTranscriptScroll } from '../conversations/useTranscriptScroll.js';
import { conversationStates, formatDateTime } from '../m02/format.js';
import { matchesSearch, useListFilters } from '../m02/list-filter.js';
import { useResource } from '../m02/state.js';
import { Field, Page, Panel, ReadState, ScheduleSummary, Status } from '../m02/ui.jsx';
import { conversationPath, conversationRoute, createConversationApi } from './api.js';

const readCatalogue = (_path, { signal }) => getCatalogue(signal);

function ConversationInbox({ api, className, refreshKey }) {
  const { status, params, setFilter } = useListFilters(conversationStates);
  const [query, setQuery] = useState('');
  const path = '/api/conversations' + (status ? `?status=${encodeURIComponent(status)}` : '');
  const resource = useResource(api.read, path, { background: true, refreshKey });
  return (
    <Panel title="Danh sách khách" className={className}>
      <div className="m02-filterbar">
        <Field
          label="Tìm tên khách"
          name="query"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Field
          as="select"
          label="Lọc trạng thái"
          name="status"
          value={status}
          onChange={(event) => setFilter('status', event.target.value)}
        >
          <option value="">Tất cả trạng thái</option>
          {Object.entries(conversationStates).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Field>
      </div>
      <ReadState resource={resource} label="hội thoại">
        {(items) => {
          const matches = items.filter((item) => matchesSearch(query, item.customer.name, item.bookingId));
          return matches.length ? (
            <ul className="m02-list">
              {matches.map((item) => (
                <li key={item.id}>
                  <NavLink
                    className="m02-list-link m02-contact"
                    to={{ pathname: conversationRoute(item.id), search: params.toString() }}
                    end
                  >
                    <span className="m02-initial" aria-hidden="true">
                      {item.customer.name.trim().split(/\s+/).at(-1)?.[0]}
                    </span>
                    <span className="m02-contact-info">
                      <strong>{item.customer.name}</strong>
                      <Status values={conversationStates} value={item.status} />
                      {item.updatedAt && (
                        <time className="m02-muted" dateTime={item.updatedAt}>
                          {formatDateTime(item.updatedAt)}
                        </time>
                      )}
                    </span>
                  </NavLink>
                </li>
              ))}
            </ul>
          ) : (
            <p className="m02-muted">
              {items.length ? 'Không tìm thấy khách phù hợp.' : 'Chưa có hội thoại trong danh sách này.'}
            </p>
          );
        }}
      </ReadState>
    </Panel>
  );
}

function ConversationList({ api }) {
  return (
    <Page title="Hội thoại">
      <ConversationInbox api={api} />
    </Page>
  );
}

function ConversationDetail({ api }) {
  const { conversationId } = useParams();
  const resource = useResource(api.read, conversationPath(conversationId), { background: true });
  const catalogue = useResource(readCatalogue, '/api/catalogue');
  const transcript = useTranscriptScroll(conversationId, resource.data?.messages);
  const [inboxRevision, setInboxRevision] = useState(0);

  function refreshConversation() {
    resource.reload();
    setInboxRevision((value) => value + 1);
  }

  function refreshAfterReply(messageId) {
    transcript.revealSentMessage(messageId);
    refreshConversation();
  }
  const links = (
    <>
      <Link className="m02-button m02-button--quiet" to="/admin/conversations">
        Về danh sách hội thoại
      </Link>
      {resource.data && (
        <Link className="m02-button" to={conversationRoute(conversationId) + '/schedule'}>
          Kiểm tra lịch
        </Link>
      )}
    </>
  );
  return (
    <Page title={resource.data?.customer.name ?? 'Chi tiết hội thoại'} tools={links} className="m02-conversation-page">
      <ReadState resource={resource} label="hội thoại">
        {(conversation) => (
          <div className="m02-consultation">
            <ConversationInbox api={api} className="m02-inbox-side" refreshKey={inboxRevision} />
            <Panel title="Tin nhắn" className="m02-thread">
              {catalogue.status === 'error' && <ReadState resource={catalogue} label="danh mục dịch vụ" />}
              {conversation.messages.length ? (
                <ol
                  className="m02-list m02-stack"
                  ref={transcript.history}
                  onScroll={transcript.onScroll}
                  aria-label="Lịch sử tin nhắn"
                  tabIndex={0}
                >
                  {conversation.messages.map((message) => (
                    <Message
                      key={message.id}
                      message={message}
                      activeProposal={conversation.activeProposal}
                      catalogue={catalogue.data}
                    />
                  ))}
                </ol>
              ) : (
                <p className="m02-muted">Hội thoại chưa có tin nhắn.</p>
              )}
              <ReplyForm key={conversation.id} send={api.reply} id={conversation.id} onReply={refreshAfterReply} />
            </Panel>
            <Panel title="Hẹn lịch và booking" className="m02-consultation-meta">
              <p>
                <Status values={conversationStates} value={conversation.status} />
              </p>
              {conversation.activeProposal && (
                <ScheduleSummary
                  schedule={conversation.activeProposal.schedule}
                  labels={conversation.activeProposal.resourceLabels}
                />
              )}
              <div className="m02-actions">
                {conversation.bookingId && (
                  <Link className="m02-button" to={bookingRoute(conversation.bookingId)}>
                    Xem booking
                  </Link>
                )}
                <button
                  className="m02-button m02-button--quiet"
                  type="button"
                  onClick={refreshConversation}
                  disabled={resource.status === 'loading'}
                >
                  Làm mới hội thoại
                </button>
              </div>
            </Panel>
          </div>
        )}
      </ReadState>
    </Page>
  );
}

export function createConversationRoutes(request) {
  const api = createConversationApi(request);
  return [
    { path: '/admin/conversations', element: <ConversationList api={api} /> },
    { path: '/admin/conversations/:conversationId', element: <ConversationDetail api={api} /> },
  ];
}
