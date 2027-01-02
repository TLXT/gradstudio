import { useEffect, useRef, useState } from 'react';
import { EmptyState, FieldError } from '../../components/DataState.jsx';
import { chatApi } from './api.js';
import { canRespond, proposalLabels } from './proposals.js';
import ResourceState from './ResourceState.jsx';
import ProposalSummary from './ProposalSummary.jsx';

export default function ProposalDecision({ conversationId, resource, catalogue, headingLevel = 2 }) {
  const Heading = headingLevel === 4 ? 'h4' : 'h2',
    ProposalHeading = headingLevel === 4 ? 'h5' : 'h3';
  const [pending, setPending] = useState(null),
    [error, setError] = useState(null),
    [receipt, setReceipt] = useState('');
  const lock = useRef(false),
    controller = useRef(null),
    waiting = useRef(null),
    latest = useRef(resource),
    feedback = useRef(null);
  latest.current = resource;
  const focusFeedback = () => requestAnimationFrame(() => feedback.current?.focus());
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (!waiting.current) return;
    if (resource.status === 'error' || (resource.status === 'ready' && resource.data !== waiting.current.snapshot)) {
      waiting.current = null;
      lock.current = false;
      setPending(null);
      focusFeedback();
    }
  }, [resource.status, resource.data]);
  async function decide(decision) {
    const current = latest.current;
    if (lock.current || current.status !== 'ready' || !canRespond(current.data)) return;
    const proposalId = current.data.activeProposal.id;
    lock.current = true;
    setPending(decision);
    setError(null);
    setReceipt('');
    controller.current = new AbortController();
    let refresh = false;
    try {
      await chatApi.decide(conversationId, proposalId, decision, controller.current.signal);
      if (controller.current.signal.aborted) return;
      setReceipt(`Phản hồi cho đề xuất ${proposalId} đã được ghi nhận.`);
      refresh = true;
    } catch (failure) {
      if (controller.current.signal.aborted || failure.name === 'AbortError') return;
      setError(failure);
      refresh = failure.status === 409 || failure.status === 404;
    } finally {
      if (!controller.current.signal.aborted) {
        if (refresh) {
          waiting.current = { snapshot: latest.current.data };
          latest.current.reload(true);
        } else {
          lock.current = false;
          setPending(null);
          focusFeedback();
        }
      }
    }
  }
  const notice = (error || (receipt && !pending)) && (
    <div
      ref={feedback}
      className={`state customer-chat-decision-feedback${error ? ' state--error' : ''}`}
      role={error ? 'alert' : 'status'}
      tabIndex={-1}
    >
      <p>{error ? error.message : receipt}</p>
      {error?.status === 409 && (
        <p>
          Đề xuất đã thay đổi hoặc có phản hồi khác. Đang tải trạng thái mới; chưa ghi nhận lựa chọn này thành công.
        </p>
      )}
      {error?.status === 404 && <p>Không còn tìm thấy hội thoại hoặc đề xuất. Đang tải lại trạng thái.</p>}
    </div>
  );
  const refreshing = resource.status === 'loading';
  return (
    <section className="customer-chat-proposal" aria-labelledby="proposal-section-title">
      <Heading id="proposal-section-title" tabIndex={-1}>
        Đề xuất lịch hiện tại
      </Heading>
      {(resource.status === 'error' || !resource.data?.activeProposal) && notice}
      <ResourceState resource={resource} keepContentWhileLoading>
        {(conversation) => {
          const proposal = conversation.activeProposal;
          if (!proposal) return <EmptyState>Studio chưa gửi đề xuất lịch.</EmptyState>;
          return (
            <article className="paper customer-chat-proposal-card" aria-labelledby="active-proposal-title">
              <header className="customer-chat-proposal-heading">
                <ProposalHeading id="active-proposal-title">Đề xuất {proposal.id}</ProposalHeading>
                <span className="customer-chat-proposal-status" data-status={proposal.status}>
                  {proposalLabels[proposal.status]}
                </span>
              </header>
              <ProposalSummary
                conversation={conversation}
                catalogue={catalogue}
                headingLevel={headingLevel === 4 ? 6 : 4}
              />
              <footer className="customer-chat-proposal-footer">
                <div className="customer-chat-confirmation-note">
                  <strong>Điều kiện giữ lịch</strong>
                  <p>
                    Studio tạo booking sau khi bạn đồng ý và giữ lịch khi đã nhận cọc, kiểm tra lại nhân sự và phòng.
                  </p>
                </div>
                {canRespond(conversation) && (
                  <fieldset
                    className="customer-chat-proposal-response"
                    disabled={!!pending || refreshing}
                    aria-busy={!!pending || refreshing}
                    aria-describedby={error?.fieldErrors?.decision ? 'proposal-decision-error' : undefined}
                  >
                    <legend>Phản hồi của bạn</legend>
                    <div className="customer-chat-proposal-actions">
                      <button type="button" className="button" onClick={() => decide('accept')}>
                        Đồng ý
                      </button>
                      <button
                        type="button"
                        className="button button--secondary customer-chat-decline"
                        onClick={() => decide('decline')}
                      >
                        Từ chối
                      </button>
                    </div>
                    <FieldError id="proposal-decision-error">{error?.fieldErrors?.decision}</FieldError>
                  </fieldset>
                )}
                {(pending || refreshing) && (
                  <p className="customer-chat-reply-feedback" role="status">
                    {pending ? 'Đang xử lý phản hồi…' : 'Đang cập nhật đề xuất…'}
                  </p>
                )}
                {notice}
                {conversation.bookingId && proposal.status === 'pending' && (
                  <p>Hội thoại đã có booking. Bạn có thể xem lịch chụp trong hội thoại.</p>
                )}
              </footer>
            </article>
          );
        }}
      </ResourceState>
    </section>
  );
}
