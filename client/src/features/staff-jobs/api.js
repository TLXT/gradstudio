export const staffJobsPath = '/staff/jobs';
export const staffJobPath = (id) => `${staffJobsPath}/${encodeURIComponent(id)}`;

export const jobsApiPath = '/api/me/jobs';
export const jobApiPath = (id) => `/api/jobs/${encodeURIComponent(id)}`;

export function updateJob(request, id, status, signal) {
  return request(jobApiPath(id), { method: 'PATCH', body: { status }, signal });
}

export function uploadPreview(request, id, file, signal) {
  const body = new FormData();
  body.append('file', file);
  return request(`${jobApiPath(id)}/previews`, { method: 'POST', body, signal });
}
