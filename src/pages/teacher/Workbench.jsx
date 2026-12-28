import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { request } from '../../api/client';
import { SUBJ } from '../../api/constants';
import TabBar from '../../components/TabBar';

const SUBJ_BDG = { math: 'k', chinese: 'r', english: 'h' };

export default function Workbench() {
  const [pending, setPending] = useState([]); // [{id,name,subjects:[待录学科]}]
  const [done, setDone] = useState([]);       // [{id,name,subjects:[已录学科]}]
  const [prompts, setPrompts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const rows = await request('/students');
        const p = [], d = [];
        for (const s of rows) {
          try {
            const st = await request('/students/' + s.id + '/subject-status');
            const un = st.filter((x) => !x.recorded).map((x) => x.subject);
            const ok = st.filter((x) => x.recorded).map((x) => x.subject);
            if (un.length) p.push({ id: s.id, name: s.name, subjects: un });
            if (ok.length) d.push({ id: s.id, name: s.name, subjects: ok });
          } catch (e) {}
        }
        setPending(p); setDone(d);
      } catch (e) {}
    })();
    request('/teacher/prompts').then((rows) => setPrompts(rows.filter((p) => !p.teacher_feedback))).catch(() => setPrompts([]));
  }, []);

  const feedback = async (id, v) => {
    await request('/teacher/prompts/' + id + '/feedback', { method: 'POST', body: { feedback: v } });
    setPrompts((ps) => ps.filter((p) => p.id !== id));
  };

  const StudentRow = ({ s, done }) => (
    <div className="row" onClick={() => navigate('/teacher/student-photos/' + s.id)}>
      <div className={done ? 'ava m' : 'ava b'}>{s.name[0]}</div>
      <div style={{ flex: 1 }}>
        <div className="t1">{s.name}</div>
        <div className="t2">{done ? '今日已录入' : '今日待录入'}</div>
      </div>
      {s.subjects.map((sub) => <span key={sub} className={'bdg ' + (SUBJ_BDG[sub] || 'k')}>{SUBJ[sub] || sub}</span>)}
    </div>
  );

  return (
    <div className="page home-bg">
      <div className="scroll">
        <div style={{ padding: '8px 4px 0' }}>
          <div className="h1">工作台</div>
          <div style={{ fontSize: 13, color: 'var(--txt-2)', marginTop: 4 }}>11月5日 周三 · 3班 · 记录每日 00:00 重置，当天录入自动计入学生周报</div>
        </div>
        <div className="card" style={{ marginTop: 16, padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="tile b" style={{ width: 40, height: 40, borderRadius: 12 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8a2 2 0 012-2h2l1.5-2h7L17 6h2a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/><circle cx="12" cy="13" r="3.5"/></svg>
            </div>
            <div style={{ flex: 1 }}><div className="t1">拍照打卡</div><div className="t2">拍作业，生成打卡海报发群</div></div>
          </div>
          <button className="pill p" style={{ marginTop: 16 }} onClick={() => navigate('/teacher/camera')}>拍照打卡</button>
        </div>

        <div className="sec">待录入 · {pending.length} 名学生</div>
        <div className="card">
          {pending.length === 0 && <div className="row" style={{ cursor: 'default' }}><div className="t2">全部学生今日已录入</div></div>}
          {pending.map((s) => <StudentRow key={s.id} s={s} done={false} />)}
        </div>

        <div className="sec">已录入 · {done.length} 名学生</div>
        <div className="card">
          {done.length === 0 && <div className="row" style={{ cursor: 'default' }}><div className="t2">暂无已录入学生</div></div>}
          {done.map((s) => <StudentRow key={s.id} s={s} done={true} />)}
        </div>

        <div className="sec">关注提示 · {prompts.length} 条</div>
        {prompts.map((p) => (
          <div key={p.id} className="card" style={{ padding: 16, marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="bdg warn">建议关注，请复核</span>
              <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--txt-3)' }}>今天</span>
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.6, margin: '10px 0 14px' }}>{p.message}</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="pill p sm" style={{ flex: 1 }} onClick={() => feedback(p.id, 'handled')}>已关注</button>
              <button className="pill s sm" style={{ flex: 1 }} onClick={() => feedback(p.id, 'ignored')}>忽略</button>
              <button className="pill s sm" style={{ flex: 1 }} onClick={() => feedback(p.id, 'inaccurate')}>不准确</button>
            </div>
          </div>
        ))}
      </div>
      <TabBar />
    </div>
  );
}
