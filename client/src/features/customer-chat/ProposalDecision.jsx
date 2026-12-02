import { useEffect, useRef, useState } from 'react';
import { EmptyState, FieldError } from '../../components/DataState.jsx';
import { chatApi } from './api.js';
import { canRespond, proposalLabels } from './proposals.js';
import ResourceState from './ResourceState.jsx';
import ProposalSummary from './ProposalSummary.jsx';

export default function ProposalDecision({ conversationId, resource, catalogue }) {
  const [pending, setPending] = useState(null), [error, setError] = useState(null), [receipt, setReceipt] = useState('');
  const lock = useRef(false), controller = useRef(null), waiting = useRef(null), latest = useRef(resource), feedback = useRef(null);
  latest.current = resource;
  const focusFeedback = () => requestAnimationFrame(() => feedback.current?.focus());
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (!waiting.current) return;
    if (resource.status === 'error' || (resource.status === 'ready' && resource.data !== waiting.current.snapshot)) {
      waiting.current = null; lock.current = false; setPending(null); focusFeedback();
    }
  }, [resource.status, resource.data]);
  async function decide(decision) {
    const current = latest.current;
    if (lock.current || current.status !== 'ready' || !canRespond(current.data)) return;
    const proposalId = current.data.activeProposal.id;
    lock.current = true; setPending(decision); setError(null); setReceipt(''); controller.current = new AbortController();
    let refresh = false;
    try {
      await chatApi.decide(conversationId, proposalId, decision, controller.current.signal);
      if (controller.current.signal.aborted) return;
      setReceipt(`Phản hồi cho đề xuất ${proposalId} đã được ghi nhận.`);
      refresh = true;
    } catch (failure) {
      if (controller.current.signal.aborted || failure.name === 'AbortError') return;
      setError(failure); refresh = failure.status === 409 || failure.status === 404;
    } finally {
      if (!controller.current.signal.aborted) {
        if (refresh) { waiting.current = { snapshot: latest.current.data }; latest.current.reload(true); }
        else { lock.current = false; setPending(null); focusFeedback(); }
      }
    }
  }
  return <section className="customer-chat-proposal" aria-labelledby="proposal-section-title">
    <h2 id="proposal-section-title">Đề xuất lịch hiện tại</h2>
    {(error || receipt) && <div ref={feedback} className={`state${error ? ' state--error' : ''}`} role={error ? 'alert' : 'status'} tabIndex={-1}>
      <p>{error ? error.message : receipt}</p>
      {error?.status === 409 && <p>Đề xuất đã thay đổi hoặc có phản hồi khác. Đang tải trạng thái mới; chưa ghi nhận lựa chọn này thành công.</p>}
      {error?.status === 404 && <p>Không còn tìm thấy hội thoại hoặc đề xuất. Đang tải lại trạng thái.</p>}
    </div>}
    <ResourceState resource={resource}>{conversation => {
      const proposal = conversation.activeProposal;
      if (!proposal) return <EmptyState>Studio chưa gửi đề xuất lịch.</EmptyState>;
      return <article className="paper" aria-labelledby="active-proposal-title"><h3 id="active-proposal-title">Đề xuất {proposal.id}</h3>
        <p className="customer-chat-proposal-status">{proposalLabels[proposal.status]}</p>
        <ProposalSummary conversation={conversation} catalogue={catalogue} />
        <p>Đồng ý đề xuất chưa giữ lịch và không tự tạo booking. Lịch chỉ được giữ sau khi cọc thành công và tài nguyên được kiểm tra lại.</p>
        {canRespond(conversation) ? <fieldset disabled={!!pending} aria-busy={!!pending} aria-describedby={error?.fieldErrors?.decision ? 'proposal-decision-error' : undefined}>
          <legend>Phản hồi của bạn</legend><div className="customer-chat-proposal-actions">
            <button type="button" className="button" onClick={() => decide('accept')}>Đồng ý</button>
            <button type="button" className="button button--secondary" onClick={() => decide('decline')}>Từ chối</button>
          </div><FieldError id="proposal-decision-error">{error?.fieldErrors?.decision}</FieldError>
          {pending && <p role="status">Đang xử lý phản hồi và cập nhật trạng thái…</p>}
        </fieldset> : <p>{proposal.status === 'pending' ? 'Hội thoại đã có booking; không phản hồi thêm đề xuất này.' : 'Đề xuất này đã có phản hồi; không gửi lại như đang chờ.'}</p>}
      </article>;
    }}</ResourceState>
  </section>;
}
