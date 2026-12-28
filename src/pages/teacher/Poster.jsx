import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { request } from '../../api/client';
import { SUBJ } from '../../api/constants';
import Navbar from '../../components/Navbar';

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
}

export default function Poster() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const studentId = Number(params.get('studentId')) || 1;
  const subject = SUBJ[params.get('subject')] ? params.get('subject') : 'math';
  const photoId = Number(params.get('photoId')) || 0;
  const [name, setName] = useState('学生');
  const [photo, setPhoto] = useState('');
  const date = new Date();
  const dateText = (date.getMonth() + 1) + '月' + date.getDate() + '日';

  useEffect(() => {
    request('/teacher/weekly-reports/' + studentId + '/days').then((res) => {
      if (res.name) setName(res.name);
    }).catch(() => {});
    request('/students/' + studentId + '/photos').then((rows) => {
      const current = rows.find((p) => p.id === photoId) || rows.filter((p) => p.subject === subject).at(-1);
      if (current) setPhoto(current.url || current.raw_url || current.rawUrl || '');
    }).catch(() => {});
  }, [studentId, subject, photoId]);

  const sharePoster = async () => {
    if (!photo) return alert('暂无照片，请先拍照或从相册选择');
    const canvas = document.createElement('canvas');
    canvas.width = 750;
    canvas.height = 1060;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 750, 1060);
    ctx.fillStyle = '#4255FF';
    ctx.fillRect(0, 0, 750, 12);
    ctx.fillStyle = '#1A1D2E';
    ctx.font = '700 42px sans-serif';
    ctx.fillText('智迹 · 今日作业打卡', 48, 88);
    ctx.font = '30px sans-serif';
    ctx.fillStyle = '#6B7080';
    ctx.fillText(name + ' · ' + dateText + ' · ' + SUBJ[subject], 48, 142);
    try {
      const image = await loadImage(photo);
      const scale = Math.max(654 / image.width, 520 / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(48, 184, 654, 520, 24);
      ctx.clip();
      ctx.drawImage(image, 48 + (654 - width) / 2, 184 + (520 - height) / 2, width, height);
      ctx.restore();
    } catch (e) {
      ctx.fillStyle = '#EEF0F6';
      ctx.fillRect(48, 184, 654, 520);
      ctx.fillStyle = '#9AA0B4';
      ctx.fillText('作业照片', 300, 450);
    }
    ctx.fillStyle = '#16A36A';
    ctx.font = '700 32px sans-serif';
    ctx.fillText('✓ 今日作业已完成打卡', 48, 770);
    ctx.fillStyle = '#F5F7FB';
    ctx.beginPath();
    ctx.roundRect(48, 812, 654, 104, 20);
    ctx.fill();
    ctx.fillStyle = '#3A3F52';
    ctx.font = '28px sans-serif';
    ctx.fillText('今日作业已完成，继续保持。', 76, 874);
    ctx.fillStyle = '#9AA0B4';
    ctx.font = '24px sans-serif';
    ctx.fillText('记录作业过程，看见每一次进步', 48, 990);
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = '智迹打卡_' + name + '_' + date.toISOString().slice(0, 10) + '.png';
    document.body.appendChild(link);
    link.click();
    link.remove();
    alert('打卡海报已生成，可下载后转发至家长群');
  };

  return (
    <div className="page white-bg">
      <Navbar title="海报预览" />
      <div className="scroll">
        <div className="card" style={{ marginTop: 8, overflow: 'hidden', borderRadius: 20, padding: 0 }}>
          <div style={{ padding: 16, borderTop: '4px solid var(--brand)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="ava b" style={{ width: 40, height: 40, borderRadius: 12 }}>{name[0] || '生'}</div>
            <div style={{ flex: 1 }}><div className="t1">{name}</div><div className="t2">三年级 / {SUBJ[subject]}</div></div>
            <div style={{ fontSize: 13, color: 'var(--txt-2)' }}>{dateText}</div>
          </div>
          <div style={{ padding: '0 16px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--success)', display: 'grid', placeItems: 'center', color: '#fff' }}>✓</span>
              <span className="t1">今日作业已完成打卡</span>
              <span className="bdg good" style={{ marginLeft: 'auto' }}>已打卡</span>
            </div>
            {photo ? (
              <img src={photo} alt={name + SUBJ[subject] + '作业'} style={{ width: '100%', height: 240, objectFit: 'cover', borderRadius: 12, background: 'var(--input-bg)' }} />
            ) : (
              <div style={{ height: 240, borderRadius: 12, background: 'var(--input-bg)', display: 'grid', placeItems: 'center', color: 'var(--txt-3)' }}>作业图</div>
            )}
            <div style={{ marginTop: 12, padding: 12, background: 'var(--soft)', borderRadius: 10, fontSize: 13 }}>今日作业已完成，继续保持。</div>
          </div>
        </div>
        <button className="pill p" style={{ marginTop: 20 }} onClick={sharePoster}>转发到家长群</button>
        <button className="pill s" style={{ marginTop: 12 }} onClick={() => navigate('/teacher/student-photos/' + studentId)}>去录入错题</button>
      </div>
    </div>
  );
}
