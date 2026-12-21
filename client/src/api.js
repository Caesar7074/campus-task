async function request(path = '', options = {}) {
  const response = await fetch('/api/assignments' + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  if (response.status === 204) return;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || 'Request failed. Please try again.');
    error.fields = data?.fields || {};
    throw error;
  }
  if (data === null) throw new Error('The server returned an invalid response.');
  return data;
}

export const api = {
  list: () => request(),
  create: body => request('', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request('/' + id, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: id => request('/' + id, { method: 'DELETE' })
};
