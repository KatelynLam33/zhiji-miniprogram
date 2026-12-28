import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { request } from '../../api/client';
import Navbar from '../../components/Navbar';
import ReportSection from '../../components/ReportSection';

export default function Report() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const navigate = useNavigate();
  useEffect(() => { request('/reports/' + id + '/weekly').then(setReport).catch(() => setReport(null)); }, [id]);

  return (
    <div className="page white-bg">
      <Navbar title="本周记录" />
      <div className="scroll">
        <div style={{ textAlign: 'center', padding: '6px 0 2px' }}>
          <div className="ava b" style={{ width: 64, height: 64, borderRadius: 20, fontSize: 22, margin: '0 auto' }}>琪</div>
          <div style={{ fontSize: 20, fontWeight: 800, marginTop: 10, color: 'var(--ink)' }}>李思琪</div>
          <div style={{ fontSize: 13, color: 'var(--txt-2)', marginTop: 2 }}>11月3日至11月9日 · 数学</div>
        </div>
        {report ? (
          <>
            <div style={{ marginTop: 16 }}><ReportSection title="教师工作" body={report.action} /></div>
            <div style={{ marginTop: 12 }}><ReportSection title="学生变化" body={report.change} /></div>
            <div style={{ marginTop: 12 }}><ReportSection title="提高规划" body={report.nextStep} /></div>
          </>
        ) : (
          <div className="card" style={{ marginTop: 16 }}><div className="row" style={{ cursor: 'default' }}><div className="t2">暂无周报（老师审核发送后可见）</div></div></div>
        )}
        <button className="pill s" style={{ marginTop: 20 }} onClick={() => navigate('/parent/history')}>查看历史记录</button>
        <div style={{ textAlign: 'center', marginTop: 12 }}><span className="link" onClick={() => alert('已为你转达，老师会尽快联系你')}>有疑问，联系老师 ›</span></div>
      </div>
    </div>
  );
}
