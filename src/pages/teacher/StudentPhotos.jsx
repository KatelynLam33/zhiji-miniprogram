import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { request } from '../../api/client';
import { SUBJ, SUBJ_ORDER } from '../../api/constants';
import Navbar from '../../components/Navbar';

// 单个学科栏的内联错题录入表单（标签随学科加载）
function InlineEntryForm({ studentId, subject, onSaved }) {
  const [tags, setTags] = useState({ knowledge: [], reason: [], habit: [] });
  const [primary, setPrimary] = useState(null);
  const [reason, setReason] = useState(null);
  const [habit, setHabit] = useState([]);
  const [action, setAction] = useState('');
  const [date] = useState(new Date().toISOString().slice(0, 10));

  useEffect(() => {
    setPrimary(null); setReason(null); setHabit([]);
    request('/tags?subject=' + subject).then((rows) => {
      setTags({
        knowledge: rows.filter((t) => t.dimension === 'knowledge').slice(0, 5),
        reason: rows.filter((t) => t.dimension === 'reason'),
        habit: rows.filter((t) => t.dimension === 'habit').slice(0, 3),
      });
    }).catch(() => {});
  }, [subject]);

  const toggleHabit = (id) => setHabit((h) => (h.includes(id) ? h.filter((x) => x !== id) : [...h, id]));
  const save = async () => {
    if (!primary || !reason) return alert('请选择主标签和错因');
    try {
      await request('/error-records', { method: 'POST', body: { studentId: Number(studentId), recordDate: date, subject, primaryTagId: primary, reasonTagId: reason, habitTagId: habit[0] || null, actionText: action } });
      alert('已保存，计入该学生周报');
      onSaved && onSaved();
    } catch (e) { alert(e.message); }
  };

  return (
    <div style={{ borderTop: '1px dashed var(--border)', padding: '12px 14px 16px' }}>
      <div className="sec" style={{ marginTop: 0 }}>主标签 · 单选（必填）</div>
      <div>{tags.knowledge.map((t) => <span key={t.id} className={'chip ' + (primary === t.id ? 'on' : '')} onClick={() => setPrimary(t.id)}>{t.tag_name}</span>)}</div>
      <div className="sec">错因 · 单选（必填）</div>
      <div>{tags.reason.map((t) => <span key={t.id} className={'chip ' + (reason === t.id ? 'on' : '')} onClick={() => setReason(t.id)}>{t.tag_name}</span>)}</div>
      <div className="sec">习惯 · 可选</div>
      <div>{tags.habit.map((t) => <span key={t.id} className={'chip ' + (habit.includes(t.id) ? 'on' : '')} onClick={() => toggleHabit(t.id)}>{t.tag_name}</span>)}</div>
      <div className="sec">教师工作 · 80 字内</div>
      <textarea className="field" value={action} onChange={(e) => setAction(e.target.value)} placeholder="描述老师做了什么…" />
      <button className="pill p sm" style={{ marginTop: 12 }} onClick={save}>保存记录</button>
    </div>
  );
}

export default function StudentPhotos() {
  const { id } = useParams();
  const [name, setName] = useState('');
  const [groups, setGroups] = useState([]);
  const [fwd, setFwd] = useState(null);
  const [entryFor, setEntryFor] = useState(null); // 当前展开录入表单的学科

  const load = () => {
    request('/students').then((rows) => { const s = rows.find((r) => r.id === Number(id)); if (s) setName(s.name); }).catch(() => {});
    request('/students/' + id + '/photos').then((rows) => {
      const map = {};
      rows.forEach((p) => { (map[p.subject] = map[p.subject] || []).push(p); });
      setGroups(SUBJ_ORDER.map((sub) => ({ subject: sub, name: SUBJ[sub], photos: map[sub] || [] })));
    }).catch(() => {});
  };
  useEffect(load, [id]);

  return (
    <div className="page canvas-bg">
      <Navbar title="作业照片记录" />
      <div className="scroll">
        <div className="row" style={{ padding: '6px 4px 12px', cursor: 'default' }}>
          <div className="ava m" style={{ width: 38, height: 38, borderRadius: 12, fontSize: 14 }}>{name[0] || '生'}</div>
          <div style={{ flex: 1 }}><div className="t1">{name || '学生'}</div><div className="t2">三年级 · 3班</div></div>
        </div>
        {groups.map((g) => (
          <div key={g.subject} className="card row" style={{ marginTop: 12, overflow: 'hidden', padding: 0, display: 'block' }}>
            <div style={{ display: 'flex', alignItems: 'center', padding: '12px 14px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', flex: 'none' }}>{g.name}</span>
              <span style={{ marginLeft: 8, whiteSpace: 'nowrap', flex: 'none' }} className={'bdg ' + (g.photos.length ? 'good' : '')} >{g.photos.length ? '已录' : '未录'}</span>
              <span style={{ marginLeft: 16, color: 'var(--brand)', cursor: 'pointer', display: 'inline-flex', flex: 'none' }} onClick={() => setFwd(g.name)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7"/><path d="M16 6l-4-4-4 4M12 2v13"/></svg></span>
            </div>
            <div style={{ padding: '12px 14px', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
              {g.photos.length ? g.photos.map((p) => <div key={p.id} className="photo">作业图</div>) : <div className="photo" style={{ gridColumn: '1/-1', background: 'transparent', border: '1.5px dashed var(--border)' }}>暂无作业照片</div>}
            </div>
            {/* 错题录入入口：每个学科栏作业图下方 */}
            <div style={{ padding: '0 14px 12px' }}>
              <button
                className={'pill sm ' + (entryFor === g.subject ? 's' : 'p')}
                onClick={() => setEntryFor(entryFor === g.subject ? null : g.subject)}
              >
                {entryFor === g.subject ? '收起录入' : '录入' + g.name + '错题'}
              </button>
            </div>
            {entryFor === g.subject && (
              <InlineEntryForm studentId={id} subject={g.subject} onSaved={() => { setEntryFor(null); load(); }} />
            )}
          </div>
        ))}
      </div>
      {fwd && (
        <div className="overlay"><div className="sheet">
          <div className="sh-t">转发 {fwd} 作业照片</div>
          <button className="pill p" style={{ margin: '8px 0' }} onClick={() => setFwd(null)}>逐个转发</button>
          <button className="pill s" style={{ margin: '8px 0' }} onClick={() => setFwd(null)}>合并转发</button>
          <button className="pill" style={{ margin: '8px 0', background: 'var(--canvas)', color: 'var(--txt-2)' }} onClick={() => setFwd(null)}>取消</button>
        </div></div>
      )}
    </div>
  );
}
