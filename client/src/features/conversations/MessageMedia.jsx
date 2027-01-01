import { Fragment, useId, useState } from 'react';
import { FieldError } from '../../components/DataState.jsx';
import { messageParts, shareUrl } from './message-media.js';
import './message-media.css';

function Links({ text }) {
  return text.split(/(https?:\/\/[^\s<>]+)/gu).map((part, index) => {
    if (index % 2 === 0) return part;
    const label = part.replace(/[.,;!?]+$/u, '');
    const url = shareUrl(label);
    return url ? (
      <Fragment key={index}>
        <a href={url.href} target="_blank" rel="noreferrer noopener">
          {label}
        </a>
        {part.slice(label.length)}
      </Fragment>
    ) : (
      part
    );
  });
}

function MessageImage({ src }) {
  const [state, setState] = useState('idle');
  return (
    <div className="message-media-image">
      {state === 'idle' && (
        <button type="button" className="button button--secondary" onClick={() => setState('shown')}>
          Hiện ảnh tham khảo
        </button>
      )}
      {state === 'shown' && (
        <img
          src={src}
          alt="Ảnh tham khảo trong hội thoại"
          referrerPolicy="no-referrer"
          onError={() => setState('error')}
        />
      )}
      {state === 'error' && <span role="status">Chưa tải được ảnh.</span>}
      <a href={src} target="_blank" rel="noreferrer noopener">
        Mở link ảnh
      </a>
    </div>
  );
}

export function MessageText({ text }) {
  return (
    <div className="message-media-text">
      {messageParts(text).map((part, index) =>
        part.image ? (
          <MessageImage key={`${index}-${part.image}`} src={part.image} />
        ) : (
          <div key={index}>
            <Links text={part.text} />
            {part.text === '' && <br />}
          </div>
        ),
      )}
    </div>
  );
}

export function MessageMediaTools({ attachments, onChange, disabled, children }) {
  const [kind, setKind] = useState(null);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const id = useId();

  function add() {
    const url = shareUrl(value);
    if (!url || (kind === 'image' && url.protocol !== 'https:')) {
      setError(
        kind === 'image'
          ? 'Nhập đường dẫn ảnh bắt đầu bằng https://.'
          : 'Nhập link bắt đầu bằng https:// hoặc http://.',
      );
      return;
    }
    if (url.href.length > 2000) {
      setError('Link phải có tối đa 2.000 ký tự.');
      return;
    }
    onChange([...attachments, { kind, url: url.href }]);
    setValue('');
    setError('');
    setKind(null);
  }

  function toggle(next) {
    setKind(kind === next ? null : next);
    setError('');
  }

  return (
    <div className="message-media-tools">
      <div className="message-media-actions">
        <button
          className="button button--secondary"
          type="button"
          aria-expanded={kind === 'link'}
          aria-controls={`${id}-entry`}
          disabled={disabled}
          onClick={() => toggle('link')}
        >
          Thêm liên kết
        </button>
        <button
          className="button button--secondary"
          type="button"
          aria-expanded={kind === 'image'}
          aria-controls={`${id}-entry`}
          disabled={disabled}
          onClick={() => toggle('image')}
        >
          Thêm ảnh qua link
        </button>
        {children}
      </div>
      <div id={`${id}-entry`} hidden={!kind}>
        <label className="form-label" htmlFor={`${id}-url`}>
          {kind === 'image' ? 'Đường dẫn ảnh' : 'Đường dẫn liên kết'}
        </label>
        <div className="message-media-entry">
          <input
            id={`${id}-url`}
            className="form-control"
            type="url"
            value={value}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => {
              setValue(event.target.value);
              setError('');
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                add();
              }
            }}
          />
          <button className="button button--secondary" type="button" disabled={disabled} onClick={add}>
            Đính kèm
          </button>
        </div>
        <FieldError id={`${id}-error`}>{error}</FieldError>
      </div>
      {attachments.length > 0 && (
        <ul className="message-media-list" aria-label="Đính kèm trong bản nháp">
          {attachments.map(({ kind: type, url }, index) => (
            <li key={`${url}-${index}`}>
              <span>
                <strong>{type === 'image' ? 'Ảnh qua link' : 'Liên kết'}</strong> · {new URL(url).hostname}
              </span>
              <button
                className="text-button"
                type="button"
                aria-label={`Bỏ đính kèm ${index + 1}`}
                disabled={disabled}
                onClick={() => onChange(attachments.filter((_, position) => position !== index))}
              >
                Bỏ
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
