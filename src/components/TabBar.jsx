import { useNavigate, useLocation } from 'react-router-dom';

const ICONS = {
  home: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>,
  camera: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8a2 2 0 012-2h2l1.5-2h7L17 6h2a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/><circle cx="12" cy="13" r="3.5"/></svg>,
  report: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/></svg>,
  user: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/></svg>,
};

const TABS = [
  { path: '/teacher/workbench', label: '工作台', icon: 'home' },
  { path: '/teacher/camera', label: '拍照', icon: 'camera' },
  { path: '/teacher/reports', label: '周报', icon: 'report' },
  { path: '/teacher/me', label: '我的', icon: 'user' },
];

export default function TabBar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <div className="tabbar">
      {TABS.map((t) => (
        <div key={t.path} className={'tab ' + (pathname === t.path ? 'on' : '')} onClick={() => navigate(t.path)}>
          <span className="t-ic">{ICONS[t.icon]}</span>
          <span>{t.label}</span>
        </div>
      ))}
    </div>
  );
}
