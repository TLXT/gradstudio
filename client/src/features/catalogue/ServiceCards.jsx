import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/DataState.jsx';
import { formatPrice, includedExtras, photosForService } from './model.js';
import ReferencePhoto from './ReferencePhoto.jsx';
function PackageCard({ item, extras, photos }) {
  const included = includedExtras(item, extras);
  return <article className="catalogue-package" aria-labelledby={`package-${item.id}`}>
    <h4 id={`package-${item.id}`}>{item.name}</h4><p className="catalogue-price">{formatPrice(item)}</p>
    <dl className="catalogue-package-details"><div><dt>Thời lượng chụp</dt><dd>{item.durationMinutes === null ? 'Chưa có thông tin' : `${item.durationMinutes} phút`}</dd></div>
      <div><dt>Số ảnh chỉnh tối đa</dt><dd>{item.photoQuota === null ? 'Chưa có thông tin' : `${item.photoQuota} ảnh`}</dd></div></dl>
    <h5>Quyền lợi gói</h5>
    {item.features.length ? <ul>{item.features.map((feature, index) => <li key={`${index}-${feature}`}>{feature}</li>)}</ul> : <EmptyState>Chưa có chi tiết quyền lợi gói.</EmptyState>}
    <h5>Dịch vụ đi kèm</h5>
    {included.length ? <ul>{included.map(extra => <li key={extra.id}>{extra.name}</li>)}</ul> : <EmptyState>Chưa có dịch vụ đi kèm được cung cấp.</EmptyState>}
    <h5>Ảnh tham khảo của dịch vụ</h5>
    {photos.length ? <div className="catalogue-package-photos">{photos.map(photo => <ReferencePhoto key={photo.id} photo={photo} />)}</div> : <EmptyState>Chưa có ảnh tham khảo cho gói này.</EmptyState>}
    <Link className="button catalogue-consult-link" to={`/customer/chat?packageId=${encodeURIComponent(item.id)}`}>Tư vấn gói này<span className="visually-hidden">: {item.name}</span></Link>
  </article>;
}
export default function ServiceCards({ data }) {
  if (!data.services.length) return <EmptyState>Chưa có dịch vụ. Vui lòng quay lại sau.</EmptyState>;
  return <div className="catalogue-service-grid">{data.services.map(service => <article key={service.id} className="paper catalogue-service" aria-labelledby={`service-${service.id}`}>
    <p className="catalogue-service-type">{service.shootType}</p><h3 id={`service-${service.id}`}>{service.name}</h3><p>{service.description}</p>
    {service.packages.length ? <div className="catalogue-packages">{service.packages.map(item => <PackageCard key={item.id} item={item} extras={data.extras} photos={photosForService(data.photos, service.id)} />)}</div>
      : <EmptyState>Chưa có gói chụp cho dịch vụ này.</EmptyState>}
  </article>)}</div>;
}
