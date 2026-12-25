let issue = null;
let observed = 0;
const listeners = new Set();

export function observeApi(request, nextIssue) {
  if (request < observed) return;
  observed = request;
  if (nextIssue === issue) return;
  issue = nextIssue;
  listeners.forEach((listener) => listener());
}

export const getApiIssue = () => issue;
export function subscribeApiIssue(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
