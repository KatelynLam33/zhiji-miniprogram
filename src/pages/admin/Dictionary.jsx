import { useEffect, useState } from 'react';
import { request } from '../../api/client';
import { SUBJ } from '../../api/constants';
import Navbar from '../../components/Navbar';

const DIM = { knowledge: ['知识', 'k'], reason: ['错因', 'r'], habit: ['习惯', 'h'] };

export default function Dictionary() {
  const [subject, setSubject] = useState('math');
  const [tags, setTags] = useState([]);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDim, setNewDim] = useState('knowledge');

  useEffect(() => { request('/tags?subject=' + subject).then(setTags).catch(() => setTags([])); }, [subject]);

  const addTag = async () => {
    if (!newName.trim()) return alert('请填写标签名称');
    const tag = { id: Date.now(), tag_name: newName.trim(), tag_code: 'CUSTOM', dimension: newDim, definition: '' };
    try { await request('/admin/dictionaries', { method: 'POST', body: { subject, ...tag } }); } catch (e) {}
    setTags((ts) => [...ts, tag]);
    setAdding(false); setNewName(''); setNewDim('knowledge');
  };

  return (
    <div className="page canvas-bg">
      <Navbar title="标签字典" />
      <div className="scroll">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '8px 0 14px' }}>
          <div className="seg" style={{ flex: 1 }}>
            {['math', 'chinese', 'english'].map((s) => <div key={s} className={subject === s ? 'on' : ''} onClick={() => setSubject(s)}>{SUBJ[s]}</div>)}
          </div>
          <span className="bdg k">V1.0 已冻结</span>
        </div>
        <div className="card">
          {tags.map((t) => (
            <div key={t.id} className="row" style={{ cursor: 'default' }}>
              <div style={{ flex: 1 }}><div className="t1">{t.tag_name}</div><div className="t2">{t.tag_code} {t.definition || ''}</div></div>
              <span className={'bdg ' + DIM[t.dimension][1]}>{DIM[t.dimension][0]}</span>
            </div>
          ))}
        </div>
        <button className="pill p" style={{ marginTop: 16 }} onClick={() => setAdding(true)}>追加标签</button>
      </div>
      {adding && (
        <div className="overlay"><div className="sheet" style={{ textAlign: 'left' }}>
          <div className="sh-t">追加{SUBJ[subject]}标签</div>
          <div className="t2" style={{ marginBottom: 6 }}>标签名称</div>
          <div className="qinput-wrap"><input className="qinput" style={{ paddingRight: 20 }} placeholder="请输入标签名称" value={newName} onChange={(e) => setNewName(e.target.value)} /></div>
          <div className="t2" style={{ marginBottom: 6 }}>维度</div>
          <div style={{ marginBottom: 8 }}>
            {Object.keys(DIM).map((d) => <span key={d} className={'chip ' + (newDim === d ? 'on' : '')} onClick={() => setNewDim(d)}>{DIM[d][0]}</span>)}
          </div>
          <button className="pill p" style={{ margin: '8px 0' }} onClick={addTag}>追加</button>
          <button className="pill" style={{ margin: '8px 0', background: 'var(--canvas)', color: 'var(--txt-2)' }} onClick={() => setAdding(false)}>取消</button>
        </div></div>
      )}
    </div>
  );
}
