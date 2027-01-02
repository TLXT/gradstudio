import { useCallback } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../../components/DataState.jsx';
import { getCatalogue } from '../catalogue/api.js';
import { BrandMark, Icon } from '../catalogue/services/Symbols.jsx';
import { bookingRoute } from '../customer-bookings/g7-data.js';
import { useTranscriptScroll } from '../conversations/useTranscriptScroll.js';
import { chatApi, statusLabels } from './api.js';
import { chatPath, conversationPath } from './paths.js';
import { useResource } from './useResource.js';
import ResourceState from './ResourceState.jsx';
import OpeningForms from './OpeningForms.jsx';
import MessageComposer from './MessageComposer.jsx';
import Transcript from './Transcript.jsx';
import ProposalDecision from './ProposalDecision.jsx';
import './customer-chat.css';

function packageName(catalogue, id) {
  return catalogue?.services.flatMap((service) => service.packages).find((item) => item.id === id)?.name;
}

function StudioHeader({ caption, children }) {
  return (
    <header className="customer-chat-studio">
      <div className="customer-chat-identity">
        <span className="customer-chat-mark">
          <BrandMark />
        </span>
        <div>
          <strong>GradStudio</strong>
          <p>{caption}</p>
        </div>
      </div>
      {children}
    </header>
  );
}

const updatedDate = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' });

function ChatHomeHeader({ selectedPackage }) {
  return (
    <header className="customer-chat-home-header">
      <Link className="text-link customer-chat-home-back" to="/">
        ← Về trang dịch vụ
      </Link>
      <div className="customer-chat-home-intro">
        <span className="customer-chat-mark">
          <BrandMark />
        </span>
        <div>
          <h1>Chat với studio</h1>
          <p>Hỏi về gói chụp hoặc gửi ngày bạn muốn để studio tư vấn.</p>
        </div>
      </div>
      {selectedPackage && (
        <p className="customer-chat-intent">
          Gói đang quan tâm <strong>{selectedPackage}</strong>
        </p>
      )}
    </header>
  );
}

