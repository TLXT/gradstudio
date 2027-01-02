import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { conversationRoute } from '../admin-conversations/api.js';
import { ScheduleForm } from '../admin-scheduling/schedule-form.jsx';
import { bookingStates, formatDateTime, formatMoney, isFullyPaid } from '../m02/format.js';
import { matchesSearch, useListFilters } from '../m02/list-filter.js';
import { useAction, useResource } from '../m02/state.js';
import { Field, FormNotice, Page, Panel, ReadState, ScheduleSummary, Status } from '../m02/ui.jsx';
import { bookingPath, bookingRoute, createBookingApi } from './api.js';

const paid = (value) => (value === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán');
const pageSizes = [10, 20, 50];

function BookingPagination({ page, pageCount, pageSize, first, last, total, onPageChange, onPageSizeChange }) {
  return (
    <nav className="m02-booking-pagination" aria-label="Phân trang booking">
      <Field
        as="select"
        label="Booking mỗi trang"
        name="bookingPageSize"
        value={pageSize}
        onChange={(event) => onPageSizeChange(Number(event.target.value))}
      >
        {pageSizes.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </Field>
      <p className="m02-muted" role="status">
        {first}–{last} / {total} booking
      </p>
      <div className="m02-booking-page-controls">
        <button
          className="m02-button m02-button--quiet"
          type="button"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
        >
          Trước
        </button>
        <span className="m02-booking-page-current" aria-current="page">
          Trang {page}/{pageCount}
        </span>
        <button
          className="m02-button m02-button--quiet"
          type="button"
          disabled={page === pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Sau
        </button>
      </div>
    </nav>
  );
}

function BookingList({ api }) {
  const { status, params, setFilter } = useListFilters(bookingStates);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizes[0]);
  const payment = params.get('payment') === 'paid' ? 'paid' : '';
  const url = '/api/bookings' + (status ? `?status=${encodeURIComponent(status)}` : '');
  const resource = useResource(api.read, url);

  function changeFilter(event) {
    setPage(1);
    setFilter(event.target.name, event.target.value);
  }

  return (
    <Page title="Lịch và booking">
      <Panel title="Danh sách booking">
        <div className="m02-filterbar">
          <Field
            label="Tìm booking, khách hoặc gói"
            name="query"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
          />
          <Field as="select" label="Lọc booking" name="status" value={status} onChange={changeFilter}>
            <option value="">Tất cả trạng thái</option>
            {Object.entries(bookingStates).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Field>
          <Field as="select" label="Lọc thanh toán" name="payment" value={payment} onChange={changeFilter}>
            <option value="">Tất cả thanh toán</option>
            <option value="paid">Đã thanh toán đủ</option>
          </Field>
        </div>
        <ReadState resource={resource} label="booking">
          {(items) => {
            const matches = items.filter(
              (item) =>
                (!payment || isFullyPaid(item.payment)) &&
                matchesSearch(query, item.id, item.customer.name, item.package.name),
            );
            if (!matches.length) {
              return (
                <p className="m02-muted">
                  {items.length ? 'Không tìm thấy booking phù hợp.' : 'Chưa có booking trong danh sách này.'}
                </p>
              );
            }

            const pageCount = Math.ceil(matches.length / pageSize);
            const currentPage = Math.min(page, pageCount);
            const start = (currentPage - 1) * pageSize;
            const end = Math.min(start + pageSize, matches.length);

            return (
              <>
                <ul className="m02-list">
                  {matches.slice(start, end).map((booking) => (
                    <li key={booking.id}>
                      <Link className="m02-list-link" to={bookingRoute(booking.id)}>
                        <strong>
                          {booking.id} · {booking.customer.name}
                        </strong>
                        <Status values={bookingStates} value={booking.status} />
                        <span className="m02-muted">{booking.package.name}</span>
                        <span className="m02-muted">
                          {formatDateTime(booking.schedule.shoot.startsAt)} · {booking.resourceLabels.room}
                        </span>
                        <span className="m02-muted">
                          Cọc: {paid(booking.payment.depositStatus)} · Phần còn lại:{' '}
                          {paid(booking.payment.balanceStatus)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <BookingPagination
                  page={currentPage}
                  pageCount={pageCount}
                  pageSize={pageSize}
                  first={start + 1}
                  last={end}
                  total={matches.length}
                  onPageChange={setPage}
                  onPageSizeChange={(size) => {
                    setPageSize(size);
                    setPage(1);
                  }}
                />
              </>
            );
          }}
        </ReadState>
      </Panel>
    </Page>
  );
}

function BookingOverview({ booking }) {
  const { payment } = booking;
  return (
    <Panel title="Lịch và thanh toán">
      <p>
        <Status values={bookingStates} value={booking.status} />
      </p>
      <p>
        <strong>{booking.customer.name}</strong> · {booking.package.name}
      </p>
      <ScheduleSummary schedule={booking.schedule} labels={booking.resourceLabels} />
      <dl className="m02-summary">
        <div>
          <dt>Tổng giá</dt>
          <dd>{formatMoney(payment.totalAmount)}</dd>
        </div>
        <div>
          <dt>Cọc 30%</dt>
          <dd>
            {formatMoney(payment.depositAmount)} · {paid(payment.depositStatus)}
          </dd>
        </div>
        <div>
          <dt>Phần còn lại</dt>
          <dd>
            {formatMoney(payment.balanceAmount)} · {paid(payment.balanceStatus)}
          </dd>
        </div>
      </dl>
    </Panel>
  );
}

function CancelBooking({ api, booking, reload }) {
  const [confirming, setConfirming] = useState(false);
  const action = useAction();
  async function confirm() {
    if (await action.run(() => api.cancel(booking.id), 'Đã hủy booking.')) {
      setConfirming(false);
      reload();
    }
  }
  return (
    <Panel title="Hủy booking">
      <FormNotice action={action} />
      {confirming ? (
        <>
          <p>Xác nhận hủy {booking.id} và giải phóng phần lịch đã giữ.</p>
          <div className="m02-actions">
            <button className="m02-button m02-button--danger" type="button" disabled={action.pending} onClick={confirm}>
              Xác nhận hủy
            </button>
            <button
              className="m02-button m02-button--quiet"
              type="button"
              disabled={action.pending}
              onClick={() => {
                setConfirming(false);
                action.clear();
              }}
            >
              Giữ booking
            </button>
          </div>
        </>
      ) : (
        <div>
          <button className="m02-button m02-button--danger" type="button" onClick={() => setConfirming(true)}>
            Hủy booking
          </button>
        </div>
      )}
    </Panel>
  );
}

function validLink(url) {
  if (!url || url.length > 2048 || /[\\\s]/.test(url)) return false;
  if (url.startsWith('/')) return !url.startsWith('//');
  try {
    const target = new URL(url);
    return target.protocol === 'https:' && !target.username && !target.password;
  } catch {
    return false;
  }
}

function FinalLinkForm({ api, booking, reload }) {
  const [link, setLink] = useState(booking.finalFileUrl ?? '');
  const action = useAction();
  const canSave = booking.status === 'booked' && isFullyPaid(booking.payment);

  function submit(event) {
    event.preventDefault();
    if (!canSave) return;
    const value = link.trim();
    if (!validLink(value)) {
      action.invalidate({ finalFileUrl: 'Nhập đường dẫn cục bộ hoặc địa chỉ HTTPS hợp lệ.' });
      return;
    }
    action.run(async () => {
      await api.saveLink(booking.id, value);
      reload();
    }, 'Đã lưu link ảnh.');
  }

  return (
    <Panel title="Giao ảnh">
      {booking.finalFileUrl && (
        <p>
          <a className="m02-external-link" href={booking.finalFileUrl} target="_blank" rel="noreferrer">
            Mở ảnh đã lưu
          </a>
        </p>
      )}
      {canSave ? (
        <form className="m02-form" noValidate onSubmit={submit}>
          <FormNotice action={action} />
          <Field
            label="Link ảnh cuối"
            name="finalFileUrl"
            type="text"
            required
            value={link}
            disabled={action.pending}
            hint="Đường dẫn cục bộ hoặc địa chỉ HTTPS."
            error={action.error}
            onChange={(event) => {
              setLink(event.target.value);
              action.clear();
            }}
          />
          <div>
            <button className="m02-button" type="submit" disabled={action.pending}>
              Lưu link ảnh
            </button>
          </div>
        </form>
      ) : (
        <p className="m02-muted">
          {booking.status === 'completed'
            ? 'Khách đã nhận ảnh.'
            : 'Có thể lưu link khi booking đã đặt và hoàn tất thanh toán.'}
        </p>
      )}
    </Panel>
  );
}

function BookingDetail({ api }) {
  const { bookingId } = useParams();
  const resource = useResource(api.read, bookingPath(bookingId), { background: true });
  return (
    <Page
      title={resource.data?.id ?? 'Chi tiết booking'}
      tools={
        <>
          <Link className="m02-button m02-button--quiet" to="/admin/bookings">
            Danh sách booking
          </Link>
          {resource.data?.conversationId && (
            <Link className="m02-button m02-button--quiet" to={conversationRoute(resource.data.conversationId)}>
              Về hội thoại
            </Link>
          )}
        </>
      }
    >
      <ReadState resource={resource} label="booking">
        {(booking) => {
          const editable = ['pending_deposit', 'booked'].includes(booking.status);
          return (
            <div className="m02-grid" key={booking.id}>
              <div className="m02-stack">
                <BookingOverview booking={booking} />
                {editable && <CancelBooking api={api} booking={booking} reload={resource.reload} />}
                <FinalLinkForm api={api} booking={booking} reload={resource.reload} />
              </div>
              {editable && (
                <Panel title="Đổi lịch chụp">
                  <ScheduleForm
                    api={api}
                    initialSchedule={booking.schedule}
                    submitLabel="Lưu lịch mới"
                    onSave={async (schedule) => {
                      await api.reschedule(booking.id, schedule);
                      resource.reload();
                    }}
                    afterSaveMessage="Đã cập nhật lịch chụp."
                  />
                </Panel>
              )}
            </div>
          );
        }}
      </ReadState>
    </Page>
  );
}

export function createBookingRoutes(request) {
  const api = createBookingApi(request);
  return [
    { path: '/admin/bookings', element: <BookingList api={api} /> },
    { path: '/admin/bookings/:bookingId', element: <BookingDetail api={api} /> },
  ];
}
