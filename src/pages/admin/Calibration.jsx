import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { request } from '../../api/client';
import Navbar from '../../components/Navbar';

export default function Calibration() {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [reviewed, setReviewed] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    request('/admin/calibration').then(setStats).catch(() => {});
    request('/admin/calibration/pending').then(setPending).catch(() => setPending([]));
    request('/admin/calibration/reviewed').then(setReviewed).catch(() => setReviewed([]));
  }, []);

  const goAnnotate = (record) => {
    const target = record || pending[0];
    if (!target) return alert('暂无待复核记录');
    const query = new URLSearchParams({
      recordId: String(target.id),
      studentId: String(target.studentId),
      subject: target.subject,
      name: target.name,
      tag: target.primaryTagName || '',
      tagId: String(target.primaryTagId || 0),
      date: target.recordDate || '',
    });
    navigate('/admin/annotate?' + query.toString());
  };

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
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 12 }}>
            <span style={{ color: 'var(--tile-green)' }}>一致 {stats?.consistent || 0} 条 · {stats?.rate || 0}%</span>
            <span style={{ color: 'var(--warm)' }}>不一致 {stats ? stats.total - stats.consistent : 0} 条 · {stats?.total ? 100 - stats.rate : 0}%</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--txt-3)', marginTop: 8 }}>已复核 {stats?.total || 0} 条 · 目标一致率 ≥ 80%</div>
        </div>

        <div className="sec">待复核 · {pending.length} 条</div>
        <div className="card" style={{ padding: 0 }}>
          {pending.length === 0 && <div className="row" style={{ cursor: 'default' }}><div className="t2">暂无待复核记录</div></div>}
          {pending.map((record) => (
            <div key={record.id} className="row" onClick={() => goAnnotate(record)}>
              <div className="ava b">{record.ch || record.name[0]}</div>
              <div style={{ flex: 1 }}><div className="t1">{record.name}</div><div className="t2">原标：{record.primaryTagName}</div></div>
              <span className="bdg warn">待复核</span>
            </div>
          ))}
        </div>

        <div className="sec">已复核 · {reviewed.length} 条</div>
        <div className="card" style={{ padding: 0 }}>
          {reviewed.length === 0 && <div className="row" style={{ cursor: 'default' }}><div className="t2">暂无已复核记录</div></div>}
          {reviewed.map((record) => (
            <div key={record.id} className="row" style={{ cursor: 'default' }}>
              <div className="ava m">{record.ch || record.name[0]}</div>
              <div style={{ flex: 1 }}><div className="t1">{record.name}</div><div className="t2">原标：{record.originalTag}，复核：{record.reviewedTag}</div></div>
              <span className={'bdg ' + (record.isConsistent ? 'good' : 'warn')}>{record.isConsistent ? '一致' : '不一致'}</span>
            </div>
          ))}
        </div>
        <button className="pill p" style={{ marginTop: 20 }} onClick={() => goAnnotate()}>开始独立标注</button>
      </div>
    </div>
  );
}
