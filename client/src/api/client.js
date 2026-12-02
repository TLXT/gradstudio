class ApiError extends Error {
  constructor(status, details) {
    super(details.message);
    this.name = 'ApiError';
    this.status = status;
    this.code = details.code;
    this.fieldErrors = details.fieldErrors ?? details.fields;
    this.conflicts = details.conflicts;
    this.body = details;
  }
}

const unavailable = 'Không thể tải dữ liệu từ máy chủ. Vui lòng thử lại.';

export async function requestApi(path, { method = 'GET', body, signal, token } = {}) {
  if (!path.startsWith('/api/')) throw new Error('Đường dẫn API phải bắt đầu bằng /api/.');

  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload = body;
  if (body !== undefined && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(path, { method, headers, body: payload, signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(0, { message: unavailable });
  }

  if (response.status === 204) return null;
  let data;
  try {
    data = await response.json();
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(response.status, { message: unavailable });
  }
  if (!response.ok) {
    throw new ApiError(response.status, data?.error ?? { message: unavailable });
  }
  return data;
}
