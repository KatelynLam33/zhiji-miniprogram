import { request } from './client';

export async function login(username, password) {
  const res = await request('/auth/login', { method: 'POST', body: { username, password }, auth: false });
  localStorage.setItem('token', res.token);
  localStorage.setItem('role', res.role);
  localStorage.setItem('username', res.username);
  localStorage.setItem('uid', res.id);
  return res;
}

export function logout() {
  ['token', 'role', 'username', 'uid'].forEach((k) => localStorage.removeItem(k));
}
