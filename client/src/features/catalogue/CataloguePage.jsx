import { useState } from 'react';
import { useAuth } from '../../auth/AuthContext.jsx';
import { EmptyState } from '../../components/DataState.jsx';
import { useResource } from '../customer-chat/useResource.js';
import ResourceState from '../customer-chat/ResourceState.jsx';
import InlineCustomerChat from '../customer-chat/InlineCustomerChat.jsx';
import { getCatalogue } from './api.js';
import { Extras, Reviews } from './CatalogueDetails.jsx';
import ServiceCards from './ServiceCards.jsx';
import ServicesHeader from './services/ServicesHeader.jsx';
import Hero from './services/Hero.jsx';
import StyleSlideshow from './services/StyleSlideshow.jsx';
import AlbumShelf from './services/AlbumShelf.jsx';
import PhotoDialog from './services/PhotoDialog.jsx';
import ServicesFooter from './services/ServicesFooter.jsx';
import { Icon } from './services/Symbols.jsx';
import './catalogue.css';
import './services/pa02-services.css';
import './services/services.css';
export default function CataloguePage() {
  const resource = useResource(getCatalogue), auth = useAuth(), [selection, setSelection] = useState(null);
  function open(photo, opener) { setSelection({ photo, opener }); }
  return <div className="services-page services-pa03">
    <a className="services-skip button" href="#main">Bỏ qua đến nội dung chính</a><ServicesHeader />
    <main id="main" tabIndex={-1}>
      {auth.notice && <p className="container state" role="status">{auth.notice}</p>}
      <Hero resource={resource} dialogOpen={!!selection} />
      <section className="container services-offers" id="packages" aria-labelledby="packages-title"><h2 className="services-offers-heading" id="packages-title">Mỗi kỷ niệm, một cách giữ.</h2><ResourceState resource={resource}>{data => <><StyleSlideshow slides={data.presentation.slides} photos={data.photos} onOpen={open} /><ServiceCards data={data} onOpen={open} /></>}</ResourceState></section>
      <section className="services-gallery-section" id="gallery" aria-labelledby="gallery-title" tabIndex={-1}><div className="container"><h2 className="services-gallery-heading" id="gallery-title" tabIndex={-1}>Chuyện kể qua khung hình.</h2><ResourceState resource={resource}>{data => <AlbumShelf albums={data.presentation.albums} photos={data.photos} onOpen={open} />}</ResourceState></div></section>
      <section className="container catalogue-section" id="extras" aria-labelledby="extras-title"><h2 id="extras-title">Dịch vụ thêm</h2><ResourceState resource={resource}>{data => <Extras extras={data.extras} />}</ResourceState></section>
      <section className="container catalogue-section" id="reviews" aria-labelledby="reviews-title"><h2 id="reviews-title">Đánh giá</h2><ResourceState resource={resource}>{data => <Reviews reviews={data.reviews} services={data.services} />}</ResourceState></section>
      <section className="container services-consultation" id="consultation" aria-labelledby="consultation-title"><div className="services-consultation-copy"><h2 id="consultation-title">Bạn kể một chút,<br /><em>studio cùng chuẩn bị.</em></h2><p>Chia sẻ ngày dự định, kiểu ảnh bạn thích và gói đang quan tâm.</p><a className="button" href="#chat">Chat với studio <Icon name="chat" /></a></div><div><ResourceState resource={resource}>{data => data.studio.processSteps.length ? <ol className="services-steps">{data.studio.processSteps.map((step, index) => <li key={step.id}><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div><h3>{step.title}</h3><p>{step.description}</p></div></li>)}</ol> : <EmptyState>Chưa có thông tin quy trình.</EmptyState>}</ResourceState><p className="services-small-note">Lịch chỉ được giữ sau khi cọc thành công và tài nguyên được kiểm tra lại.</p></div></section>
    </main>
    <ServicesFooter /><InlineCustomerChat catalogue={resource} /><PhotoDialog selection={selection} onClose={() => setSelection(null)} />
  </div>;
}
