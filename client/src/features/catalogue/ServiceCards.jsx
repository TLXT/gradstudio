import { packageChatPath } from '../customer-chat/paths.js';
import { Link } from 'react-router-dom';
import { EmptyState } from '../../components/DataState.jsx';
import Photo from './services/Photo.jsx';
import { Icon } from './services/Symbols.jsx';
const number = new Intl.NumberFormat('vi-VN');
export default function ServiceCards({ data, onOpen }) {
  if (!data.services.length)
    return (
      <div id="package-list">
        <EmptyState>Chưa có dịch vụ. Vui lòng quay lại sau.</EmptyState>
      </div>
    );
  return (
    <div className="services-packages">
      <div className="services-package-grid" id="package-list">
        {data.services.map((service) =>
          service.packages.length ? (
            service.packages.map((item) => (
              <article className="services-package-card" key={item.id} aria-labelledby={`package-${item.id}`}>
                <Photo
                  photo={data.photos.find((photo) => photo.id === item.coverPhotoId)}
                  onOpen={onOpen}
                  className="services-package-picture"
                  captions={false}
                />
                <div className="services-package-copy">
                  <p className="services-kicker">{item.eyebrow}</p>
                  <h3 id={`package-${item.id}`}>{item.name}</h3>
                  <p>{item.description}</p>
                  {item.features.length ? (
                    <ul className="services-inclusions">
                      {item.features.map((text, index) => (
                        <li key={`${index}-${text}`}>
                          <Icon name="check" />
                          {text}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <EmptyState>Chưa có chi tiết quyền lợi gói.</EmptyState>
                  )}
                  <div className="services-package-action">
                    <p className="services-price">
                      {item.priceVnd === null ? (
                        'Liên hệ báo giá'
                      ) : (
                        <>
                          {item.isStartingPrice && <span>Từ</span>}
                          <span className="services-price-amount">{number.format(item.priceVnd)}đ</span>
                          <span className="services-price-unit">/ {item.priceUnit === 'person' ? 'người' : 'gói'}</span>
                        </>
                      )}
                    </p>
                    <Link className="button button--secondary" to={packageChatPath(item.id)}>
                      Tư vấn gói này <Icon />
                      <span className="visually-hidden">: {item.name}</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div key={service.id} className="paper">
              <h3>{service.name}</h3>
              <EmptyState>Chưa có gói chụp cho dịch vụ này.</EmptyState>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
