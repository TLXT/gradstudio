import { api, ApiError } from '../../api/client.js';
export async function getCatalogue(signal) {
  const data = await api.request('/api/catalogue', { signal });
  if (!data?.studio || !Array.isArray(data.services) || !Array.isArray(data.photos)) {
    throw new ApiError('Chưa đọc được danh mục dịch vụ. Vui lòng thử lại.', { status: 502, code: 'INVALID_RESPONSE' });
  }
  return data;
}
