import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoadingState, ErrorState, EmptyState } from '../../components/DataState.jsx';
import { getCatalogue } from './api.js';

const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
function PackageList({ packages }) {
  if (!packages.length) return <EmptyState>Chưa có gói chụp cho dịch vụ này.</EmptyState>;
  return <ul className="package-list">{packages.map(item => <li key={item.id}>
    <h3>{item.name}</h3>
    <p className="package-price">{item.priceVnd === null ? 'Liên hệ báo giá' : `${item.isStartingPrice ? 'Từ ' : ''}${money.format(item.priceVnd)}${item.priceUnit === 'person' ? '/người' : '/gói'}`}</p>
    {item.features.length ? <ul>{item.features.map(feature => <li key={feature}>{feature}</li>)}</ul> : <EmptyState>Chưa có chi tiết quyền lợi gói.</EmptyState>}
  </li>)}</ul>;
}
export default function CataloguePage() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ status: 'loading', data: null, error: null });
  useEffect(() => {
    const controller = new AbortController();
    setResult({ status: 'loading', data: null, error: null });
    getCatalogue(controller.signal).then(data => {
      if (!controller.signal.aborted) setResult({ status: 'ready', data, error: null });
    }).catch(error => { if (!controller.signal.aborted) setResult({ status: 'error', data: null, error }); });
    return () => controller.abort();
  }, [attempt]);
  const { data, status, error } = result;
  const hero = data?.photos.find(photo => photo.id === data.studio.heroPhotoId);
  return <div className="page catalogue-page">
    <section className="catalogue-hero" aria-labelledby="catalogue-title">
      <div><p className="eyebrow">MỘT CUỐN NHẬT KÝ BẰNG ẢNH</p><h1 id="catalogue-title">{data?.studio.headline || 'Dịch vụ GradStudio'}</h1>
        {data && <p className="lead">{data.studio.description}</p>}
        <Link className="button" to="/sign-in">Đăng nhập tài khoản</Link>
      </div>
      {hero && <figure className="polaroid"><img src={hero.src} alt={hero.alt} width={hero.width} height={hero.height} /><figcaption>{hero.caption}</figcaption></figure>}
    </section>
    {status === 'loading' && <LoadingState>Đang mở danh mục dịch vụ…</LoadingState>}
    {status === 'error' && <ErrorState error={error} onRetry={() => setAttempt(value => value + 1)} />}
    {status === 'ready' && <section aria-labelledby="service-heading"><h2 id="service-heading">Danh mục dịch vụ</h2>
      {data.services.length ? <div className="service-grid">{data.services.map(service => <article key={service.id} className="paper service-card">
        <h2>{service.name}</h2><p>{service.description}</p><PackageList packages={service.packages} />
      </article>)}</div> : <EmptyState>Chưa có dịch vụ. Vui lòng quay lại sau.</EmptyState>}
    </section>}
  </div>;
}
