import { useEffect, useRef, useState } from 'react';
import { deliveryFileHref, formatMoney } from '../customer-bookings/g7-data.js';
import { useMutation } from '../customer-bookings/g7-state.js';
import { BookingStatus, MutationError } from '../customer-bookings/g7-ui.jsx';
import { PaymentStart } from '../payments/payment-start.jsx';
import { galleryApiPath, receiveGalleryFiles, saveGallerySelection } from './api.js';
import { BlockingReasons, SelectionForm } from './selection-form.jsx';

function BalancePanel({ gallery, hasDraft, pending, request, onRecheck }) {
  const { payment, blockingReasons, canPayBalance, selectedPhotoIds } = gallery;
  const paid = payment.balanceStatus === 'paid';

  return (
    <section className="g7-card" aria-labelledby="gallery-balance">
      <h2 id="gallery-balance">Khoản còn lại 70%</h2>
      <p>
        <strong className="gallery-amount">{formatMoney(payment.balanceAmount)}</strong>
      </p>
      <p>{paid ? 'Đã thanh toán' : 'Chờ thanh toán'}</p>
      {!paid &&
        (canPayBalance && selectedPhotoIds.length > 0 ? (
          hasDraft ? (
            <p>Lưu hoặc khôi phục lựa chọn đã lưu trước khi thanh toán.</p>
          ) : (
            <PaymentStart
              request={request}
              bookingId={gallery.bookingId}
              kind="balance"
              amount={payment.balanceAmount}
              disabled={pending}
              onRecheck={onRecheck}
            />
          )
        ) : (
          <BlockingReasons reasons={blockingReasons.payBalance} fallback="Chưa có lựa chọn ảnh đã lưu để thanh toán." />
        ))}
    </section>
  );
}

function DeliveryPanel({ gallery, pending, error, focusOnReceive, onReceive }) {
  const heading = useRef(null);
  const received = gallery.bookingStatus === 'completed';
  const filePath = received ? deliveryFileHref(gallery.finalFileUrl) : null;

  useEffect(() => {
    if (focusOnReceive && received) heading.current.focus();
  }, [focusOnReceive, received]);

  return (
    <section className="g7-card" aria-labelledby="gallery-delivery">
      <h2 id="gallery-delivery" ref={heading} tabIndex={-1}>
        Nhận ảnh
      </h2>
      <p>{gallery.photosReady ? 'Ảnh đã chỉnh sẵn sàng.' : 'Ảnh đã chỉnh chưa sẵn sàng.'}</p>
      <MutationError error={error} />
      {received ? (
        <>
          <p>Đã nhận ảnh · Hoàn thành</p>
          {filePath ? (
            <a className="g7-button" href={filePath} target="_blank" rel="noopener">
              Mở file ảnh (tab mới)
            </a>
          ) : (
            <p className="g7-notice">Chưa mở được đường dẫn file ảnh. Liên hệ studio để kiểm tra.</p>
          )}
        </>
      ) : gallery.canReceive ? (
        <button className="g7-button" type="button" disabled={pending} onClick={onReceive}>
          {error ? 'Thử nhận ảnh lại' : 'Nhận ảnh'}
        </button>
      ) : (
        <BlockingReasons reasons={gallery.blockingReasons.receive} fallback="Hiện chưa đủ điều kiện nhận ảnh." />
      )}
    </section>
  );
}

const actionLabels = {
  reload: ['Đang kiểm tra lại thư viện…', 'Đã cập nhật thư viện ảnh.'],
  save: ['Đang lưu lựa chọn…', 'Đã lưu lựa chọn ảnh.'],
  receive: ['Đang xác nhận nhận ảnh…', 'Đã nhận ảnh.'],
};

export function Gallery({ initialGallery, request }) {
  const [gallery, setGallery] = useState(initialGallery);
  const [draft, setDraft] = useState(null);
  const [action, setAction] = useState(null);
  const { error, pending, run } = useMutation();
  const bookingId = gallery.bookingId;
  const reloadError = action === 'reload' ? error : null;
  const feedback = action && !error ? actionLabels[action][pending ? 0 : 1] : null;

  function update(kind, send) {
    void run(
      (signal) => {
        setAction(kind);
        return send(signal);
      },
      (data) => {
        if (data?.bookingId !== bookingId) throw new Error('Chưa đọc được thư viện của lịch chụp này.');
        setGallery(data);
        if (kind === 'save') setDraft(null);
      },
    );
  }

  function onRecheck() {
    update('reload', (signal) => request(galleryApiPath(bookingId), { signal }));
  }

  return (
    <div className="g7-stack">
      <div className="g7-card gallery-overview">
        <div>
          <p className="g7-muted">Mã booking</p>
          <p className="gallery-code">{bookingId}</p>
        </div>
        <BookingStatus status={gallery.bookingStatus} />
        <div className="g7-actions">
          <button className="g7-button g7-button--secondary" type="button" disabled={pending} onClick={onRecheck}>
            {reloadError ? 'Thử lại' : 'Làm mới thư viện ảnh'}
          </button>
        </div>
      </div>
      <MutationError error={reloadError} />
      <p className="gallery-feedback" role="status">
        {action !== 'save' && feedback}
      </p>
      <div className="gallery-layout">
        <SelectionForm
          gallery={gallery}
          draft={draft}
          setDraft={setDraft}
          pending={pending}
          error={action === 'save' ? error : null}
          feedback={action === 'save' ? feedback : null}
          onSave={(photoIds) => update('save', (signal) => saveGallerySelection(request, bookingId, photoIds, signal))}
        />
        <div className="g7-stack gallery-next">
          <BalancePanel
            gallery={gallery}
            hasDraft={draft !== null}
            pending={pending}
            request={request}
            onRecheck={onRecheck}
          />
          <DeliveryPanel
            gallery={gallery}
            pending={pending}
            error={action === 'receive' ? error : null}
            focusOnReceive={action === 'receive' && !error && !pending}
            onReceive={() => update('receive', (signal) => receiveGalleryFiles(request, bookingId, signal))}
          />
        </div>
      </div>
    </div>
  );
}
