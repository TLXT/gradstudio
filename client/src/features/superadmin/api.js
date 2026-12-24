export function createSuperadminApi(request) {
  return {
    read: request,
    createAdmin: (body) => request('/api/admins', { method: 'POST', body }),
    updateSettings: (body) => request('/api/settings', { method: 'PUT', body }),
  };
}
