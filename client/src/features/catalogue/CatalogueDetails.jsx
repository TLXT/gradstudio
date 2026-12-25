import { EmptyState } from '../../components/DataState.jsx';
import ReferencePhoto from './ReferencePhoto.jsx';
export function ProcessSteps({ steps }) {
  if (!steps.length) return <EmptyState>Chưa có thông tin quy trình.</EmptyState>;
  return (
    <ol className="catalogue-process">
      {steps.map((step) => (
        <li key={step.id}>
          <h3>{step.title}</h3>
          <p>{step.description}</p>
        </li>
      ))}
    </ol>
  );
}
export function Extras({ extras }) {
  if (!extras.length) return <EmptyState>Chưa có dịch vụ thêm.</EmptyState>;
  return (
    <ul className="catalogue-extra-grid">
      {extras.map((extra) => (
        <li key={extra.id} className="paper">
          <h3>{extra.name}</h3>
          <p>{extra.description}</p>
          <p className="catalogue-price">
            {extra.priceVnd === null
              ? 'Liên hệ báo giá'
              : new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(extra.priceVnd)}
          </p>
          <p>{extra.pricingNote}</p>
        </li>
      ))}
    </ul>
  );
}
export function PhotoGallery({ photos }) {
  if (!photos.length) return <EmptyState>Chưa có ảnh mẫu.</EmptyState>;
  return (
    <div className="catalogue-gallery">
      {photos.map((photo) => (
        <ReferencePhoto key={photo.id} photo={photo} credits />
      ))}
    </div>
  );
}
export function Reviews({ reviews, services }) {
  if (!reviews.length) return <EmptyState>Chưa có đánh giá.</EmptyState>;
  const packages = services.flatMap((service) => service.packages);
  return (
    <ul className="catalogue-review-grid">
      {reviews.map((review) => (
        <li key={review.id} className="paper">
          <p className="catalogue-review-label">{review.isDemo ? 'Đánh giá minh họa' : 'Đánh giá khách hàng'}</p>
          <p>
            Điểm {review.rating} / 5 <span aria-hidden="true">★</span>
          </p>
          <blockquote>
            <p>{review.text}</p>
          </blockquote>
          <p className="catalogue-review-author">{review.authorName}</p>
          {packages.find((item) => item.id === review.packageId)?.name && (
            <p>{packages.find((item) => item.id === review.packageId).name}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
