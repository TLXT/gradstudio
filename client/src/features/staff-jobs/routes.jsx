import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { errorMessage, formatDay, formatTime } from '../customer-bookings/g7-data.js';
import { useResource } from '../customer-bookings/g7-state.js';
import { jobApiPath, jobsApiPath, staffJobPath, staffJobsPath } from './api.js';
import { JobProgressForm, PreviewUploadForm, statusLabels } from './job-forms.jsx';
import { useProtectedImage } from '../studio-photos/useProtectedImage.js';
import './staff-jobs.css';

const taskLabels = { makeup: 'Makeup', shoot: 'Chụp ảnh', edit: 'Chỉnh ảnh' };

function JobsPage({ homePath, title, detail = false, children }) {
  const heading = useRef(null);
  const id = useId();

  useEffect(() => {
    heading.current.focus({ preventScroll: true });
  }, []);

  return (
    <section className="staff-jobs-page" aria-labelledby={id}>
      {detail && (
        <nav className="staff-jobs-nav" aria-label="Điều hướng công việc">
          <Link to={staffJobsPath}>← Tất cả công việc</Link>
        </nav>
      )}
      <header className="staff-jobs-header">
        <h1 id={id} ref={heading} tabIndex={-1}>
          {title}
        </h1>
        {homePath === '/' && <Link to={homePath}>Về trang chủ</Link>}
      </header>
      {children}
    </section>
  );
}

function StaffRoute({ useAuth, signInPath, homePath, children }) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <JobsPage homePath={homePath} title="Công việc nhân viên">
        <p className="staff-jobs-notice" role="status">
          Đang kiểm tra phiên đăng nhập…
        </p>
      </JobsPage>
    );
  }
  if (!user && signInPath) {
    return <Navigate replace to={signInPath} state={{ from: location }} />;
  }
  if (!user || user.role !== 'staff') {
    return (
      <JobsPage homePath={homePath} title={user ? 'Trang dành cho nhân viên' : 'Cần đăng nhập'}>
        <p className="staff-jobs-notice" role="status">
          {user ? 'Tài khoản hiện tại không có quyền xem công việc.' : 'Đăng nhập tài khoản nhân viên để tiếp tục.'}
        </p>
      </JobsPage>
    );
  }
  return <Fragment key={user.id}>{children}</Fragment>;
}

function ReadState({ resource, name, empty, children }) {
  if (resource.status === 'loading') {
    return (
      <p className="staff-jobs-notice" role="status">
        Đang tải {name}…
      </p>
    );
  }
  if (resource.status === 'error') {
    return (
      <div className="staff-jobs-notice">
        <p className="staff-jobs-error" role="alert">
          {errorMessage(resource.error)}
        </p>
        <button className="staff-jobs-button staff-jobs-button--secondary" type="button" onClick={resource.retry}>
          Thử lại
        </button>
      </div>
    );
  }
  const { data } = resource;
  if (data == null || (Array.isArray(data) && data.length === 0)) {
    return (
      <p className="staff-jobs-notice" role="status">
        {empty}
      </p>
    );
  }
  return children(data);
}

function TimeRange({ startsAt, endsAt }) {
  if (!startsAt && !endsAt) return 'Chưa xếp giờ';

  const endDay = endsAt && formatDay(endsAt);
  const startDay = startsAt && formatDay(startsAt);
  const crossesMidnight = startDay && endDay && startDay !== endDay;
  return (
    <>
      {startsAt && (
        <time dateTime={startsAt}>
          {formatTime(startsAt)}
          {crossesMidnight && ` · ${startDay}`}
        </time>
      )}
      {startsAt && endsAt && ' – '}
      {endsAt && (
        <time dateTime={endsAt}>
          {formatTime(endsAt)}
          {crossesMidnight && ` · ${endDay}`}
        </time>
      )}
      {!crossesMidnight && <span className="staff-jobs-day">{startDay ?? endDay}</span>}
    </>
  );
}

function JobFacts({ job }) {
  return (
    <dl className="staff-jobs-facts">
      <div>
        <dt>Loại việc</dt>
        <dd>{taskLabels[job.taskType] ?? job.taskType}</dd>
      </div>
      <div>
        <dt>Booking</dt>
        <dd>{job.bookingId}</dd>
      </div>
      <div>
        <dt>Thời gian</dt>
        <dd>
          <TimeRange startsAt={job.startsAt} endsAt={job.endsAt} />
        </dd>
      </div>
      <div>
        <dt>Địa điểm</dt>
        <dd>{job.location}</dd>
      </div>
    </dl>
  );
}

function JobStatus({ status }) {
  return (
    <span className="staff-jobs-status" data-status={status}>
      {statusLabels[status] ?? status}
    </span>
  );
}

