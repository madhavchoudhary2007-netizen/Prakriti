const API_BASE = '/api';

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Plants
  getPlants: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/plants?${qs}`);
  },
  getPlant: (id) => request(`/plants/${id}`),
  getFamilies: () => request('/plants/families'),
  searchByAilment: (ailment) => request(`/plants/search/ailment/${encodeURIComponent(ailment)}`),

  // Chat
  sendMessage: (message, context = {}) =>
    request('/chat', {
      method: 'POST',
      body: JSON.stringify({ message, context }),
    }),
  getSuggestions: () => request('/chat/suggestions'),
};
