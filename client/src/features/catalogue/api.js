import { api } from '../../api/client.js';
import { validateCatalogue } from './model.js';
export async function getCatalogue(signal) {
  const data = await api.request('/api/catalogue', { signal });
  return validateCatalogue(data);
}
