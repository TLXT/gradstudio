import { useCallback } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { EmptyState, ErrorState, LoadingState } from '../../components/DataState.jsx';
import { getCatalogue } from '../catalogue/api.js';
import { BrandMark, Icon } from '../catalogue/services/Symbols.jsx';
import { bookingRoute } from '../customer-bookings/g7-data.js';
import { studioFrames } from '../studio-photos/frames.js';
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

function ChatHero({ selectedPackage }) {
  const photo = studioFrames[0];
  return (
    <header className="customer-chat-hero">
      <div className="customer-chat-hero-copy">
        <Link className="text-link customer-chat-back" to="/">
          ← Về trang dịch vụ
        </Link>
        <h1>
          Chat với <em>studio</em>
        </h1>
        <p>Hỏi về gói chụp, gửi ngày bạn muốn hoặc mở lại cuộc tư vấn đang có.</p>
        {selectedPackage && (
          <p className="customer-chat-intent">
            Gói đang quan tâm <strong>{selectedPackage}</strong>
          </p>
        )}
        <div className="customer-chat-hero-actions">
          <a className="button" href="#opening-text-title">
            <Icon name="chat" /> Nhắn cho studio
          </a>
          <a className="button button--secondary" href="#opening-booking_request-title">
            Lên lịch chụp <Icon />
          </a>
        </div>
      </div>
      <figure className="customer-chat-hero-photo">
        <img src={photo.src} alt={photo.alt} width="900" height="1200" />
        <figcaption>{photo.title}</figcaption>
      </figure>
    </header>
  );
}

export function ChatHomePage() {
  const catalogue = useResource(getCatalogue);
  const conversations = useResource(chatApi.list);
  const [query] = useSearchParams();
  return (
    <div className="page customer-chat">
      <ChatHero selectedPackage={packageName(catalogue.data, query.get('packageId'))} />
      <div className="customer-chat-workspace">
        <section className="customer-chat-paper customer-chat-inbox" aria-labelledby="conversation-list-title">
          <StudioHeader caption="Cuộc tư vấn của bạn">
            <button
              type="button"
              className="button button--secondary"
              disabled={conversations.status === 'loading'}
              onClick={conversations.reload}
            >
              Làm mới danh sách
            </button>
          </StudioHeader>
          <div className="customer-chat-body">
            <h2 id="conversation-list-title">Hội thoại của tôi</h2>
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
                        >
                          <div>
                            <strong>
                              {packageName(catalogue.data, item.packageId) ?? (item.packageId || 'Tư vấn chụp ảnh')}
                            </strong>
                            <p>
                              <span className="customer-chat-status" data-status={item.status}>
                                {statusLabels[item.status]}
                              </span>
                              {item.bookingId && ` · ${item.bookingId}`}
                            </p>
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
        <div>
          <ResourceState resource={catalogue}>{() => null}</ResourceState>
          <OpeningForms catalogue={catalogue} />
        </div>
      </div>
    </div>
  );
}

function ConversationView({ id }) {
  const catalogue = useResource(getCatalogue);
  const loadConversation = useCallback((signal) => chatApi.detail(id, signal), [id]);
  const conversation = useResource(loadConversation);
  const data = conversation.data;
  return (
    <div className="page customer-chat customer-chat-detail">
      <p className="eyebrow">GRADSTUDIO / HỘI THOẠI</p>
      <h1>Hội thoại với studio</h1>
      <Link className="text-link" to={chatPath}>
        Về danh sách hội thoại
      </Link>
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
                <Transcript messages={data.messages} activeProposal={data.activeProposal} catalogue={catalogue.data} />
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
              onPosted={() => conversation.reload(true)}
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
