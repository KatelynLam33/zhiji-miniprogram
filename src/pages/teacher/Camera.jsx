import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { request } from '../../api/client';
import TabBar from '../../components/TabBar';

const SUBJ_MAP = { '语文': 'chinese', '数学': 'math', '英语': 'english' };

export default function Camera() {
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState(null);
  const [showSubject, setShowSubject] = useState(false);
  const [preview, setPreview] = useState(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [askAlbum, setAskAlbum] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);
  const albumRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    request('/students').then((rows) => {
      setStudents(rows);
      if (rows.length) setStudentId(rows[0].id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraOn(true);
      } catch (e) {
        setCameraOn(false);
      }
    })();
    return () => {
      cancelled = true;
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const shoot = () => {
    if (cameraOn && videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 1080;
      canvas.height = video.videoHeight || 1440;
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
      setPreview(canvas.toDataURL('image/jpeg', 0.85));
      setShowSubject(true);
    } else if (fileRef.current) {
      fileRef.current.click();
    }
  };

  const onFile = (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
      setShowSubject(true);
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const saveToAlbum = () => {
    if (!preview) { setAskAlbum(false); return; }
    const link = document.createElement('a');
    link.href = preview;
    link.download = '作业打卡_' + new Date().toISOString().slice(0, 10) + '.jpg';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setAskAlbum(false);
  };

  const pickSubject = async (name) => {
    if (!studentId) return alert('请先选择学生');
    if (!preview) return alert('请先拍照或从相册选择照片');
    setShowSubject(false);
    const subject = SUBJ_MAP[name];
    try {
      const saved = await request('/photos', {
        method: 'POST',
        body: { studentId, subject, rawUrl: preview, shootDate: new Date().toISOString().slice(0, 10) },
      });
      const query = new URLSearchParams({ studentId: String(studentId), subject, photoId: String(saved.id) });
      navigate('/teacher/poster?' + query.toString());
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="page white-bg">
      <div className="navbar"><div className="nb" onClick={() => navigate('/teacher/workbench')}>‹ 返回</div><div className="nt">拍照打卡</div><div className="ns" /></div>
      <div className="scroll">
        <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={onFile} />
        <input ref={albumRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onFile} />
        <div style={{ height: 430, borderRadius: 16, background: 'var(--dark-surface)', marginTop: 6, overflow: 'hidden', position: 'relative' }}>
          <video ref={videoRef} playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: cameraOn ? 'block' : 'none' }} />
          {!cameraOn && (
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'var(--input-hint)', fontSize: 14, cursor: 'pointer', textAlign: 'center', padding: 24 }} onClick={shoot}>
              相机未开启（需要授权摄像头）<br />点此系统拍照
            </div>
          )}
        </div>
        <div className="sec">选择学生</div>
        {students.length === 0 && <div className="t2">暂无学生，请先到「我的 → 学生管理」添加</div>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
          {students.map((student) => (
            <span key={student.id} className={'chip ' + (studentId === student.id ? 'on' : '')} style={{ margin: 0, padding: '8px 0', textAlign: 'center' }} onClick={() => setStudentId(student.id)}>{student.name}</span>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 20, gap: 48 }}>
          <div className="tile b" style={{ borderRadius: '50%', cursor: 'pointer', opacity: preview ? 1 : 0.45 }} onClick={() => setAskAlbum(true)} title="保存到相册">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v9m0 0l-3-3m3 3l3-3"/><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>
          </div>
          <div style={{ width: 76, height: 76, borderRadius: '50%', border: '3px solid var(--brand-soft)', display: 'grid', placeItems: 'center', cursor: 'pointer' }} onClick={shoot} title="拍照">
            <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--brand)', display: 'grid', placeItems: 'center', color: '#fff' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8a2 2 0 012-2h2l1.5-2h7L17 6h2a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/><circle cx="12" cy="13" r="3.5"/></svg>
            </div>
          </div>
          <div className="tile b" style={{ borderRadius: '50%', cursor: 'pointer' }} onClick={() => albumRef.current?.click()} title="从相册选择">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
          </div>
        </div>
      </div>
      <TabBar />
      {askAlbum && (
        <div className="overlay"><div className="sheet">
          <div className="sh-t">保存到系统相册？</div>
          <div className="t2" style={{ margin: '4px 0 12px' }}>{preview ? '网页端将下载刚拍摄或选择的照片' : '当前还没有照片，请先拍照或从相册选择'}</div>
          <button className="pill p" style={{ margin: '8px 0' }} onClick={saveToAlbum}>允许并保存</button>
          <button className="pill" style={{ margin: '8px 0', background: 'var(--canvas)', color: 'var(--txt-2)' }} onClick={() => setAskAlbum(false)}>取消</button>
        </div></div>
      )}
      {showSubject && (
        <div className="overlay"><div className="sheet">
          <div className="sh-t">选择作业科目</div>
          {['语文', '数学', '英语'].map((subject) => <button key={subject} className="pill s" style={{ margin: '8px 0' }} onClick={() => pickSubject(subject)}>{subject}</button>)}
          <button className="pill" style={{ margin: '8px 0', background: 'var(--canvas)', color: 'var(--txt-2)' }} onClick={() => setShowSubject(false)}>取消</button>
        </div></div>
      )}
    </div>
  );
}
