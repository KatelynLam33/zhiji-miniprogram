import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { request } from '../../api/client';
import TabBar from '../../components/TabBar';

export default function Reports() {
  const [rows, setRows] = useState([]);
  const navigate = useNavigate();
  useEffect(() => { request('/teacher/weekly-reports').then(setRows).catch(() => setRows([])); }, []);

  return (
    <div className="page canvas-bg">
      <div className="scroll">
        <div style={{ padding: '8px 4px 0' }}>
          <div className="h1">周报</div>
          <div style={{ fontSize: 13, color: 'var(--txt-2)', marginTop: 4 }}>11月3日至11月9日 · 当天录入自动计入对应学生周报</div>
        </div>
        <div className="sec">学生周报 · {rows.length} 名</div>
        <div className="card">
          {rows.length === 0 && <div className="row" style={{ cursor: 'default' }}><div className="t2">暂无学生周报</div></div>}
          {rows.map((r) => (
            <div key={r.studentId} className="row" onClick={() => navigate('/teacher/weekly-reports/' + r.studentId)}>
              <div className="ava b">{r.name[0]}</div>
              <div style={{ flex: 1 }}>
                <div className="t1">{r.name}</div>
                <div className="t2">录入 {r.recordedDays} 天 · 照片 {r.photoCount} 张 · 错题标签 {r.tagCount} 个</div>
              </div>
              <span className={'bdg ' + (r.status === '已生成' ? 'good' : 'k')}>{r.status}</span>
            </div>
          ))}
        </div>
      </div>
      <TabBar />
    </div>
  );
}
