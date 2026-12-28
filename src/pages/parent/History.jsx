import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';

export default function History() {
  const navigate = useNavigate();
  const weeks = ['10月27日至11月2日', '10月20日至10月26日', '10月13日至10月19日'];
  return (
    <div className="page canvas-bg">
      <Navbar title="历史记录" />
      <div className="scroll">
        <div className="card" style={{ marginTop: 8 }}>
          {weeks.map((w) => (
            <div key={w} className="row" onClick={() => navigate('/parent/report/1')}>
              <div style={{ flex: 1 }}><div className="t1">{w}</div><div className="t2">本周记录 · 数学</div></div>
              <span className="link">›</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
