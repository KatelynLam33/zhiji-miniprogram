import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { request } from '../../api/client';
import TabBar from '../../components/TabBar';

const SUBJ_MAP = { '语文': 'chinese', '数学': 'math', '英语': 'english' };

export default function Camera() {
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState(null);
  const [showSubject, setShowSubject] = useState(false);
  const [preview, setPreview] = useState(null);       // 拍下的照片 dataURL
  const [cameraOn, setCameraOn] = useState(false);    // 相机是否已开启
  const [flashOn, setFlashOn] = useState(false);
  const [flashSupported, setFlashSupported] = useState(false);
  const [askAlbum, setAskAlbum] = useState(false);    // 相册授权确认框
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    request('/students').then((rows) => { setStudents(rows); if (rows.length) setStudentId(rows[0].id); }).catch(() => {});
  }, []);

  // 进入页面自动开启相机
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play().catch(() => {}); }
        const track = stream.getVideoTracks()[0];
        const caps = track.getCapabilities ? track.getCapabilities() : {};
        setFlashSupported(!!caps.torch);
        setCameraOn(true);
      } catch (e) {
        setCameraOn(false); // 拒绝/不支持时保持占位，可回退为系统拍照
      }
    })();
    return () => { cancelled = true; streamRef.current && streamRef.current.getTracks().forEach((t) => t.stop()); };
  }, []);

  // 拍照：从视频流抓帧；无相机时回退到系统拍照
  const shoot = () => {
    if (cameraOn && videoRef.current) {
      const v = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = v.videoWidth || 1080;
      canvas.height = v.videoHeight || 1440;
      canvas.getContext('2d').drawImage(v, 0, 0, canvas.width, canvas.height);
      setPreview(canvas.toDataURL('image/jpeg', 0.9));
      setShowSubject(true);
    } else if (fileRef.current) {
      fileRef.current.click();
    }
  };
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { setPreview(r.result); setShowSubject(true); };
    r.readAsDataURL(f); e.target.value = '';
  };

  // 闪光灯
  const toggleFlash = async () => {
    const track = streamRef.current && streamRef.current.getVideoTracks()[0];
    if (track && flashSupported) {
      try {
        await track.applyConstraints({ advanced: [{ torch: !flashOn }] });
        setFlashOn(!flashOn);
        return;
      } catch (e) {}
    }
    setFlashOn(!flashOn); // 不支持 torch 时仅切换按钮态（网页端降级）
  };

  // 保存到相册：先弹授权确认，允许后下载保存
  const saveToAlbum = () => {
    if (!preview) { setAskAlbum(false); return; }
    const a = document.createElement('a');
    a.href = preview;
    a.download = '作业打卡_' + new Date().toISOString().slice(0, 10) + '.jpg';
    document.body.appendChild(a); a.click(); a.remove();
    setAskAlbum(false);
  };

  const pickSubject = async (name) => {
    setShowSubject(false);
    try { await request('/photos', { method: 'POST', body: { studentId, subject: SUBJ_MAP[name], rawUrl: 'demo://' + name + Date.now() } }); } catch (e) {}
    navigate('/teacher/poster');
  };

  return (
    <div className="page white-bg">
      <div className="navbar"><div className="nb" onClick={() => navigate('/teacher/workbench')}>‹ 返回</div><div className="nt">拍照打卡</div><div className="ns" /></div>
      <div className="scroll">
        <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={onFile} />
        {/* 取景框：自动开启相机实时画面 */}
        <div style={{ height: 430, borderRadius: 16, background: 'var(--dark-surface)', marginTop: 6, overflow: 'hidden', position: 'relative' }}>
          <video ref={videoRef} playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: cameraOn ? 'block' : 'none' }} />
          {!cameraOn && (
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'var(--input-hint)', fontSize: 14, cursor: 'pointer' }} onClick={shoot}>
              相机未开启（需要授权摄像头）· 点此系统拍照
            </div>
          )}
          {flashOn && <div style={{ position: 'absolute', top: 12, right: 12, color: 'var(--amber)', fontSize: 12, background: 'rgba(0,0,0,.4)', padding: '4px 10px', borderRadius: 999 }}>闪光灯已开</div>}
        </div>
        <div className="sec">选择学生</div>
        {students.length === 0 && <div className="t2">暂无学生，请先到「我的 → 学生管理」添加</div>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
          {students.map((s) => (
            <span key={s.id} className={'chip ' + (studentId === s.id ? 'on' : '')} style={{ margin: 0, padding: '8px 0', textAlign: 'center' }} onClick={() => setStudentId(s.id)}>{s.name}</span>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 20, gap: 48 }}>
          {/* 左侧：保存到相册（先弹授权确认） */}
          <div className="tile b" style={{ borderRadius: '50%', cursor: 'pointer', opacity: preview ? 1 : 0.45 }} onClick={() => setAskAlbum(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v9m0 0l-3-3m3 3l3-3"/><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>
          </div>
          {/* 中间：拍照快门（外圈描边 + 内实心） */}
          <div style={{ width: 76, height: 76, borderRadius: '50%', border: '3px solid var(--brand-soft)', display: 'grid', placeItems: 'center', cursor: 'pointer' }} onClick={shoot}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--brand)', display: 'grid', placeItems: 'center', color: '#fff' }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8a2 2 0 012-2h2l1.5-2h7L17 6h2a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"/><circle cx="12" cy="13" r="3.5"/></svg>
            </div>
          </div>
          {/* 右侧：闪光灯 */}
          <div className={flashOn ? 'tile l' : 'tile b'} style={{ borderRadius: '50%', cursor: 'pointer' }} onClick={toggleFlash}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/></svg>
          </div>
        </div>
      </div>
      <TabBar />
      {/* 相册访问授权确认 */}
      {askAlbum && (
        <div className="overlay"><div className="sheet">
          <div className="sh-t">允许访问系统相册？</div>
          <div className="t2" style={{ margin: '4px 0 12px' }}>{preview ? '允许后将自动把刚拍摄的照片保存到相册' : '当前还没有拍摄照片，保存前请先拍照'}</div>
          <button className="pill p" style={{ margin: '8px 0' }} onClick={saveToAlbum}>允许并保存</button>
          <button className="pill" style={{ margin: '8px 0', background: 'var(--canvas)', color: 'var(--txt-2)' }} onClick={() => setAskAlbum(false)}>不允许</button>
        </div></div>
      )}
      {showSubject && (
        <div className="overlay"><div className="sheet">
          <div className="sh-t">选择作业科目</div>
          {['语文', '数学', '英语'].map((s) => <button key={s} className="pill s" style={{ margin: '8px 0' }} onClick={() => pickSubject(s)}>{s}</button>)}
          <button className="pill" style={{ margin: '8px 0', background: 'var(--canvas)', color: 'var(--txt-2)' }} onClick={() => setShowSubject(false)}>取消</button>
        </div></div>
      )}
    </div>
  );
}
