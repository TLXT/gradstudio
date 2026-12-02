import { EmptyState, ErrorState, LoadingState } from '../../../components/DataState.jsx';
import HeroVideo from './HeroVideo.jsx';
import { Icon } from './Symbols.jsx';
export default function Hero({ resource, dialogOpen }) {
  const data = resource.status === 'ready' ? resource.data : null, parts = data?.studio.headline.split(/,\s*/, 2);
  return <section className="services-hero" aria-labelledby="hero-title">
    {data?.presentation.heroVideo && <HeroVideo media={data.presentation.heroVideo} dialogOpen={dialogOpen} />}
    <div className="container services-hero-copy"><p className="services-kicker"><span className="services-rule" aria-hidden="true" /> Một cuốn nhật ký bằng ảnh</p>
      <h1 id="hero-title">{data ? <>{parts[0]}{parts.length > 1 && <>,<br /><em>{parts[1]}</em></>}</> : 'Khám phá dịch vụ'}<svg className="services-flourish" viewBox="0 0 380 22" aria-hidden="true"><path d="M4 13Q166-1 374 10M76 21Q214 11 345 17" /></svg></h1>
      {data && <p className="services-hero-description">{data.studio.description}</p>}
      {resource.status === 'loading' && <LoadingState>Đang mở danh mục dịch vụ…</LoadingState>}{resource.status === 'error' && <ErrorState error={resource.error} onRetry={resource.reload} />}
      <div className="services-actions"><a className="button services-package-link-mobile" href={data ? '#package-list' : '#packages'}>Xem gói chụp <Icon /></a><a className="button services-package-link-wide" href="#packages">Xem gói chụp <Icon /></a><a className="services-text-link" href="#chat">Chat với studio <Icon name="chat" /></a></div>
      <p className="services-hero-footnote"><Icon name="camera" />Chọn một buổi chụp. Kể câu chuyện của riêng mình.</p>
      {data && !data.presentation.heroVideo && <EmptyState>Chưa có video giới thiệu studio.</EmptyState>}
    </div>
  </section>;
}
