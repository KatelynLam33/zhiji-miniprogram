import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { request } from '../../api/client';
import { SUBJ, SUBJ_ORDER } from '../../api/constants';
import Navbar from '../../components/Navbar';

function downloadImage(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function InlineEntryForm({ studentId, subject, onSaved }) {
  const [tags, setTags] = useState({ knowledge: [], reason: [], habit: [] });
  const [primary, setPrimary] = useState([]);
  const [reason, setReason] = useState([]);
  const [habit, setHabit] = useState([]);
  const [action, setAction] = useState('');
  const [date] = useState(new Date().toISOString().slice(0, 10));

  useEffect(() => {
    setPrimary([]); setReason([]); setHabit([]);
    request('/tags?subject=' + subject).then((rows) => {
      setTags({
        knowledge: rows.filter((tag) => tag.dimension === 'knowledge'),
        reason: rows.filter((tag) => tag.dimension === 'reason'),
        habit: rows.filter((tag) => tag.dimension === 'habit'),
      });
    }).catch(() => {});
  }, [subject]);

  const toggle = (setter, id) => setter((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  const save = async () => {
    if (!primary.length || !reason.length) return alert('请至少选择一个主标签和错因');
    try {
      for (const primaryTagId of primary) {
        await request('/error-records', {
          method: 'POST',
          body: {
            studentId: Number(studentId), recordDate: date, subject, primaryTagId,
            reasonTagId: reason[0], habitTagId: habit[0] || null, actionText: action,
          },
        });
      }
      alert('已保存，计入该学生周报');
      onSaved && onSaved();
    } catch (e) { alert(e.message); }
  };

  const renderTags = (dimension, selected, setter) => (
    <div>{tags[dimension].map((tag) => (
      <span key={tag.id} className={'chip ' + (selected.includes(tag.id) ? 'on' : '')} onClick={() => toggle(setter, tag.id)}>{tag.tag_name}</span>
    ))}</div>
  );

  return (
    <div style={{ borderTop: '1px dashed var(--border)', padding: '12px 14px 16px' }}>
      <div className="sec" style={{ marginTop: 0 }}>主标签 · 多选（必选）</div>
      {renderTags('knowledge', primary, setPrimary)}
      <div className="sec">错因 · 多选（必选，保存取首项）</div>
      {renderTags('reason', reason, setReason)}
      <div className="sec">习惯 · 多选（可选，保存取首项）</div>
      {renderTags('habit', habit, setHabit)}
      <div className="sec">教师工作 · 80 字内</div>
      <textarea className="field" maxLength={80} value={action} onChange={(event) => setAction(event.target.value)} placeholder="描述老师做了什么…" />
      <button className="pill p sm" style={{ marginTop: 12 }} onClick={save}>保存记录</button>
    </div>
  );
}

export default function StudentPhotos() {
  const { id } = useParams();
  const navigate = useNavigate();
  const studentId = Number(id);
  const [name, setName] = useState('');
  const [groups, setGroups] = useState([]);
  const [fwd, setFwd] = useState(null);
  const [entryFor, setEntryFor] = useState(null);
  const [photoAction, setPhotoAction] = useState(null);

  const load = () => {
    request('/teacher/weekly-reports/' + studentId + '/days').then((res) => {
      if (res.name) setName(res.name);
    }).catch(() => {});
    request('/students/' + studentId + '/photos').then((rows) => {
      const map = {};
      rows.forEach((photo) => {
        const item = { ...photo, displayUrl: photo.url || photo.raw_url || photo.rawUrl || '' };
        (map[photo.subject] = map[photo.subject] || []).push(item);
      });
      setGroups(SUBJ_ORDER.map((subject) => ({ subject, name: SUBJ[subject], photos: map[subject] || [] })));
    }).catch(() => setGroups([]));
  };
  useEffect(load, [studentId]);

  const forwardUrls = () => {
    const group = groups.find((item) => item.name === fwd);
    return group ? group.photos.map((photo) => photo.displayUrl).filter(Boolean) : [];
  };

  const forwardSingle = () => {
    const urls = forwardUrls();
    if (!urls.length) return alert('该学科暂无作业照片');
    urls.forEach((url, index) => downloadImage(url, name + '_' + fwd + '_' + (index + 1) + '.png'));
    setFwd(null);
    alert('作业图片已保存，可分别转发');
  };

  const forwardMerged = async () => {
    const urls = forwardUrls();
    if (!urls.length) return alert('该学科暂无作业照片');
    const images = await Promise.all(urls.map((url) => new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = url;
    })));
    const canvas = document.createElement('canvas');
    canvas.width = 750;
    canvas.height = 220 + Math.ceil(images.length / 3) * 230;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#4255FF';
    ctx.fillRect(0, 0, 750, 10);
    ctx.fillStyle = '#1A1D2E';
    ctx.font = '700 34px sans-serif';
    ctx.fillText(name + ' · ' + fwd + '作业照片', 36, 72);
    images.forEach((image, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const x = 36 + col * 230;
      const y = 116 + row * 230;
      const scale = Math.max(210 / image.width, 200 / image.height);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, y, 210, 200, 16);
      ctx.clip();
      ctx.drawImage(image, x + (210 - image.width * scale) / 2, y + (200 - image.height * scale) / 2, image.width * scale, image.height * scale);
      ctx.restore();
    });
    downloadImage(canvas.toDataURL('image/png'), name + '_' + fwd + '_合并海报.png');
    setFwd(null);
    alert('合并海报已保存，可转发至家长群');
  };

  const deletePhoto = async () => {
    if (!photoAction) return;
    try {
      await request('/students/' + studentId + '/photos/' + photoAction.id, { method: 'DELETE' });
      setPhotoAction(null);
      load();
      alert('已删除');
    } catch (e) { alert(e.message); }
  };

  return (
    <div className="page canvas-bg">
      <Navbar title="作业照片记录" />
      <div className="scroll">
        <div className="row" style={{ padding: '6px 4px 12px', cursor: 'default' }}>
          <div className="ava m" style={{ width: 38, height: 38, borderRadius: 12, fontSize: 14 }}>{name[0] || '生'}</div>
          <div style={{ flex: 1 }}><div className="t1">{name || '学生'}</div><div className="t2">三年级 · 3班</div></div>
        </div>
        {groups.map((group) => (
          <div key={group.subject} className="card row" style={{ marginTop: 12, overflow: 'hidden', padding: 0, display: 'block' }}>
            <div style={{ display: 'flex', alignItems: 'center', padding: '12px 14px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', flex: 'none' }}>{group.name}</span>
              <span style={{ marginLeft: 8, whiteSpace: 'nowrap', flex: 'none' }} className={'bdg ' + (group.photos.length ? 'good' : '')}>{group.photos.length ? '已录' : '未录'}</span>
              <span style={{ marginLeft: 16, color: 'var(--brand)', cursor: 'pointer', display: 'inline-flex', flex: 'none' }} onClick={() => setFwd(group.name)} title="转发">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7"/><path d="M16 6l-4-4-4 4M12 2v13"/></svg>
              </span>
            </div>
            <div style={{ padding: '12px 14px', display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
              {group.photos.length ? group.photos.map((photo) => (
                <img key={photo.id} className="photo" style={{ width: '100%', objectFit: 'cover', cursor: 'pointer' }} src={photo.displayUrl} alt={group.name + '作业'} onClick={() => setPhotoAction(photo)} />
              )) : (
                <div className="photo" style={{ gridColumn: '1/-1', background: 'transparent', border: '1.5px dashed var(--border)', cursor: 'pointer' }} onClick={() => navigate('/teacher/camera')}>暂无作业照片 · 点击拍照</div>
              )}
            </div>
            <div style={{ padding: '0 14px 12px' }}>
              <button className={'pill sm ' + (entryFor === group.subject ? 's' : 'p')} onClick={() => setEntryFor(entryFor === group.subject ? null : group.subject)}>
                {entryFor === group.subject ? '收起录入' : '录入' + group.name + '错题'}
              </button>
            </div>
            {entryFor === group.subject && <InlineEntryForm studentId={studentId} subject={group.subject} onSaved={() => { setEntryFor(null); load(); }} />}
          </div>
        ))}
      </div>

      {fwd && (
        <div className="overlay"><div className="sheet">
          <div className="sh-t">转发 {fwd} 作业照片</div>
          <button className="pill p" style={{ margin: '8px 0' }} onClick={forwardSingle}>逐个转发</button>
          <button className="pill s" style={{ margin: '8px 0' }} onClick={forwardMerged}>合并转发</button>
          <button className="pill" style={{ margin: '8px 0', background: 'var(--canvas)', color: 'var(--txt-2)' }} onClick={() => setFwd(null)}>取消</button>
        </div></div>
      )}
      {photoAction && (
        <div className="overlay"><div className="sheet">
          <div className="sh-t">作业照片</div>
          <img src={photoAction.displayUrl} alt="作业原图" style={{ width: '100%', maxHeight: 320, objectFit: 'contain', borderRadius: 12, marginBottom: 12 }} />
          <button className="pill p" style={{ margin: '8px 0' }} onClick={() => { setPhotoAction(null); navigate('/teacher/camera'); }}>重新录入</button>
          <button className="pill" style={{ margin: '8px 0', background: 'var(--danger)', color: '#fff' }} onClick={deletePhoto}>删除照片</button>
          <button className="pill s" style={{ margin: '8px 0' }} onClick={() => setPhotoAction(null)}>返回</button>
        </div></div>
      )}
    </div>
  );
}
