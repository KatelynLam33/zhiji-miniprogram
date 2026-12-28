import { useNavigate } from 'react-router-dom';
export default function Workbench() {
  const navigate = useNavigate();
  return (
    <div className="page home-bg">
      <div className="scroll">
        <div style={{ padding: '8px 4px 0' }}>
          <div className="h1">工作台</div>
          <div style={{ fontSize: 13, color: 'var(--txt-2)', marginTop: 4 }}>11月5日 周三 · 管理端</div>
        </div>
        <div className="card" style={{ marginTop: 16, padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="tile b" style={{ width: 40, height: 40, borderRadius: 12 }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg></div>
            <div style={{ flex: 1 }}><div className="t1">周报审核</div><div className="t2">待审核</div></div>
          </div>
          <button className="pill p" style={{ marginTop: 16 }} onClick={() => navigate('/admin/review-list')}>去审核</button>
        </div>
        <div className="sec">管理工具</div>
        <div className="card">
          <div className="row" onClick={() => navigate('/admin/dictionary')}>
            <div className="tile l" style={{ width: 40, height: 40, borderRadius: 12 }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5a2 2 0 012-2h14v16H6a2 2 0 01-2-2V5z"/></svg></div>
            <div style={{ flex: 1 }}><div className="t1">标签字典</div><div className="t2">V1.0 已冻结</div></div>
            <span className="link">›</span>
          </div>
          <div className="row" onClick={() => navigate('/admin/calibration')}>
            <div className="tile m" style={{ width: 40, height: 40, borderRadius: 12 }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/></svg></div>
            <div style={{ flex: 1 }}><div className="t1">交叉校准</div><div className="t2">本周一致率</div></div>
            <span className="link">›</span>
          </div>
        </div>
      </div>
    </div>
  );
}
