const maxFileBytes = 5 * 1024 * 1024;
const maxMultipartBytes = maxFileBytes + 16 * 1024;
const maxJsonBytes = 64 * 1024;

export class HttpError extends Error {
  constructor(status, code, message, details = { fieldErrors: {} }) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function readBytes(request, limit, tooLarge) {
  if (Number(request.headers['content-length']) > limit) throw tooLarge;
  const chunks = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > limit) throw tooLarge;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}

async function readUpload(request, contentType) {
  const invalidFile = new HttpError(400, 'VALIDATION_ERROR', 'Dữ liệu chưa hợp lệ.', {
    fields: { file: 'Gửi đúng một ảnh JPEG hoặc PNG, dung lượng từ 1 byte đến 5 MiB.' },
  });
  if (!/^multipart\/form-data\s*;/i.test(contentType)) throw invalidFile;
  const bytes = await readBytes(request, maxMultipartBytes, invalidFile);
  let form;
  try {
    form = await new Response(bytes, { headers: { 'Content-Type': contentType } }).formData();
  } catch {
    throw invalidFile;
  }
  const entries = [...form];
  const [key, file] = entries[0] ?? [];
  if (entries.length !== 1 || key !== 'file' || !(file instanceof Blob) || !file.name
      || file.size < 1 || file.size > maxFileBytes) throw invalidFile;
  return { file: { mimeType: file.type, size: file.size } };
}

export async function readBody(request, route) {
  const contentType = request.headers['content-type'] ?? '';
  if (route.path === '/api/jobs/{jobId}/previews') return readUpload(request, contentType);
  const hasBody = Number(request.headers['content-length']) > 0 || request.headers['transfer-encoding'];
  if (!hasBody && route.path !== '/api/auth/login') return undefined;
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    throw new HttpError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Chỉ chấp nhận application/json.');
  }
  const bytes = await readBytes(request, maxJsonBytes,
    new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Nội dung JSON quá lớn.'));
  try {
    return JSON.parse(bytes.toString('utf8'));
  } catch {
    throw new HttpError(400, 'INVALID_JSON', 'Nội dung JSON không hợp lệ.');
  }
}
