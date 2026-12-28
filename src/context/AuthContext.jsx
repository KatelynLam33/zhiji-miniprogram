import { createContext, useContext, useState } from 'react';
import { logout as doLogout } from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => ({
    id: Number(localStorage.getItem('uid')) || 0,
    role: localStorage.getItem('role') || '',
    username: localStorage.getItem('username') || '',
  }));
  const loginUser = (res) => setUser({ id: res.id, role: res.role, username: res.username });
  const logoutUser = () => { doLogout(); setUser({ id: 0, role: '', username: '' }); };
  return <AuthContext.Provider value={{ user, loginUser, logoutUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
