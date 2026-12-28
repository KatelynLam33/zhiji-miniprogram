import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { request } from '../../api/client';
import Navbar from '../../components/Navbar';

export default function Calibration() {
  const [stats, setStats] = useState(null);
  const navigate = useNavigate();
  useEffect(() => { request('/admin/calibration').then(setStats).catch(() => {}); }, []);
  return (
    <div className="page canvas-bg">
      <Navbar title="交叉校准" />
      <div className="scroll">
        <div className="card" style={{ padding: 20, marginTop: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontSize: 14, color: 'var(--txt-2)' }}>本周主标签一致率</span>
            <span className="big" style={{ color: 'var(--brand)' }}>{stats ? stats.rate + '%' : '—'}</span>
          </div>
          <div className="prog" style={{ marginTop: 16 }}><div style={{ width: (stats?.rate || 0) + '%' }} /></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: 'var(--txt-3)' }}><span>目标 ≥ 80%</span><span>抽检 {stats?.total || 0} / 已标 {stats?.consistent || 0}</span></div>
        </div>
        <div className="sec">待复核 · 独立标注</div>
        <div className="card">
          <div className="row" onClick={() => navigate('/admin/annotate')}><div className="tile b" style={{ fontSize: 13 }}>#1042</div><div style={{ flex: 1 }}><div className="t1">李思琪</div><div className="t2">原标：进位与退位，复核：进位与退位</div></div><span className="bdg good">一致</span></div>
          <div className="row" onClick={() => navigate('/admin/annotate')}><div className="tile l" style={{ fontSize: 13 }}>#1045</div><div style={{ flex: 1 }}><div className="t1">王梓辰</div><div className="t2">原标：字词书写，复核：词语理解</div></div><span className="bdg warn">不一致</span></div>
        </div>
        <button className="pill p" style={{ marginTop: 20 }} onClick={() => navigate('/admin/annotate')}>开始独立标注</button>
      </div>
    </div>
  );
}
