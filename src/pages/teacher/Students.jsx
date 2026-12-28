import { useEffect, useRef, useState } from 'react';
import { request } from '../../api/client';
import Navbar from '../../components/Navbar';

const SUBJ_OPTIONS = [
  { name: '语文', value: 'chinese' }, { name: '数学', value: 'math' }, { name: '英语', value: 'english' },
];

export default function Students() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('');
  const [subjects, setSubjects] = useState(['chinese', 'math', 'english']);
  const [revealed, setRevealed] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const startX = useRef(0);

  const load = () => request('/students').then(setStudents).catch(() => setStudents([]));
  useEffect(() => { load(); }, []);
  const toggleSubject = (v) => setSubjects((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]));
  const add = async () => {
    if (!name) return alert('请输入姓名');
    if (!subjects.length) return alert('请至少选择一个科目');
    try {
      await request('/students', { method: 'POST', body: { name, grade, classId: 1, subjects } });
      setName(''); setGrade(''); setSubjects(['chinese', 'math', 'english']); load(); alert('已添加');
    } catch (e) { alert(e.message); }
  };
  const doDelete = async () => {
    try { await request('/students/' + confirming.id, { method: 'DELETE' }); setConfirming(null); setRevealed(null); load(); } catch (e) { alert(e.message); }
  };

  return (
    <div className="page canvas-bg">
      <Navbar title="学生管理" />
      <div className="scroll">
        <div className="sec" style={{ marginTop: 6 }}>添加学生</div>
        <div className="card" style={{ padding: 16 }}>
          <div className="qinput-wrap"><input className="qinput" style={{ paddingRight: 20 }} placeholder="姓名" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="qinput-wrap"><input className="qinput" style={{ paddingRight: 20 }} placeholder="年级（如 三年级）" value={grade} onChange={(e) => setGrade(e.target.value)} /></div>
          <div style={{ fontSize: 13, color: 'var(--txt-2)', margin: '8px 0 6px' }}>科目（可多选）</div>
          <div>{SUBJ_OPTIONS.map((s) => <span key={s.value} className={'chip ' + (subjects.includes(s.value) ? 'on' : '')} onClick={() => toggleSubject(s.value)}>{s.name}</span>)}</div>
          <button className="pill p" style={{ marginTop: 16 }} onClick={add}>添加学生</button>
        </div>
        <div className="sec">班级学生（3班）· 右划删除</div>
        {students.map((s) => (
          <div key={s.id} className="swipe-wrap"
            onTouchStart={(e) => { startX.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - startX.current; setRevealed(dx < -50 ? s.id : (revealed === s.id ? null : revealed)); }}>
            <div className="row" style={{ cursor: 'default' }}>
              <div className="ava b" style={{ width: 36, height: 36, borderRadius: 10, fontSize: 13 }}>{s.name[0]}</div>
              <div style={{ flex: 1 }}><div className="t1">{s.name}</div><div className="t2">{s.grade || '三年级'} · 语文/数学/英语</div></div>
            </div>
            <div className={'del ' + (revealed === s.id ? 'show' : '')} onClick={() => setConfirming(s)}>删除</div>
          </div>
        ))}
      </div>
      {confirming && (
        <div className="overlay" style={{ alignItems: 'center' }}>
          <div className="sheet" style={{ borderRadius: 16, maxWidth: 320 }}>
            <div style={{ fontWeight: 700, fontSize: 17, textAlign: 'center' }}>删除学生</div>
            <div className="t2" style={{ textAlign: 'center', margin: '12px 0 20px' }}>确定删除「{confirming.name}」吗？删除后不可恢复。</div>
            <div className="row" style={{ padding: 0, gap: 10 }}>
              <button className="pill s" style={{ flex: 1 }} onClick={() => setConfirming(null)}>取消</button>
              <button className="pill" style={{ flex: 1, background: 'var(--danger)', color: '#fff' }} onClick={doDelete}>删除</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
