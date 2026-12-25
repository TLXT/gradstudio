import { Fragment, useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';
import { EmptyState } from '../../components/DataState.jsx';
import { getCatalogue } from '../catalogue/api.js';
import { stylePhotos } from '../catalogue/model.js';
import { customerGalleryPath, galleryApiPath } from '../customer-gallery/api.js';
import ResourceState from '../customer-chat/ResourceState.jsx';
import { chatPath } from '../customer-chat/paths.js';
import { useResource } from '../customer-chat/useResource.js';
import { useResource as useGallery } from './g7-state.js';
import { Notebook, useBook } from './Notebook.jsx';
import { PaymentStart } from '../payments/payment-start.jsx';
import { PhotoStudio } from '../studio-photos/PhotoStudio.jsx';
import { DateFilm, dateKey } from './DateFilm.jsx';
import { bookingRoute, bookingStatusLabel, formatDay, formatMoney, formatTime, remindersRoute } from './g7-data.js';
import { ReadState, Skeleton } from './g7-ui.jsx';
import '../../../../css/my-appointments.css';
import '../studio-photos/photo-studio.css';
import './journal.css';

const dateParts = { timeZone: 'Asia/Ho_Chi_Minh' };
const dateLong = new Intl.DateTimeFormat('vi-VN', { ...dateParts, dateStyle: 'long' });
const weekday = new Intl.DateTimeFormat('vi-VN', { ...dateParts, weekday: 'long' });
const monthYear = new Intl.DateTimeFormat('vi-VN', { ...dateParts, month: 'long', year: 'numeric' });
const dayOfMonth = new Intl.DateTimeFormat('vi-VN', { ...dateParts, day: 'numeric' });
const month = new Intl.DateTimeFormat('vi-VN', { ...dateParts, month: 'long' });
const filters = [
  ['all', 'Tất cả'],
  ['pending_deposit', 'Chờ cọc'],
  ['booked', 'Đã đặt lịch'],
  ['completed', 'Hoàn thành'],
  ['cancelled', 'Đã hủy'],
];

const shootDate = (booking) => booking.schedule.shoot.startsAt;
const dateOf = (booking) => dateKey(shootDate(booking));
const arrival = (booking) =>
  new Date(Date.parse((booking.schedule.makeup ?? booking.schedule.shoot).startsAt) - 600_000);
const firstName = (name) => name.trim().split(/\s+/).at(-1);

function recentBookings(bookings) {
  const updated = (booking) => Date.parse(booking.updatedAt) || 0;
  return bookings.toSorted(
    (first, second) =>
      Number(first.status === 'cancelled') - Number(second.status === 'cancelled') ||
      updated(second) - updated(first) ||
      Date.parse(shootDate(first)) - Date.parse(shootDate(second)),
  );
}

function Arrow() {
  return (
    <svg className="appointments-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12h16m-6-6 6 6-6 6" />
    </svg>
  );
}

function Time({ value }) {
  return <time dateTime={new Date(value).toISOString()}>{formatTime(value)}</time>;
}

function TimeRange({ slot }) {
  return (
    <>
      <Time value={slot.startsAt} />–<Time value={slot.endsAt} />
    </>
  );
}

function crew(booking) {
  const { schedule, resourceLabels } = booking;
  return [
    { label: 'Makeup', name: resourceLabels.makeupStaff, slot: schedule.makeup },
    { label: 'Chụp ảnh', name: resourceLabels.photographer, slot: schedule.shoot, room: resourceLabels.room },
  ].filter((item) => item.slot);
}

function Stamp({ booking }) {
  return (
    <span className="appointments-stamp" data-status={booking.status}>
      <span>{bookingStatusLabel(booking.status)}</span>
    </span>
  );
}

const needsDeposit = (booking) => booking.status === 'pending_deposit' && booking.payment.depositStatus === 'pending';

function Deposit({ booking, request, retry }) {
  const amount = booking.payment.depositAmount;
  return (
    <>
      <PaymentStart
        request={request}
        bookingId={booking.id}
        kind="deposit"
        amount={amount}
        onRecheck={retry}
        label={'Đặt cọc ' + formatMoney(amount)}
      />
      <small>VNPay thử nghiệm · Không thu tiền thật</small>
    </>
  );
}

function JournalHero({ booking, onDay, choose, name, today, gallery, request, retry }) {
  const date = booking && new Date(shootDate(booking));
  const days = date && (Date.parse(dateOf(booking)) - Date.parse(today)) / 86400000;
  const booked = booking?.status === 'booked';
  const completed = booking?.status === 'completed';
  const countdown = booked && days > 0;
  let greeting = 'Chào ' + name + ', cùng xem lại lịch chụp của mình nhé.';
  if (booking && needsDeposit(booking)) greeting = name + ' còn một bước để xác nhận lịch chụp.';
  else if (completed) greeting = 'Cùng nhìn lại ngày tốt nghiệp của ' + name + '.';
  else if (booking?.status === 'cancelled') greeting = 'Lịch chụp này của ' + name + ' đã hủy.';
  else if (gallery?.photos.length) greeting = 'Những khung hình của ' + name + ' đã sẵn sàng.';
  else if (countdown) greeting = 'Hẹn gặp ' + name + ' sau ' + days + ' ngày nữa.';
  else if (booked && days === 0) greeting = 'Hẹn gặp ' + name + ' hôm nay!';
  const album = completed || gallery?.photos.length > 0 || gallery?.canReceive;

  return (
    <section className="appointments-hero" aria-labelledby="ap-title">
      <div className="appointments-hero-copy">
        <p className="appointments-kicker">Nhật ký chụp ảnh{date && ' / ' + monthYear.format(date)}</p>
        <h1 id="ap-title">
          Lịch chụp{' '}
          <span className="appointments-title-script">
            của tôi
            <svg
              className="appointments-title-flourish"
              viewBox="0 0 320 24"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M4 17C88 3 194 4 310 11M47 22C140 13 233 14 316 18" />
            </svg>
          </span>
        </h1>
        <p className="appointments-hero-greeting">{greeting}</p>
        {date && (
          <aside className="appointments-hero-note" aria-label={'Ghi nhớ cuộc hẹn ' + booking.id}>
            <span className="appointments-note-day" aria-hidden="true">
              {dayOfMonth.format(date)}
              <span>{month.format(date)}</span>
            </span>
            <div>
              <div className="ap-note-status">
                {onDay.length > 1 ? (
                  <label>
                    Phiếu hẹn
                    <select value={booking.id} onChange={(event) => choose(dateOf(booking), event.target.value)}>
                      {onDay.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.id} · {formatTime(shootDate(item))}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <strong>{booking.id}</strong>
                )}
                <Stamp booking={booking} />
              </div>
              <p className="appointments-note-date">
                <time dateTime={dateOf(booking)}>
                  {weekday.format(date)}, {dateLong.format(date)}
                </time>
              </p>
              <p>{booking.package.name}</p>
              {booking.status !== 'cancelled' && (
                <p>
                  Có mặt{' '}
                  <strong>
                    <Time value={arrival(booking)} />
                  </strong>{' '}
                  · Chụp{' '}
                  <strong>
                    <TimeRange slot={booking.schedule.shoot} />
                  </strong>
                </p>
              )}
              {countdown && <p className="ap-countdown">Còn {days} ngày nữa đến buổi chụp</p>}
            </div>
            {booking.status !== 'cancelled' && (
              <div className="ap-primary" key={booking.id}>
                {needsDeposit(booking) ? (
                  <Deposit {...{ booking, request, retry }} />
                ) : album ? (
                  <Link
                    className="appointments-button appointments-button-primary"
                    to={customerGalleryPath(booking.id)}
                    viewTransition
                  >
                    {!completed && gallery?.canSelect ? 'Chọn ảnh' : 'Xem album'} <Arrow />
                  </Link>
                ) : (
                  <a className="appointments-button appointments-button-primary" href="#ap-journal-title">
                    Xem lịch trình <Arrow />
                  </a>
                )}
              </div>
            )}
          </aside>
        )}
        <div className="ap-quick">
          <a className="appointments-text-link" href="#ap-schedule">
            Xem lịch hẹn <Arrow />
          </a>
          {booking && booking.status !== 'cancelled' && (
            <a className="appointments-text-link" href="#ap-preparation">
              Sổ chuẩn bị
            </a>
          )}
          <a className="appointments-text-link" href="#ap-inspiration">
            Bảng ghim ảnh
          </a>
          <Link className="appointments-text-link ap-mobile-chat" to={chatPath}>
            Chat với studio
          </Link>
        </div>
      </div>
    </section>
  );
}

export function AppointmentTicket({ booking, request, retry, detail = false, gallery }) {
  const date = new Date(shootDate(booking));
  const { payment } = booking;
  const paid = payment.balanceStatus === 'paid' ? 100 : payment.depositStatus === 'paid' ? 30 : 0;
  const active = booking.status !== 'cancelled';
  const Title = detail ? 'h2' : 'h3';
  const [printing, setPrinting] = useState(false);

  function print() {
    flushSync(() => setPrinting(true));
    try {
      window.print();
    } finally {
      setPrinting(false);
    }
  }
  return (
    <article
      className="appointments-ticket"
      aria-label={`Cuộc hẹn ${booking.id}`}
      data-status={booking.status}
      data-vt
      style={{ '--vt': `ticket-${booking.id}` }}
    >
      <div className="appointments-ticket-date">
        <time dateTime={dateOf(booking)}>
          <span className="appointments-date-number">{dayOfMonth.format(date)}</span>
          <span>{monthYear.format(date)}</span>
        </time>
        <p>{weekday.format(date)}</p>
        <span className="appointments-ticket-bars" aria-hidden="true" />
        <p className="appointments-ticket-code">{booking.id}</p>
      </div>
      <div className="appointments-ticket-info">
        <p className="appointments-kicker">Cuộc hẹn của {firstName(booking.customer.name)}</p>
        <Title>{booking.package.name}</Title>
        <Stamp booking={booking} />
        <p className="appointments-agreement">{booking.customer.name}</p>
        <dl className="appointments-ticket-times">
          <div>
            <dt>Có mặt</dt>
            <dd>
              <strong>
                <Time value={arrival(booking)} />
              </strong>{' '}
              · sớm 10 phút
            </dd>
          </div>
          {crew(booking).map(({ label, name, slot, room }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <TimeRange slot={slot} />
                {name && ` · ${name}`}
                {room && ` · ${room}`}
              </dd>
            </div>
          ))}
        </dl>
        <details className="appointments-details">
          <summary>Chi tiết gói</summary>
          <div>
            <p>
              {booking.package.name} · {formatMoney(payment.totalAmount)}
            </p>
          </div>
        </details>
        <div className="appointments-ticket-actions">
          {!detail && (
            <Link className="appointments-text-link" to={bookingRoute(booking.id)} viewTransition>
              Chi tiết lịch chụp {booking.id} <Arrow />
            </Link>
          )}
          {active && paid > 0 && (
            <Link className="appointments-text-link" to={customerGalleryPath(booking.id)} viewTransition>
              Xem thư viện ảnh <Arrow />
            </Link>
          )}
          {active && (
            <button className="appointments-text-link" type="button" onClick={print}>
              In phiếu hẹn
            </button>
          )}
        </div>
      </div>
      <div className="appointments-ticket-payment">
        <p className="appointments-kicker">Thông tin thanh toán</p>
        <div className="ap-meter">
          <strong>Đã thanh toán {paid}%</strong>
          <progress value={paid} max="100" aria-label="Tiến độ thanh toán" />
          <div>
            <span>Cọc 30%</span>
            <span>100%</span>
          </div>
        </div>
        <dl className="appointments-prices">
          <div>
            <dt>Tổng giá</dt>
            <dd>{formatMoney(payment.totalAmount)}</dd>
          </div>
          <div className={needsDeposit(booking) ? 'appointments-deposit' : undefined}>
            <dt>Cọc 30%</dt>
            <dd>{formatMoney(payment.depositAmount)}</dd>
          </div>
          <div className={gallery?.canPayBalance ? 'appointments-deposit' : undefined}>
            <dt>{paid === 100 ? 'Đã trả 70%' : 'Còn lại'}</dt>
            <dd>{formatMoney(payment.balanceAmount)}</dd>
          </div>
        </dl>
        {active && paid !== 100 && (
          <p className="appointments-balance-note">Thanh toán khoản còn lại sau khi chọn ảnh.</p>
        )}
        {needsDeposit(booking) && <Deposit {...{ booking, request, retry }} />}
        {active && gallery?.canPayBalance && (
          <Link className="appointments-button appointments-button-primary" to={customerGalleryPath(booking.id)}>
            Thanh toán {formatMoney(payment.balanceAmount)} trong thư viện
          </Link>
        )}
      </div>
      {printing &&
        createPortal(
          <section className="appointments-page appointments-page--react appointments-receipt" aria-label="Phiếu hẹn">
            <p>GradStudio · {booking.id}</p>
            <h2>Phiếu hẹn của {booking.customer.name}</h2>
            <p>
              {dateLong.format(date)} · {booking.package.name}
            </p>
            <p>{bookingStatusLabel(booking.status)}</p>
            <dl>
              <div>
                <dt>Có mặt</dt>
                <dd>
                  <Time value={arrival(booking)} />
                </dd>
              </div>
              {crew(booking).map(({ label, name, slot, room }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    <TimeRange slot={slot} />
                    {name && ` · ${name}`}
                    {room && ` · ${room}`}
                  </dd>
                </div>
              ))}
              <div>
                <dt>Tổng giá</dt>
                <dd>{formatMoney(payment.totalAmount)}</dd>
              </div>
              <div>
                <dt>Cọc 30%</dt>
                <dd>{formatMoney(payment.depositAmount)}</dd>
              </div>
              <div>
                <dt>Còn lại</dt>
                <dd>{formatMoney(payment.balanceAmount)}</dd>
              </div>
            </dl>
            <p>Phiếu hẹn từ môi trường thử nghiệm GradStudio.</p>
          </section>,
          document.body,
        )}
    </article>
  );
}

export function DetailJournal({ booking, name }) {
  const { user } = useAuth();
  const book = useBook(user.id, booking.id);
  const catalogue = useResource(getCatalogue);
  return <AppointmentJournal {...{ booking, name, book, catalogue }} detail />;
}

function AppointmentJournal({ booking, name, book, catalogue, detail }) {
  const steps = [
    {
      label: 'Đến và chuẩn bị',
      time: <Time value={arrival(booking)} />,
      note: 'Có mặt sớm 10 phút trước mốc đầu tiên.',
    },
    ...crew(booking).map(({ label, name, slot, room }) => ({
      label: name ? `${label} với ${name}` : label,
      time: <TimeRange slot={slot} />,
      note: room,
    })),
  ];
  return (
    <div className="appointments-notebook-grid">
      <section className="appointments-journal" aria-labelledby="ap-journal-title">
        <p className="appointments-kicker">02 / Nhật ký buổi chụp</p>
        <h2 id="ap-journal-title" tabIndex={-1}>
          Lịch trình buổi chụp
        </h2>
        <p className="appointments-journal-date">
          {dateLong.format(new Date(shootDate(booking)))} · {booking.id}
        </p>
        <ol className="appointments-journal-list">
          {steps.map(({ label, time, note }, index) => (
            <li key={label}>
              <span className="appointments-step" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <p className="appointments-journal-time">{time}</p>
                <h3>{label}</h3>
                {note && <p>{note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <Notebook key={booking.id} {...{ name, booking, book, catalogue, detail }} />
    </div>
  );
}

function InspirationBoard({ resource, book, booking }) {
  const [view, setView] = useState(null);
  const dialog = useRef(null);
  const opener = useRef(null);
  return (
    <section className="appointments-inspiration" id="ap-inspiration" aria-labelledby="ap-inspiration-title">
      <div className="appointments-section-heading">
        <div>
          <p className="appointments-kicker">03 / Vài khung hình gợi ý</p>
          <h2 id="ap-inspiration-title">Giữ lại một chút thanh xuân.</h2>
        </div>
        <p className="appointments-section-note">
          {booking ? 'Ghim ảnh vào sổ ' + booking.id : 'Chọn một lịch để ghim ảnh vào sổ.'}
        </p>
      </div>
      <ResourceState resource={resource}>
        {(data) => {
          const photos = stylePhotos(data);
          if (!photos.length) return <EmptyState>Chưa có ảnh tham khảo phong cách.</EmptyState>;
          return (
            <div className="appointments-photo-board">
              <p className="appointments-board-label">Bảng ghim ảnh</p>
              <div className="appointments-gallery">
                {photos.map((photo, index) => (
                  <figure className="appointments-polaroid" key={photo.id}>
                    {booking && (
                      <button
                        type="button"
                        className="appointments-photo-pin"
                        aria-label={`Ghim ảnh ${photo.title}`}
                        aria-pressed={book.pins.includes(photo.id)}
                        onClick={() => book.toggle('pins', photo.id)}
                      />
                    )}
                    <a
                      href={photo.src}
                      aria-label={`Mở ảnh tham khảo ${photo.title}`}
                      aria-haspopup="dialog"
                      aria-controls="ap-image-dialog"
                      onClick={(event) => {
                        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                        event.preventDefault();
                        opener.current = event.currentTarget;
                        flushSync(() => setView(photo));
                        dialog.current.showModal();
                      }}
                    >
                      <img src={photo.src} alt={photo.alt} width="420" height="350" loading="lazy" />
                      <span className="appointments-photo-affordance" aria-hidden="true">
                        Xem ảnh <Arrow />
                      </span>
                    </a>
                    <figcaption>
                      <span className="appointments-frame-number">0{index + 1} /</span> {photo.title}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          );
        }}
      </ResourceState>
      <dialog
        ref={dialog}
        id="ap-image-dialog"
        className="appointments-dialog appointments-image-dialog"
        aria-labelledby="ap-image-title"
        onClose={() => {
          setView(null);
          opener.current?.focus();
        }}
      >
        <div className="appointments-image-dialog-heading">
          <h2 id="ap-image-title">Ảnh gợi ý phong cách</h2>
          <form method="dialog">
            <button className="appointments-button appointments-button-secondary" type="submit" autoFocus>
              Đóng ảnh
            </button>
          </form>
        </div>
        <p>Ảnh tham khảo phong cách chụp.</p>
        <div className="appointments-photo-developer">
          <div className="appointments-photo-print-window">
            {view && (
              <figure className={view.height > view.width ? 'appointments-photo-print-portrait' : undefined}>
                <img src={view.src} alt={view.alt} />
                <figcaption>{view.title}</figcaption>
              </figure>
            )}
          </div>
        </div>
      </dialog>
    </section>
  );
}

function AppointmentFAQ({ booking }) {
  return (
    <section className="appointments-faq" aria-labelledby="ap-faq-title">
      <div>
        <p className="appointments-kicker">Ghi chú bên lề</p>
        <h2 id="ap-faq-title">Bạn có thể đang băn khoăn…</h2>
      </div>
      <div>
        <details className="appointments-details">
          <summary>Khi nào tôi cần có mặt?</summary>
          <div>
            <p>
              Có mặt 10 phút trước mốc đầu tiên
              {booking && (
                <>
                  {' '}
                  lúc <Time value={arrival(booking)} />
                </>
              )}
              .
            </p>
          </div>
        </details>
        <details className="appointments-details">
          <summary>Tôi cần cọc bao nhiêu?</summary>
          <div>
            <p>
              Cọc 30%
              {booking && (
                <>
                  {' '}
                  cho lịch {booking.id} là {formatMoney(booking.payment.depositAmount)}
                </>
              )}
              .
            </p>
          </div>
        </details>
        <details className="appointments-details">
          <summary>Khoản còn lại thanh toán lúc nào?</summary>
          <div>
            <p>Thanh toán sau buổi chụp{booking && <>. Số tiền là {formatMoney(booking.payment.balanceAmount)}</>}.</p>
          </div>
        </details>
      </div>
    </section>
  );
}

function useToday() {
  const [today, setToday] = useState(() => dateKey(Date.now()));
  useEffect(() => {
    const update = () => setToday(dateKey(Date.now()));
    const timer = setInterval(update, 60000);
    window.addEventListener('focus', update);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', update);
    };
  }, []);
  return today;
}

export function AppointmentNotebookPage({ resource, request }) {
  const { user } = useAuth();
  const catalogue = useResource(getCatalogue);
  const today = useToday();
  const name = firstName(user.name);
  const bookings = recentBookings(resource.data ?? []);
  const [params, setParams] = useSearchParams();
  const day = params.get('day');
  const chosen =
    /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day)) && dateKey(day) === day ? day : null;
  const selectedId = params.get('booking');
  const options = bookings.some((item) => item.status === 'cancelled') ? filters : filters.slice(0, -1);
  const filter = options.find(([value]) => value === params.get('status'))?.[0] ?? 'all';
  const matching = bookings.filter((item) => filter === 'all' || item.status === filter);
  const active = bookings.filter((item) => ['booked', 'pending_deposit'].includes(item.status));
  const next = active
    .filter((item) => dateOf(item) >= today)
    .sort((a, b) => Date.parse(shootDate(a)) - Date.parse(shootDate(b)))[0];
  // Every shoot of the story is in the past on the real clock. Among deposits updated at the same moment the
  // lowest code wins (GS-1024 on a fresh seed), not the earliest hour.
  const waiting = active
    .filter(needsDeposit)
    .toSorted((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0) || a.id.localeCompare(b.id));
  const initial = bookings.find((item) => item.id === selectedId) ?? next ?? waiting[0] ?? bookings[0];
  const date = chosen ?? (initial ? dateOf(initial) : today);
  const onDay = matching.filter((item) => dateOf(item) === date);
  const booking = onDay.find((item) => item.id === (selectedId ?? initial?.id)) ?? onDay[0];
  const current = booking?.status === 'cancelled' ? null : booking;
  const nearest =
    !booking &&
    matching
      .map(dateOf)
      .sort((a, b) => Math.abs(Date.parse(a) - Date.parse(date)) - Math.abs(Date.parse(b) - Date.parse(date)))[0];
  const book = useBook(user.id, current?.id);
  const source =
    current?.payment.depositStatus === 'paid'
      ? current
      : bookings.find((item) => item.status !== 'cancelled' && item.payment.depositStatus === 'paid');
  const photos = useGallery(request, source ? galleryApiPath(source.id) : null);
  const gallery = source && current?.id === source.id ? photos.data : null;
  const retry = resource.retry;

  function choose(day, id, status = filter) {
    const query = new URLSearchParams({ day });
    if (id) query.set('booking', id);
    if (status !== 'all') query.set('status', status);
    setParams(query, { replace: true, preventScrollReset: true });
  }
  return (
    <div className="appointments-page appointments-page--react">
      <div className="appointments-shell ap-layout">
        <JournalHero {...{ booking, onDay, choose, name, today, gallery, request, retry }} />
        <PhotoStudio userId={user.id} sourceId={source?.id} resource={photos} />
        <section className="appointments-schedule" id="ap-schedule" aria-labelledby="ap-schedule-title" tabIndex={-1}>
          <div className="appointments-section-heading">
            <div>
              <p className="appointments-kicker">01 / Cuộc hẹn</p>
              <h2 id="ap-schedule-title">Những cuộc hẹn của {name}</h2>
            </div>
            <Link className="appointments-text-link" to={remindersRoute}>
              Nhắc lịch <Arrow />
            </Link>
          </div>
          <ReadState
            resource={resource}
            label="lịch chụp"
            empty="Bạn chưa có lịch chụp."
            skeleton={<Skeleton count={2} />}
          >
            {() => (
              <fieldset className="appointments-collection" data-ap-enhanced="true">
                <legend className="appointments-sr-only">Lọc lịch chụp theo trạng thái và ngày</legend>
                {options.map(([status, label]) => (
                  <Fragment key={status}>
                    <input
                      className="appointments-filter-input"
                      type="radio"
                      name="appointment-filter"
                      id={'ap-filter-' + status}
                      checked={filter === status}
                      onChange={() => choose(date, booking?.id, status)}
                    />
                    <label className="appointments-filter" htmlFor={'ap-filter-' + status}>
                      {label}{' '}
                      <span>
                        {status === 'all' ? bookings.length : bookings.filter((item) => item.status === status).length}
                      </span>
                    </label>
                  </Fragment>
                ))}
                <DateFilm date={date} today={today} bookings={matching} onDate={choose} />
                <div className="appointments-result">
                  {onDay.length > 1 && (
                    <div className="ap-switch" role="group" aria-label="Chọn phiếu hẹn">
                      {onDay.map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          aria-pressed={booking.id === item.id}
                          onClick={() => choose(date, item.id)}
                        >
                          <strong>{item.id}</strong> · <TimeRange slot={item.schedule.shoot} /> ·{' '}
                          {bookingStatusLabel(item.status)}
                        </button>
                      ))}
                    </div>
                  )}
                  {booking ? (
                    <AppointmentTicket key={booking.id} {...{ booking, request, retry, gallery }} />
                  ) : (
                    <>
                      <div className="appointments-empty" role="status">
                        <h3>
                          {name} chưa có lịch chụp {filter !== 'all' && 'khớp bộ lọc '}vào ngày này.
                        </h3>
                        {filter !== 'all' && (
                          <button
                            type="button"
                            className="appointments-text-link"
                            onClick={() => choose(date, null, 'all')}
                          >
                            Bỏ lọc trạng thái
                          </button>
                        )}
                      </div>
                      {nearest && (
                        <aside className="appointments-nearest" aria-label="Gợi ý ngày khác">
                          <strong>Gợi ý · Ngày có lịch gần nhất</strong>
                          <button
                            type="button"
                            className="appointments-button appointments-button-secondary"
                            onClick={() => choose(nearest)}
                          >
                            Xem ngày {formatDay(nearest)}
                          </button>
                        </aside>
                      )}
                    </>
                  )}
                </div>
              </fieldset>
            )}
          </ReadState>
          {current && <AppointmentJournal name={name} booking={current} book={book} catalogue={catalogue} />}
        </section>
        <InspirationBoard resource={catalogue} book={book} booking={current} />
        <AppointmentFAQ booking={current} />
      </div>
    </div>
  );
}
