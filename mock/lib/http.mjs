export class MockError extends Error {
  constructor(status, code, message, { fieldErrors = {}, conflicts } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
    if (conflicts !== undefined) this.conflicts = conflicts;
  }
}

export function invalidFields(fieldErrors) {
  if (Object.keys(fieldErrors).length) {
    throw new MockError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', { fieldErrors });
  }
}

export function requireRole(user, roles) {
  if (!user) throw new MockError(401, 'UNAUTHENTICATED', 'Vui lòng đăng nhập.');
  if (!roles.includes(user.role)) {
    throw new MockError(403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này.');
  }
}

export function rejectQueryAndGetBody(query, rawBody) {
  const errors = Object.fromEntries(
    [...query.keys()].map((key) => [`query.${key}`, `Tham số ${key} không được hỗ trợ.`]),
  );
  if (rawBody.length) errors.body = 'GET không chấp nhận body.';
  invalidFields(errors);
}

export async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

export function parseJson(rawBody) {
  try {
    return JSON.parse(rawBody);
  } catch {
    throw new MockError(400, 'INVALID_JSON', 'Nội dung JSON không hợp lệ.');
  }
}

const statusCodes = {
  400: 'VALIDATION_ERROR',
  401: 'UNAUTHENTICATED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  405: 'METHOD_NOT_ALLOWED',
  409: 'CONFLICT',
  413: 'PAYLOAD_TOO_LARGE',
  415: 'UNSUPPORTED_MEDIA_TYPE',
  503: 'BOOKING_WORK_UNAVAILABLE',
};

export function serializeError(error) {
  const status = Number.isInteger(error?.status) && error.status >= 400 && error.status <= 599 ? error.status : 500;
  const expose = status !== 500 || error instanceof MockError;
  const fields =
    error?.fieldErrors && typeof error.fieldErrors === 'object' && !Array.isArray(error.fieldErrors)
      ? Object.fromEntries(Object.entries(error.fieldErrors).filter(([, value]) => typeof value === 'string'))
      : {};
  const conflicts = Array.isArray(error?.conflicts) ? structuredClone(error.conflicts) : undefined;
  const defaultCode = status === 409 && conflicts ? 'RESOURCE_CONFLICT' : (statusCodes[status] ?? 'INTERNAL_ERROR');
  const body = {
    error: {
      code: expose && typeof error?.code === 'string' ? error.code : defaultCode,
      message:
        expose && typeof error?.message === 'string' ? error.message : 'Không thể xử lý yêu cầu. Vui lòng thử lại.',
      fieldErrors: fields,
      ...(conflicts ? { conflicts } : {}),
    },
  };
  return { status, body };
}

export function sendJson(response, status, body, headers = {}) {
  const text = JSON.stringify(body);
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(text),
    ...headers,
  });
  response.end(text);
}
