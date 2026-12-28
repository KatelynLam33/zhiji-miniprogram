import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { request } from '../../api/client';
import Navbar from '../../components/Navbar';

// ISO 日期 → 中文短格式（与小程序端一致）
const fmt = (d) => { const t = new Date(d); return isNaN(t) ? d : (t.getMonth() + 1) + '月' + t.getDate() + '日'; };

export default function ReviewList() {
  const [reports, setReports] = useState([]);
  const navigate = useNavigate();
  useEffect(() => { request('/internal/reports').then(setReports).catch(() => setReports([])); }, []);

  const pending = reports.filter((r) => r.status !== 'approved');
  const approved = reports.filter((r) => r.status === 'approved');
  // 待审核按班级分组
  const byClass = pending.reduce((m, r) => { (m[r.clazz] = m[r.clazz] || []).push(r); return m; }, {});
  const classes = Object.keys(byClass).sort((a, b) => parseInt(a) - parseInt(b));

  const Row = ({ r, done }) => (
    <div className="row" onClick={() => navigate('/admin/review-detail/' + r.id)}>
      <div className={done ? 'ava m' : 'ava b'}>{(r.name || '周')[0]}</div>
      <div style={{ flex: 1 }}><div className="t1">{r.name}</div><div className="t2">{fmt(r.week_start)} 至 {fmt(r.week_end)}</div></div>
      <span className={'bdg ' + (done ? 'good' : 'warn')}>{done ? '已审核' : '待审核'}</span>
    </div>
  );

  return (
    <div className="page canvas-bg">
      <Navbar title="周报审核" />
      <div className="scroll">
        <div className="sec" style={{ marginTop: 6 }}>待审核 · {pending.length} 份</div>
        {pending.length === 0 && <div className="card"><div className="row" style={{ cursor: 'default' }}><div className="t2">没有待审核的周报</div></div></div>}
        {classes.map((c) => (
          <div key={c}>
            <div className="sec" style={{ margin: '12px 4px 8px' }}>{c}</div>
            <div className="card">{byClass[c].map((r) => <Row key={r.id} r={r} done={false} />)}</div>
          </div>
        ))}
        <div className="sec">已审核 · {approved.length} 份</div>
        <div className="card">
          {approved.length === 0 && <div className="row" style={{ cursor: 'default' }}><div className="t2">暂无已审核的周报</div></div>}
          {approved.map((r) => <Row key={r.id} r={r} done={true} />)}
        </div>
      </div>
    </div>
  );
}
