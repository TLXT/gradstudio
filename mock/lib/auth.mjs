export const tokenFor = (user) => `token-${user.id}`;

export function publicUser({ id, name, email, role }) {
  return { id, name, email, role };
}

export function userFromBearer(state, authorization) {
  if (typeof authorization !== 'string') return null;
  const match = authorization.match(/^Bearer\s+(\S+)$/i);
  return match ? (state.users.find((user) => tokenFor(user) === match[1]) ?? null) : null;
}