export function ChatHomePage() {
  const catalogue = useResource(getCatalogue);
  const conversations = useResource(chatApi.list);
  const [query] = useSearchParams();
  const { pathname, search, hash, state } = useLocation();
  const navigate = useNavigate();
  const selectedId = state?.fromConversation;
  const bookingSelected = hash ? hash === '#opening-booking_request-title' : state?.openingMode === 'booking_request';
  const mode = bookingSelected ? 'booking_request' : 'text';

  function selectMode(nextMode) {
    if (nextMode === mode) return;
    navigate({ pathname, search }, { replace: true, state: { ...state, openingMode: nextMode } });
  }

  return (
    <div className="page customer-chat customer-chat-home">
      <ChatHomeHeader selectedPackage={packageName(catalogue.data, query.get('packageId'))} />
      <div className="customer-chat-workspace customer-chat-workspace--home">
        <div className="customer-chat-home-actions" role="group" aria-label="Bắt đầu tư vấn">
          <button
            type="button"
            className={`button${mode === 'text' ? '' : ' button--secondary'}`}
            aria-pressed={mode === 'text'}
            aria-controls="opening-text-panel"
            onClick={() => selectMode('text')}
          >
            <Icon name="chat" /> Nhắn cho studio
          </button>
          <button
            type="button"
            className={`button${mode === 'booking_request' ? '' : ' button--secondary'}`}
            aria-pressed={mode === 'booking_request'}
            aria-controls="opening-booking_request-panel"
            onClick={() => selectMode('booking_request')}
          >
            Lên lịch chụp <Icon name="camera" />
          </button>
        </div>
        <div className="customer-chat-home-main">
          <OpeningForms catalogue={catalogue} activeMode={mode} />
        </div>
        <section className="customer-chat-paper customer-chat-inbox" aria-labelledby="conversation-list-title">
          <header className="customer-chat-inbox-header">
            <h2 id="conversation-list-title">Hội thoại của tôi</h2>
            <button
              type="button"
              className="button button--secondary"
              aria-label="Làm mới danh sách"
              disabled={conversations.status === 'loading'}
              onClick={conversations.reload}
            >
              Làm mới
            </button>
          </header>
          <div className="customer-chat-inbox-body">
            <ResourceState resource={conversations}>
              {(items) =>
                items.length ? (
                  <ul className="customer-chat-list">
                    {items.map((item) => (
                      <li key={item.id}>
                        <Link
                          className="customer-chat-entry"
                          to={conversationPath(item.id)}
                          aria-label={`Mở hội thoại ${item.id}`}
                          aria-describedby={selectedId === item.id ? 'chat-recent-label' : undefined}
                          data-selected={selectedId === item.id}
                        >
                          <div className="customer-chat-entry-copy">
                            <strong>
                              {packageName(catalogue.data, item.packageId) ?? (item.packageId || 'Tư vấn chụp ảnh')}
                            </strong>
                            <p className="customer-chat-entry-meta">
                              <span className="customer-chat-status" data-status={item.status}>
                                {statusLabels[item.status]}
                              </span>
                              {item.bookingId && (
                                <span className="customer-chat-entry-booking" title={item.bookingId}>
                                  {item.bookingId}
                                </span>
                              )}
                              {Number.isFinite(Date.parse(item.updatedAt)) && (
                                <time dateTime={item.updatedAt}>{updatedDate.format(Date.parse(item.updatedAt))}</time>
                              )}
                            </p>
                            {selectedId === item.id && <span id="chat-recent-label">Vừa xem</span>}
                          </div>
                          <Icon />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState>Chưa có hội thoại. Bạn có thể mở cuộc trò chuyện hoặc gửi yêu cầu mới.</EmptyState>
                )
              }
            </ResourceState>
          </div>
        </section>
      </div>
    </div>
  );
}

function ConversationView({ id }) {
  const catalogue = useResource(getCatalogue);
  const loadConversation = useCallback((signal) => chatApi.detail(id, signal), [id]);
  const conversation = useResource(loadConversation);
  const data = conversation.data;
  const transcript = useTranscriptScroll(id, data?.messages);
  return (
    <div className="page customer-chat customer-chat-detail">
      <header className="customer-chat-detail-heading">
        <h1>Hội thoại với studio</h1>
        <Link className="text-link" to={chatPath} state={{ fromConversation: id }}>
          Về danh sách hội thoại
        </Link>
      </header>
      <div className="customer-chat-workspace customer-chat-workspace--detail">
        <section className="customer-chat-paper" aria-labelledby="conversation-title">
          <StudioHeader
            caption={conversation.data ? `Cuộc tư vấn của ${conversation.data.customer.name}` : 'Cuộc tư vấn của bạn'}
          >
            <button
              className="button button--secondary"
              type="button"
              disabled={conversation.status === 'loading'}
              onClick={conversation.reload}
            >
              Làm mới hội thoại
            </button>
          </StudioHeader>
          <div className="customer-chat-body">
            <h2 id="conversation-title" className="visually-hidden">
              Nội dung hội thoại
            </h2>
            {conversation.status === 'loading' && <LoadingState>Đang tải hội thoại…</LoadingState>}
            {conversation.status === 'error' && <ErrorState error={conversation.error} onRetry={conversation.reload} />}
            {data && (
              <>
                <p className="customer-chat-context">
                  {data.packageId ? (
                    <>
                      Đang hỏi về: <strong>{packageName(catalogue.data, data.packageId) ?? data.packageId}</strong>
                    </>
                  ) : (
                    'Tư vấn chụp ảnh'
                  )}
                  <span className="customer-chat-status" data-status={data.status}>
                    {statusLabels[data.status]}
                  </span>
                </p>
                {data.activeProposal && (
                  <a className="text-link customer-chat-proposal-jump" href="#proposal-section-title">
                    Xem đề xuất lịch
                  </a>
                )}
                <div
                  className="customer-chat-history"
                  ref={transcript.history}
                  onScroll={transcript.onScroll}
                  role="region"
                  aria-label="Lịch sử tin nhắn"
                  tabIndex={0}
                >
                  <Transcript
                    messages={data.messages}
                    activeProposal={data.activeProposal}
                    catalogue={catalogue.data}
                  />
                </div>
                {data.bookingId && (
                  <Link className="button button--secondary" to={bookingRoute(data.bookingId)}>
                    Xem lịch chụp {data.bookingId}
                  </Link>
                )}
              </>
            )}
          </div>
          {conversation.data && (
            <MessageComposer
              conversationId={id}
              disabled={conversation.status !== 'ready'}
              onPosted={(messageId) => {
                transcript.revealSentMessage(messageId);
                conversation.reload(true);
              }}
            />
          )}
        </section>
        {data && <ProposalDecision conversationId={id} resource={conversation} catalogue={catalogue} />}
      </div>
    </div>
  );
}

export function ConversationPage() {
  const { conversationId } = useParams();
  return <ConversationView key={conversationId} id={conversationId} />;
}
