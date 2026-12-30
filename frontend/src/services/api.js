const apiOrigin = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function apiUrl(path) {
  return `${apiOrigin}/api${path}`;
}

async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');

  const response = await fetch(apiUrl(path), {
    ...options,
    headers,
    credentials: 'include'
  });
  const text = await response.text();
  let payload = {};

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      throw new Error('El backend devolvió una respuesta que no es JSON');
    }
  }

  if (!response.ok) {
    throw new ApiError(payload.message || 'No se pudo completar la solicitud', response.status);
  }
  return payload;
}

export const authApi = {
  me: () => request('/auth/me'),
  providers: () => request('/auth/providers'),
  login: (credentials) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  }),
  register: (details) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(details)
  }),
  logout: () => request('/auth/logout', { method: 'POST' })
};

export const requestsApi = {
  create: (details) => request('/requests', {
    method: 'POST',
    body: JSON.stringify(details)
  }),
  list: (page = 1, limit = 50) => request(`/requests?page=${page}&limit=${limit}`),
  update: (requestId, details) => request(`/requests/${encodeURIComponent(requestId)}`, {
    method: 'PATCH',
    body: JSON.stringify(details)
  })
};

export const usersApi = {
  list: (search = '', page = 1, limit = 50) => request(
    `/users?page=${page}&limit=${limit}${search ? `&search=${encodeURIComponent(search)}` : ''}`
  ),
  update: (userId, details) => request(`/users/${encodeURIComponent(userId)}`, {
    method: 'PATCH',
    body: JSON.stringify(details)
  })
};

export const supportChatApi = {
  mine: () => request('/chat/mine'),
  sendMine: (message) => request('/chat/mine/messages', {
    method: 'POST',
    body: JSON.stringify({ message })
  }),
  conversations: (page = 1, limit = 50) => request(`/chat/conversations?page=${page}&limit=${limit}`),
  conversation: (conversationId) => request(`/chat/conversations/${encodeURIComponent(conversationId)}`),
  sendAdmin: (conversationId, message) => request(`/chat/conversations/${encodeURIComponent(conversationId)}/messages`, {
    method: 'POST',
    body: JSON.stringify({ message })
  }),
  updateConversation: (conversationId, status) => request(`/chat/conversations/${encodeURIComponent(conversationId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  })
};

export const prototypesApi = {
  list: () => request('/prototypes'),
  create: (details) => request('/prototypes', {
    method: 'POST',
    body: JSON.stringify(details)
  }),
  get: (prototypeId) => request(`/prototypes/${encodeURIComponent(prototypeId)}`),
  saveHtml: (prototypeId, details) => request(`/prototypes/${encodeURIComponent(prototypeId)}/html`, {
    method: 'PUT',
    body: JSON.stringify(details)
  })
};

export const aiApi = {
  chat: (details) => request('/ai/chat', {
    method: 'POST',
    body: JSON.stringify(details)
  }),
  getConversation: (prototypeId) => request(`/ai/conversations/${encodeURIComponent(prototypeId)}`)
};
