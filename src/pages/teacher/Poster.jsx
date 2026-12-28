import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';

export default function Poster() {
  const navigate = useNavigate();
  return (
    <div className="page white-bg">
      <Navbar title="海报预览" />
      <div className="scroll">
        <div className="card" style={{ marginTop: 8, overflow: 'hidden', borderRadius: 20, padding: 0 }}>
          <div style={{ padding: 16, borderTop: '4px solid var(--brand)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="ava b" style={{ width: 40, height: 40, borderRadius: 12 }}>琪</div>
            <div style={{ flex: 1 }}><div className="t1">李思琪</div><div className="t2">三年级 / 数学</div></div>
            <div style={{ fontSize: 13, color: 'var(--txt-2)' }}>11月5日</div>
          </div>
          <div style={{ padding: '0 16px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--success)', display: 'grid', placeItems: 'center', color: '#fff' }}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l5 5L20 6"/></svg></span>
              <span className="t1">今日作业已完成打卡</span>
              <span className="bdg good" style={{ marginLeft: 'auto' }}>已打卡</span>
            </div>
            <div style={{ height: 120, borderRadius: 12, background: 'var(--input-bg)', display: 'grid', placeItems: 'center', color: 'var(--txt-3)' }}>作业图</div>
            <div style={{ marginTop: 12, padding: 12, background: 'var(--soft)', borderRadius: 10, fontSize: 13 }}>今日完成 12 道口算与 6 道竖式，书写工整。</div>
          </div>
        </div>
        <button className="pill p" style={{ marginTop: 20 }} onClick={() => alert('已转发到家长群')}>转发到家长群</button>
        <button className="pill s" style={{ marginTop: 12 }} onClick={() => navigate('/teacher/student-photos/1')}>去录入错题</button>
      </div>
    </div>
  );
}
