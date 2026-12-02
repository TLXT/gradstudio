import { Brand } from './ServicesHeader.jsx';
export default function ServicesFooter() {
  return <footer className="services-footer"><div className="container services-footer-inner"><div><Brand /><p>Những ngày đáng nhớ, được giữ lại.</p></div><nav aria-label="Điều hướng cuối trang"><a href="#packages">Gói chụp</a><a href="#chat">Chat với studio</a><span className="services-unavailable">Lịch chụp của tôi<small>Chưa tích hợp</small></span></nav></div></footer>;
}
