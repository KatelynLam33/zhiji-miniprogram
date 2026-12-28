import { isPreview, mockRequest } from './mock';

const BASE = '/api';  // vite 代理到后端

async function request(path, { method = 'GET', body, auth = true } = {}) {
  if (isPreview()) {
    return Promise.resolve(mockRequest(path, { method, body }));
  }
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (auth && token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || (res.status + ' ' + res.statusText));
  }
  return res.status === 204 ? null : res.json();
}

export { request, BASE };