function JobList({ request, homePath }) {
  const resource = useResource(request, jobsApiPath);
  const [view, setView] = useState('active');

  return (
    <JobsPage homePath={homePath} title="Công việc của tôi">
      <ReadState resource={resource} name="công việc" empty="Bạn chưa có công việc được giao.">
        {(jobs) => {
          const active = jobs.filter((job) => ['pending', 'in_progress'].includes(job.status));
          const archived = jobs.filter((job) => ['completed', 'cancelled'].includes(job.status));
          const visible = view === 'active' ? active : archived;
          return (
            <>
              <div className="staff-jobs-filter" role="group" aria-label="Lọc công việc">
                <button
                  type="button"
                  className="staff-jobs-button staff-jobs-button--secondary"
                  aria-pressed={view === 'active'}
                  onClick={() => setView('active')}
                >
                  Cần xử lý · {active.length}
                </button>
                <button
                  type="button"
                  className="staff-jobs-button staff-jobs-button--secondary"
                  aria-pressed={view === 'archive'}
                  onClick={() => setView('archive')}
                >
                  Đã kết thúc · {archived.length}
                </button>
              </div>
              <p className="visually-hidden" role="status">
                Có {visible.length} công việc trong nhóm này.
              </p>
              {visible.length ? (
                <ul className="staff-jobs-list">
                  {visible.map((job) => (
                    <li className="staff-jobs-panel" key={job.id}>
                      <div className="staff-jobs-card-heading">
                        <h2>{job.title}</h2>
                        <JobStatus status={job.status} />
                      </div>
                      <JobFacts job={job} />
                      <Link className="staff-jobs-button staff-jobs-button--secondary" to={staffJobPath(job.id)}>
                        Xem chi tiết{' '}
                        <span className="staff-jobs-visually-hidden">
                          {job.title} ({job.bookingId})
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="staff-jobs-notice">
                  {view === 'active' ? 'Bạn đã xử lý hết công việc được giao.' : 'Chưa có công việc đã kết thúc.'}
                </p>
              )}
            </>
          );
        }}
      </ReadState>
    </JobsPage>
  );
}

function localPhotoUrl(value) {
  if (typeof value !== 'string' || !value) return null;
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin === window.location.origin && !url.pathname.startsWith('//')) {
      return url.pathname + url.search;
    }
  } catch {
    // Invalid paths are displayed as unavailable images.
  }
  return null;
}

function SelectedPhoto({ photo }) {
  const { src, failed } = useProtectedImage(localPhotoUrl(photo.url));
  const [state, setState] = useState('loading');

  return (
    <li>
      <figure className="staff-jobs-photo">
        <div className="staff-jobs-photo-frame">
          {src && state !== 'error' && (
            <img
              src={src}
              alt={photo.alt}
              loading="lazy"
              onLoad={() => setState('ready')}
              onError={() => setState('error')}
            />
          )}
          {src && state === 'loading' && <p role="status">Đang tải ảnh…</p>}
          {(failed || state === 'error' || !localPhotoUrl(photo.url)) && (
            <div className="staff-jobs-notice">
              <p className="staff-jobs-error" role="alert">
                Không tải được ảnh.
              </p>
              {src && (
                <button
                  type="button"
                  className="staff-jobs-button staff-jobs-button--secondary"
                  onClick={() => setState('loading')}
                >
                  Thử lại
                </button>
              )}
            </div>
          )}
        </div>
        <figcaption>{photo.alt}</figcaption>
      </figure>
    </li>
  );
}

function SelectedPhotos({ photos }) {
  const id = useId();

  return (
    <section className="staff-jobs-panel staff-jobs-selected" aria-labelledby={id}>
      <h2 id={id}>Ảnh khách đã chọn để chỉnh</h2>
      {photos.length ? (
        <ul className="staff-jobs-photo-list">
          {photos.map((photo) => (
            <SelectedPhoto key={JSON.stringify([photo.id, photo.url])} photo={photo} />
          ))}
        </ul>
      ) : (
        <p role="status">Chưa có ảnh được chọn.</p>
      )}
    </section>
  );
}

function JobDetails({ initialJob, request }) {
  const [job, setJob] = useState(initialJob);

  return (
    <div className="staff-jobs-detail">
      <section className="staff-jobs-panel">
        <div className="staff-jobs-card-heading">
          <h2>{job.title}</h2>
          <JobStatus status={job.status} />
        </div>
        <JobFacts job={job} />
      </section>
      <JobProgressForm job={job} request={request} onUpdate={setJob} />
      {job.previewUpload && <PreviewUploadForm job={job} request={request} />}
      {job.taskType === 'edit' && <SelectedPhotos photos={job.selectedPhotos} />}
    </div>
  );
}

function JobDetail({ request, jobId, homePath }) {
  const resource = useResource(request, jobApiPath(jobId));

  return (
    <JobsPage homePath={homePath} title="Chi tiết công việc" detail>
      <ReadState resource={resource} name="chi tiết công việc" empty="Chưa có chi tiết công việc này.">
        {(job) => <JobDetails initialJob={job} request={request} />}
      </ReadState>
    </JobsPage>
  );
}

function JobDetailRoute(props) {
  const { jobId } = useParams();
  return <JobDetail key={jobId} jobId={jobId} {...props} />;
}

export function createStaffJobRoutes({ request, useAuth, signInPath, homePath = '/' }) {
  const guard = { useAuth, signInPath, homePath };

  const list = (
    <StaffRoute {...guard}>
      <JobList request={request} homePath={homePath} />
    </StaffRoute>
  );
  return [
    ...(homePath === '/' ? [] : [{ path: homePath, element: list }]),
    { path: staffJobsPath, element: list },
    {
      path: `${staffJobsPath}/:jobId`,
      element: (
        <StaffRoute {...guard}>
          <JobDetailRoute request={request} homePath={homePath} />
        </StaffRoute>
      ),
    },
  ];
}
