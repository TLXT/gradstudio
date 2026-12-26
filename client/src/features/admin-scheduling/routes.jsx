import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bookingRoute } from '../admin-bookings/api.js';
import { conversationPath, conversationRoute } from '../admin-conversations/api.js';
import { proposalStates } from '../m02/format.js';
import { useAction, useResource } from '../m02/state.js';
import { Field, FormNotice, Page, Panel, ReadState, ScheduleSummary, Status } from '../m02/ui.jsx';
import { createSchedulingApi } from './api.js';
import { hasFixedPrice, packageProblem } from './packages.js';
import { ScheduleForm } from './schedule-form.jsx';

function reasonForBooking(conversation, dirty, reloading, problem) {
  if (conversation.bookingId) return 'Booking đã được tạo cho hội thoại này.';
  if (reloading) return 'Đang cập nhật trạng thái hội thoại.';
  if (dirty) return 'Lịch trong form đã đổi. Hãy gửi đề xuất mới.';
  if (conversation.packageId && problem) return problem;
  if (!conversation.activeProposal) return 'Cần gửi đề xuất lịch.';
  if (conversation.activeProposal.status === 'declined') return 'Khách đã từ chối. Hãy gửi đề xuất mới.';
  if (conversation.activeProposal.status !== 'accepted') return 'Đang chờ khách phản hồi.';
  if (!conversation.packageId) return 'Cần chốt gói trước khi tạo booking.';
  return '';
}

function ConversationSchedule({ conversation, api, reload, reloading, loadPackages }) {
  const [dirty, setDirty] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState('');
  const action = useAction();
  const [createdBookingId, setCreatedBookingId] = useState(null);
  const bookingId = conversation.bookingId ?? createdBookingId;
  const packages = useResource(loadPackages, !bookingId && loadPackages ? 'packages' : null);
  const problem = packageProblem(conversation.packageId, packages.data);
  const needsPackage = !bookingId && Boolean(problem);
  const proposal = conversation.activeProposal;
  const preferences = conversation.messages.find((message) => message.type === 'booking_request')?.request;
  const reason = reasonForBooking(conversation, dirty, reloading, problem);
  const hasAnyPackage =
    !needsPackage || (packages.status === 'ready' && packages.data.some((item) => item.id === selectedPackage));
  const blocked = bookingId
    ? 'Booking này đã được tạo. Mở booking để đổi lịch nếu cần.'
    : !hasAnyPackage
      ? problem
      : '';

  async function propose(schedule) {
    await api.propose(conversation.id, schedule, needsPackage ? selectedPackage : null);
    setDirty(false);
    reload();
  }

  function create() {
    if (bookingId || reason || !proposal) return;
    action.run(async () => {
      const booking = await api.createBooking(conversation.id, proposal.id);
      setCreatedBookingId(booking.id);
      reload();
    }, 'Đã tạo booking.');
  }

  return (
    <div className="m02-grid m02-schedule-layout">
      <Panel title="Kiểm tra và gửi đề xuất">
        <ScheduleForm
          api={api}
          initialSchedule={proposal?.schedule}
          preferred={preferences}
          checkFirst
          submitLabel="Gửi đề xuất vào chat"
          canSave={!blocked}
          onDraftChange={() => setDirty(true)}
          saveBlockedReason={blocked}
          leadingFields={(form) =>
            needsPackage &&
            (loadPackages ? (
              <ReadState resource={packages} label="gói dịch vụ">
                {(all) => {
                  const items = all.filter(hasFixedPrice);
                  return items.length ? (
                    <Field
                      as="select"
                      label="Gói dịch vụ"
                      name="packageId"
                      value={selectedPackage}
                      required
                      disabled={form.pending}
                      error={form.error}
                      onChange={(event) => {
                        setSelectedPackage(event.target.value);
                        setDirty(true);
                        form.clear();
                      }}
                    >
                      <option value="">Chọn gói</option>
                      {items.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </Field>
                  ) : (
                    <p className="m02-muted">Danh mục chưa có gói có giá cố định.</p>
                  );
                }}
              </ReadState>
            ) : (
              <p className="m02-muted">Danh mục gói chưa có trong phiên này.</p>
            ))
          }
          onSave={propose}
          afterSaveMessage="Đã gửi đề xuất vào hội thoại."
        />
      </Panel>
      <Panel title={bookingId ? 'Booking đã tạo' : 'Booking mới'} className="m02-booking-summary">
        {proposal && (
          <>
            <p>
              <Status values={proposalStates} value={proposal.status} />
            </p>
            <ScheduleSummary schedule={proposal.schedule} labels={proposal.resourceLabels} />
          </>
        )}
        <FormNotice action={action} />
        {bookingId ? (
          <p>
            <strong>{bookingId}</strong>
          </p>
        ) : (
          reason && (
            <p role="status" className="m02-muted">
              {reason}
            </p>
          )
        )}
        <div className="m02-actions">
          {bookingId ? (
            <Link className="m02-button" to={bookingRoute(bookingId)}>
              Xem booking
            </Link>
          ) : (
            <button className="m02-button" type="button" disabled={Boolean(reason) || action.pending} onClick={create}>
              Tạo booking
            </button>
          )}
          <button className="m02-button m02-button--quiet" type="button" onClick={reload} disabled={reloading}>
            Cập nhật phản hồi
          </button>
        </div>
      </Panel>
    </div>
  );
}

function SchedulingPage({ api, loadPackages }) {
  const { conversationId } = useParams();
  const resource = useResource(api.read, conversationPath(conversationId));
  return (
    <Page
      title="Tư vấn lịch chụp"
      tools={
        <Link className="m02-button m02-button--quiet" to={conversationRoute(conversationId)}>
          Về hội thoại
        </Link>
      }
    >
      <ReadState resource={resource} label="hội thoại">
        {(conversation) => (
          <ConversationSchedule
            key={conversation.id}
            conversation={conversation}
            api={api}
            reload={resource.reload}
            reloading={resource.status === 'loading'}
            loadPackages={loadPackages}
          />
        )}
      </ReadState>
    </Page>
  );
}

export function createSchedulingRoutes(request, loadPackages) {
  const api = createSchedulingApi(request);
  return [
    {
      path: '/admin/conversations/:conversationId/schedule',
      element: <SchedulingPage api={api} loadPackages={loadPackages} />,
    },
  ];
}
