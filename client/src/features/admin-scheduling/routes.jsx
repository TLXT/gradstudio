import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bookingRoute } from '../admin-bookings/api.js';
import { conversationPath, conversationRoute } from '../admin-conversations/api.js';
import { proposalStates } from '../m02/format.js';
import { useAction, useResource } from '../m02/state.js';
import { Field, FormNotice, Page, Panel, ReadState, ScheduleSummary, Status } from '../m02/ui.jsx';
import { createSchedulingApi } from './api.js';
import { ScheduleForm } from './schedule-form.jsx';

function hasFixedBookingPrice(pkg) {
  return (
    pkg.isStartingPrice === false &&
    pkg.priceUnit === 'booking' &&
    Number.isInteger(pkg.priceVnd) &&
    pkg.priceVnd >= 2 &&
    pkg.priceVnd <= 2147483647 &&
    Number.isInteger(pkg.photoQuota) &&
    pkg.photoQuota > 0
  );
}

function reasonForBooking(conversation, dirty, reloading, packages, currentPackageIsEligible) {
  if (conversation.bookingId) return 'Booking đã được tạo cho hội thoại này.';
  if (reloading) return 'Đang cập nhật trạng thái hội thoại.';
  if (dirty) return 'Lịch hoặc gói trong form đã đổi. Hãy gửi đề xuất mới.';
  if (!conversation.activeProposal) return 'Cần gửi đề xuất lịch.';
  if (conversation.activeProposal.status === 'declined') return 'Khách đã từ chối. Hãy gửi đề xuất mới.';
  if (conversation.activeProposal.status !== 'accepted') return 'Đang chờ khách phản hồi.';
  if (packages.status !== 'ready') return 'Cần tải danh mục để kiểm tra gói của đề xuất.';
  if (!currentPackageIsEligible) return 'Hãy chọn gói có giá cố định và gửi đề xuất mới.';
  return '';
}

function ConversationSchedule({ conversation, api, reload, reloading, loadPackages }) {
  const [dirty, setDirty] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const action = useAction();
  const [createdBookingId, setCreatedBookingId] = useState(null);
  const bookingId = conversation.bookingId ?? createdBookingId;
  const packages = useResource(loadPackages, !bookingId && loadPackages ? 'packages' : null);
  const eligiblePackages = (packages.data ?? []).filter(hasFixedBookingPrice);
  const currentPackageIsEligible = eligiblePackages.some((item) => item.id === conversation.packageId);
  const packageId = selectedPackage ?? (currentPackageIsEligible ? conversation.packageId : '');
  const proposal = conversation.activeProposal;
  const preferences = conversation.messages.find((message) => message.type === 'booking_request')?.request;
  const reason = reasonForBooking(conversation, dirty, reloading, packages, currentPackageIsEligible);
  const canPropose =
    packages.status === 'ready' && eligiblePackages.some((item) => item.id === packageId) && !reloading;
  const blocked = bookingId
    ? 'Booking này đã được tạo. Mở booking để đổi lịch nếu cần.'
    : !canPropose
      ? 'Cần chọn gói có giá cố định trước khi gửi.'
      : '';

  async function propose(schedule) {
    await api.propose(conversation.id, schedule, packageId);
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
            !bookingId &&
            (loadPackages ? (
              <ReadState resource={packages} label="gói dịch vụ">
                {() =>
                  eligiblePackages.length ? (
                    <Field
                      as="select"
                      label="Gói dịch vụ"
                      name="packageId"
                      value={packageId}
                      required
                      disabled={form.pending}
                      error={form.error}
                      hint={
                        conversation.packageId && !currentPackageIsEligible
                          ? 'Gói hiện tại chưa có giá cố định hợp lệ. Chọn gói khác để gửi đề xuất.'
                          : undefined
                      }
                      onChange={(event) => {
                        setSelectedPackage(event.target.value);
                        setDirty(true);
                        form.clear();
                      }}
                    >
                      <option value="">Chọn gói</option>
                      {eligiblePackages.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </Field>
                  ) : (
                    <p className="m02-muted">Danh mục chưa có gói có giá cố định hợp lệ.</p>
                  )
                }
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
  const resource = useResource(api.read, conversationPath(conversationId), { background: true });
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
