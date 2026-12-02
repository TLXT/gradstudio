import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoadingState, ErrorState, EmptyState } from '../../components/DataState.jsx';
import { getCatalogue } from './api.js';

import CatalogueSection from './CatalogueSection.jsx';
import ReferencePhoto from './ReferencePhoto.jsx';
import ServiceCards from './ServiceCards.jsx';
import { ProcessSteps, Extras, PhotoGallery, Reviews } from './CatalogueDetails.jsx';
import './catalogue.css';
export default function CataloguePage() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ status: 'loading', data: null, error: null });
  const inFlight = useRef(true);
  useEffect(() => {
    const controller = new AbortController();
    inFlight.current = true;
    setResult({ status: 'loading', data: null, error: null });
    getCatalogue(controller.signal).then(data => {
      if (!controller.signal.aborted) setResult({ status: 'ready', data, error: null });
    }).catch(error => { if (!controller.signal.aborted) setResult({ status: 'error', data: null, error }); })
      .finally(() => { if (!controller.signal.aborted) inFlight.current = false; });
    return () => controller.abort();
  }, [attempt]);
  function retry() {
    if (inFlight.current) return;
    inFlight.current = true;
    setAttempt(value => value + 1);
  }
  const { data, status, error } = result;
  const hero = data?.photos.find(photo => photo.id === data.studio.heroPhotoId);
  return <div className="catalogue-g1">
    <section className="catalogue-opening" aria-labelledby="catalogue-title">
      <div className="catalogue-opening-copy"><p className="eyebrow">{data?.studio.name || 'DỊCH VỤ VÀ GIỚI THIỆU STUDIO'}</p><h1 id="catalogue-title">{data?.studio.headline || 'Khám phá dịch vụ'}</h1>
        {data && <p className="lead">{data.studio.description}</p>}
        {status === 'loading' && <LoadingState>Đang mở danh mục dịch vụ…</LoadingState>}
        {status === 'error' && <ErrorState error={error} onRetry={retry} />}
        <div className="catalogue-opening-actions"><a className="button" href="#services">Xem gói chụp</a><Link className="button button--secondary" to="/customer">Mở trang khách hàng</Link></div>
      </div>
      {status === 'ready' && (hero ? <div className="catalogue-opening-photo"><ReferencePhoto key={hero.id} photo={hero} eager /></div> : <EmptyState>Chưa có ảnh giới thiệu studio.</EmptyState>)}
    </section>
    <nav className="catalogue-page-nav" aria-label="Khám phá catalogue"><a href="#services">Gói chụp</a><a href="#extras">Dịch vụ thêm</a><a href="#sample-photos">Ảnh mẫu</a><a href="#reviews">Đánh giá</a><a href="#consultation">Tư vấn</a></nav>
    <CatalogueSection id="services" title="Danh mục dịch vụ" result={result} onRetry={retry}>{value => <ServiceCards data={value} />}</CatalogueSection>
    <CatalogueSection id="extras" title="Dịch vụ thêm" result={result} onRetry={retry}>{value => <Extras extras={value.extras} />}</CatalogueSection>
    <CatalogueSection id="sample-photos" title="Chuyện kể qua khung hình" result={result} onRetry={retry}>{value => <PhotoGallery photos={value.photos} />}</CatalogueSection>
    <CatalogueSection id="reviews" title="Đánh giá" result={result} onRetry={retry}>{value => <Reviews reviews={value.reviews} services={value.services} />}</CatalogueSection>
    <CatalogueSection id="process" title="Chuẩn bị cho buổi chụp" result={result} onRetry={retry}>{value => <ProcessSteps steps={value.studio.processSteps} />}</CatalogueSection>
    <section id="consultation" className="catalogue-section catalogue-consultation" aria-labelledby="consultation-title"><h2 id="consultation-title" tabIndex={-1}>Cùng bắt đầu câu chuyện của bạn</h2>
      <p>Đăng nhập bằng tài khoản khách để trao đổi với studio hoặc gửi yêu cầu đặt chụp.</p><Link className="button" to="/customer/chat">Tư vấn với studio</Link>
    </section>
  </div>;
}
