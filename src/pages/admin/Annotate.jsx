import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { request } from '../../api/client';
import Navbar from '../../components/Navbar';

const CONCLUSIONS = ['与原标一致', '与原标不一致'];

export default function Annotate() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const recordId = Number(params.get('recordId')) || 0;
  const studentId = Number(params.get('studentId')) || 0;
  const subject = params.get('subject') || 'chinese';
  const name = params.get('name') || '学生';
  const originalTag = params.get('tag') || '';
  const originalTagId = Number(params.get('tagId')) || 0;
  const recordDate = (params.get('date') || '').slice(0, 10);
  const [tags, setTags] = useState([]);
  const [tagId, setTagId] = useState(0);
  const [conclusion, setConclusion] = useState('');
  const [photos, setPhotos] = useState([]);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    request('/tags?subject=' + subject).then((rows) => {
      const knowledge = rows.filter((tag) => tag.dimension === 'knowledge');
      setTags(knowledge);
      if (knowledge.length) setTagId(knowledge[0].id);
    }).catch(() => {});
    request('/students/' + studentId + '/photos').then((rows) => {
      setPhotos(rows.filter((photo) => photo.subject === subject && (!recordDate || (photo.shootDate || '').slice(0, 10) === recordDate)));
    }).catch(() => setPhotos([]));
  }, [studentId, subject, recordDate]);

  const submit = async () => {
    if (!tagId) return alert('请选择复核标签');
    if (!conclusion) return alert('请选择结论');
    try {
      await request('/admin/calibration', {
        method: 'POST',
        body: {
          errorRecordId: recordId,
          reviewerId: 2,
          originalTagId,
          reviewedTagId: tagId,
          isConsistent: conclusion === '与原标一致',
        },
      });
      alert('标注已提交');
      navigate('/admin/calibration');
    } catch (e) { alert(e.message); }
  };

  return (
    <div className="page canvas-bg">
      <Navbar title="独立标注" />
      <div className="scroll">
        <div className="row" style={{ padding: '6px 4px 12px', cursor: 'default' }}>
          <div className="ava l" style={{ width: 38, height: 38, borderRadius: 12, fontSize: 13 }}>{name[0] || '生'}</div>
          <div style={{ flex: 1 }}><div className="t1">{name}</div><div className="t2">原标：{originalTag} · {recordDate}</div></div>
        </div>

        <div className="sec" style={{ marginTop: 0 }}>作业图记录</div>
        {photos.length ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
            {photos.map((photo) => (
              <img key={photo.id} className="photo" style={{ width: '100%', objectFit: 'cover', cursor: 'pointer' }} src={photo.url || photo.raw_url || photo.rawUrl || ''} alt="待复核作业" onClick={() => setPreview(photo.url || photo.raw_url || photo.rawUrl || '')} />
            ))}
          </div>
        ) : <div className="t2" style={{ padding: '6px 2px' }}>该记录暂无作业图</div>}

        <div className="sec">复核标签（独立选择 · 与标签字典同步）</div>
        <div>{tags.map((tag) => <span key={tag.id} className={'chip ' + (tagId === tag.id ? 'on' : '')} onClick={() => setTagId(tag.id)}>{tag.tag_name}</span>)}</div>
        <div className="sec">结论</div>
        <div>{CONCLUSIONS.map((item) => <span key={item} className={'chip ' + (conclusion === item ? 'on' : '')} onClick={() => setConclusion(item)}>{item}</span>)}</div>
        <button className="pill p" style={{ marginTop: 20 }} onClick={submit}>提交标注</button>
      </div>
      {preview && (
        <div className="overlay" onClick={() => setPreview('')}><div className="sheet" style={{ background: 'transparent', boxShadow: 'none' }} onClick={(event) => event.stopPropagation()}>
          <img src={preview} alt="作业大图" style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain', borderRadius: 12 }} />
          <button className="pill s" style={{ marginTop: 12 }} onClick={() => setPreview('')}>关闭</button>
        </div></div>
      )}
    </div>
  );
}
