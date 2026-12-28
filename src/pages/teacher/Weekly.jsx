import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { request } from '../../api/client';
import { isPreview } from '../../api/mock';
import { SUBJ } from '../../api/constants';
import Navbar from '../../components/Navbar';
import logoUrl from '../../assets/logo.jpg';

const SUBJ_BDG = { math: 'k', chinese: 'r', english: 'h' };

const shareIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7"/><path d="M16 6l-4-4-4 4M12 2v13"/></svg>
);

// 家长扫码查看周报的二维码（示意图案，正式版由后端按学生周报链接生成）
function QrCode({ size = 72 }) {
  const N = 21, m = size / N;
  const finder = (cx, cy) => (
    <g key={cx + '-' + cy}>
      <rect x={cx * m} y={cy * m} width={7 * m} height={7 * m} fill="#1A1D2E" />
      <rect x={(cx + 1) * m} y={(cy + 1) * m} width={5 * m} height={5 * m} fill="#fff" />
      <rect x={(cx + 2) * m} y={(cy + 2) * m} width={3 * m} height={3 * m} fill="#1A1D2E" />
    </g>
  );
  const inFinder = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
  const dots = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (inFinder(x, y)) continue;
    if ((x * 31 + y * 17 + x * y * 7) % 3 === 0) dots.push(<rect key={x + '_' + y} x={x * m} y={y * m} width={m} height={m} fill="#1A1D2E" />);
  }
  return (
    <svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size} style={{ display: 'block' }}>
      <rect width={size} height={size} fill="#fff" />
      {finder(0, 0)}{finder(N - 7, 0)}{finder(0, N - 7)}
      {dots}
    </svg>
  );
}

// 汇总若干天的数据：照片缩略图、按频次排序的标签、按日期合并的评语段落
function aggregate(days) {
  let photoTotal = 0;
  const photoUrls = [];
  const dims = { knowledge: {}, reason: {}, habit: {} };
  const comments = [];
  const add = (dimension, tag) => { dims[dimension][tag] = (dims[dimension][tag] || 0) + 1; };
  days.forEach((d) => {
    const dayComments = [];
    d.items.forEach((it) => {
      photoTotal += it.photos || 0;
      (it.photoUrls || []).forEach((url) => photoUrls.push(url));
      (it.tags || []).forEach((tag) => add('knowledge', tag));
      (it.reasonTags || []).forEach((tag) => add('reason', tag));
      (it.habitTags || []).forEach((tag) => add('habit', tag));
      if (it.comment) dayComments.push(it.comment.replace(/。?$/, ''));
    });
    if (dayComments.length) comments.push(d.date.replace(/ .*/, '') + '：' + dayComments.join('；'));
  });
  const toEntries = (obj) => Object.entries(obj).sort((a, b) => b[1] - a[1]);
  const toObjects = (obj) => toEntries(obj).map(([name, count]) => ({ name, count }));
  return {
    photoTotal: photoUrls.length || photoTotal,
    photoUrls,
    tags: toEntries(dims.knowledge),
    dims: { knowledge: toObjects(dims.knowledge), reason: toObjects(dims.reason), habit: toObjects(dims.habit) },
    commentParagraph: [...new Set(comments)].join('。') + (comments.length ? '。' : ''),
  };
}

// 生成周报图 PNG 并保存到系统相册（网页端等价于下载到本地相册/下载目录）
function savePosterImage(name, subtitle, agg) {
  const W = 750, pad = 48, cols = 3;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  // 预排版计算高度
  ctx.font = '30px sans-serif';
  const wrapLines = (text, maxW) => {
    const lines = []; let line = '';
    for (const ch of text) {
      if (ctx.measureText(line + ch).width > maxW) { lines.push(line); line = ch; } else line += ch;
    }
    if (line) lines.push(line);
    return lines;
  };
  const thumb = (W - pad * 2 - 24) / cols, thumbH = thumb * 1.25;
  const photos = Math.min(agg.photoTotal, 9);
  const photoRows = Math.ceil(photos / cols);
  const commentLines = agg.commentParagraph ? wrapLines(agg.commentParagraph, W - pad * 2) : [];
  const dimensionRows = Object.values(agg.dims).reduce((sum, rows) => sum + rows.length, 0);
  const dimensionSections = Object.values(agg.dims).filter((rows) => rows.length).length;
  const H = 200 + (photoRows ? photoRows * (thumbH + 12) : 0) + dimensionSections * 80 + dimensionRows * 52 + commentLines.length * 44 + 240;
  canvas.width = W; canvas.height = H;
  // 背景与头部
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#4255FF'; ctx.fillRect(0, 0, W, 10);
  ctx.fillStyle = '#1A1D2E'; ctx.font = '700 40px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('智迹 · 学生周报', W / 2, 86);
  ctx.font = '30px sans-serif'; ctx.fillStyle = '#6B7080';
  ctx.fillText(name + ' · ' + subtitle, W / 2, 136);
  let y = 200;
  // 作业照片缩略图
  for (let i = 0; i < photos; i++) {
    const r = Math.floor(i / cols), c = i % cols;
    const x = pad + c * (thumb + 12), ty = y + r * (thumbH + 12);
    ctx.fillStyle = '#EEF0F6'; ctx.beginPath(); ctx.roundRect(x, ty, thumb, thumbH, 16); ctx.fill();
    ctx.fillStyle = '#9AA0B4'; ctx.font = '24px sans-serif'; ctx.fillText('作业图', x + thumb / 2, ty + thumbH / 2 + 8);
  }
  if (photoRows) y += photoRows * (thumbH + 12) + 24;
  // 知识、错因、习惯三个维度分别绘制频次条形图。
  const dimensionMeta = [['knowledge', '知识标签'], ['reason', '错因分析'], ['habit', '习惯表现']];
  dimensionMeta.forEach(([key, title]) => {
    const rows = agg.dims[key];
    if (!rows.length) return;
    ctx.textAlign = 'left'; ctx.font = '700 30px sans-serif'; ctx.fillStyle = '#1A1D2E';
    ctx.fillText(title, pad, y + 30); y += 62;
    const max = Math.max(...rows.map((row) => row.count));
    rows.forEach((row) => {
      ctx.font = '28px sans-serif'; ctx.fillStyle = '#3A3F52';
      ctx.fillText(row.name, pad, y + 22);
      ctx.fillStyle = '#F0F0FE'; ctx.beginPath(); ctx.roundRect(pad + 250, y, W - pad * 2 - 330, 28, 14); ctx.fill();
      ctx.fillStyle = '#4255FF'; ctx.beginPath(); ctx.roundRect(pad + 250, y, (W - pad * 2 - 330) * row.count / max, 28, 14); ctx.fill();
      ctx.fillStyle = '#F5842E'; ctx.font = '700 28px sans-serif'; ctx.fillText('×' + row.count, W - pad - 60, y + 24);
      y += 52;
    });
    y += 18;
  });
  // 教师评语段落
  if (commentLines.length) {
    ctx.textAlign = 'left'; ctx.font = '700 30px sans-serif'; ctx.fillStyle = '#1A1D2E';
    ctx.fillText('教师评语', pad, y + 30); y += 60;
    ctx.font = '28px sans-serif'; ctx.fillStyle = '#3A3F52';
    commentLines.forEach((l) => { ctx.fillText(l, pad, y + 8); y += 44; });
  }
  // 底部二维码：家长扫码查看审核通过的周报
  const qrSize = 140, qx = (W - qrSize) / 2, qy = H - 200;
  const N = 21, mm = qrSize / N;
  const finderAt = (fx, fy) => {
    ctx.fillStyle = '#1A1D2E'; ctx.fillRect(qx + fx * mm, qy + fy * mm, 7 * mm, 7 * mm);
    ctx.fillStyle = '#fff'; ctx.fillRect(qx + (fx + 1) * mm, qy + (fy + 1) * mm, 5 * mm, 5 * mm);
    ctx.fillStyle = '#1A1D2E'; ctx.fillRect(qx + (fx + 2) * mm, qy + (fy + 2) * mm, 3 * mm, 3 * mm);
  };
  ctx.fillStyle = '#fff'; ctx.fillRect(qx - 8, qy - 8, qrSize + 16, qrSize + 16);
  ctx.strokeStyle = '#E2E4EC'; ctx.strokeRect(qx - 8, qy - 8, qrSize + 16, qrSize + 16);
  finderAt(0, 0); finderAt(N - 7, 0); finderAt(0, N - 7);
  ctx.fillStyle = '#1A1D2E';
  for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) {
    const inF = (xx < 8 && yy < 8) || (xx > N - 9 && yy < 8) || (xx < 8 && yy > N - 9);
    if (!inF && (xx * 31 + yy * 17 + xx * yy * 7) % 3 === 0) ctx.fillRect(qx + xx * mm, qy + yy * mm, mm, mm);
  }
  ctx.textAlign = 'center'; ctx.font = '24px sans-serif'; ctx.fillStyle = '#9AA0B4';
  ctx.fillText('家长扫码查看本周记录', W / 2, H - 34);
  // 保存
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = '智迹周报_' + name + '_' + new Date().toISOString().slice(0, 10) + '.png';
  document.body.appendChild(a); a.click(); a.remove();
}

// 微信转发面板（小程序逻辑）：选择会话 + 小程序卡片预览
function WechatShare({ cardTitle, cardDesc, onDone, onClose }) {
  const [target, setTarget] = useState('家长群');
  const targets = ['家长群', '李思琪妈妈', '王梓辰爸爸'];
  return (
    <div className="overlay"><div className="sheet" style={{ textAlign: 'left' }}>
      <div className="sh-t">发送给</div>
      <div style={{ display: 'flex', gap: 20, justifyContent: 'center', margin: '4px 0 16px' }}>
        {targets.map((t) => (
          <div key={t} style={{ textAlign: 'center', cursor: 'pointer' }} onClick={() => setTarget(t)}>
            <div className={target === t ? 'ava b' : 'ava m'} style={{ width: 44, height: 44, borderRadius: 10, margin: '0 auto' }}>{t[0]}</div>
            <div style={{ fontSize: 12, color: target === t ? 'var(--brand)' : 'var(--txt-2)', marginTop: 4 }}>{t}</div>
          </div>
        ))}
      </div>
      {/* 小程序卡片 */}
      <div style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px' }}>
          <img src={logoUrl} alt="" style={{ width: 28, height: 28, borderRadius: '50%' }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>{cardTitle}</div>
            <div style={{ fontSize: 12, color: 'var(--txt-3)', marginTop: 2 }}>{cardDesc}</div>
          </div>
        </div>
        <div style={{ borderTop: '1px solid var(--border)', padding: '6px 12px', fontSize: 11, color: 'var(--txt-3)', display: 'flex', alignItems: 'center', gap: 4 }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="4" width="16" height="16" rx="4"/></svg>
          小程序 · 智迹
        </div>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <button className="pill s" style={{ flex: 1, margin: 0 }} onClick={onClose}>取消</button>
        <button className="pill p" style={{ flex: 1, margin: 0 }} onClick={() => { alert('已发送给「' + target + '」'); onDone(); }}>发送</button>
      </div>
    </div></div>
  );
}

function DimensionBars({ dims }) {
  const groups = [['knowledge', '知识标签'], ['reason', '错因分析'], ['habit', '习惯表现']];
  return groups.map(([key, title]) => {
    const rows = dims[key];
    if (!rows.length) return null;
    const max = Math.max(...rows.map((row) => row.count));
    return (
      <div key={key} style={{ marginTop: 12 }}>
        <div className="t2" style={{ marginBottom: 8 }}>{title}</div>
        {rows.map((row) => (
          <div key={row.name} style={{ display: 'grid', gridTemplateColumns: 'minmax(76px,auto) 1fr 34px', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 12 }}>
            <span>{row.name}</span>
            <span style={{ height: 8, borderRadius: 8, background: 'var(--soft)', overflow: 'hidden' }}><span style={{ display: 'block', height: '100%', width: (row.count * 100 / max) + '%', background: 'var(--brand)', borderRadius: 8 }} /></span>
            <span style={{ color: 'var(--accent)', fontWeight: 700 }}>×{row.count}</span>
          </div>
        ))}
      </div>
    );
  });
}

// 转发展示的海报：合并好的作业原图 + 标签 + 评语 + 底部二维码
function ForwardPoster({ title, subtitle, days, confirmText = '确认转发', onConfirm, onClose, studentId, showAllDimensions = false }) {
  const agg = useMemo(() => aggregate(days), [days]);
  return (
    <div className="overlay"><div className="sheet" style={{ textAlign: 'left' }}>
      <div className="sh-t">{title}</div>
      <div className="card" style={{ margin: '4px 0 12px', padding: 0, overflow: 'hidden', borderRadius: 16 }}>
        <div style={{ padding: '12px 14px', borderTop: '4px solid var(--brand)' }}>
          <div className="t1">{subtitle}</div>
        </div>
        <div style={{ padding: '0 14px 14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6 }}>
            {agg.photoUrls.length
              ? agg.photoUrls.map((url, index) => <img key={url.slice(-24) + index} src={url} alt="作业照片" className="photo" style={{ width: '100%', objectFit: 'cover' }} />)
              : Array.from({ length: agg.photoTotal }).map((_, index) => <div key={index} className="photo">作业图</div>)}
          </div>
          {showAllDimensions ? <DimensionBars dims={agg.dims} /> : (agg.tags.length > 0 && (
            <div style={{ marginTop: 10 }}>
              {agg.tags.map(([tag, count]) => <span key={tag} className="chip on">{tag}{count > 1 ? ' ×' + count : ''}</span>)}
            </div>
          ))}
          {agg.commentParagraph && (
            <div style={{ marginTop: 10, padding: 10, background: 'var(--soft)', borderRadius: 10, fontSize: 13, lineHeight: 1.6 }}>{agg.commentParagraph}</div>
          )}
          {/* 海报底部二维码：家长扫码查看审核通过的周报（真实模式取后端真码） */}
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            {isPreview() || !studentId ? (
              <QrCode size={72} />
            ) : (
              <img src={'/api/reports/' + studentId + '/qr'} alt="周报二维码" width={72} height={72} />
            )}
            <div style={{ fontSize: 11, color: 'var(--txt-3)' }}>家长扫码查看本周记录</div>
          </div>
        </div>
      </div>
      <button className="pill p" style={{ margin: '4px 0 8px' }} onClick={() => onConfirm(agg)}>{confirmText}</button>
      <button className="pill" style={{ margin: '0 0 4px', background: 'var(--canvas)', color: 'var(--txt-2)' }} onClick={onClose}>取消</button>
    </div></div>
  );
}

export default function Weekly() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [fwdDay, setFwdDay] = useState(null);        // 待转发的那一天
  const [fwdMerged, setFwdMerged] = useState(false); // 合并转发海报预览
  const [share, setShare] = useState(null);          // 微信转发面板 { mode: 'single'|'merged' }
  const [showRange, setShowRange] = useState(false);
  const [range, setRange] = useState({ start: '2026-11-03', end: '2026-11-09' });
  const [reportDays, setReportDays] = useState(null); // 已生成的周报数据

  useEffect(() => {
    // 与小程序最终版一致：按天读取照片、三维标签和教师评语。
    request('/teacher/weekly-reports/' + id + '/days').then((res) => {
      setData({ name: res.name || '学生', week: '本周', days: res.days || [] });
    }).catch(() => setData(null));
  }, [id]);

  const inRange = (d) => (!range.start || d.iso >= range.start) && (!range.end || d.iso <= range.end);
  const generate = () => {
    const days = (data?.days || []).filter(inRange);
    if (!days.length) { alert('所选时间区间内没有记录'); return; }
    setReportDays(days);
    setShowRange(false);
  };
  const closeForward = () => { setFwdDay(null); setFwdMerged(false); setShare(null); };

  return (
    <div className="page canvas-bg">
      <Navbar title="学生周报" />
      <div className="scroll">
        <div className="row" style={{ padding: '6px 4px 0', marginTop: 14, cursor: 'default' }}>
          <div className="ava b" style={{ width: 38, height: 38, borderRadius: 12, fontSize: 14 }}>{(data?.name || '周')[0]}</div>
          <div style={{ flex: 1 }}>
            <div className="t1">{data?.name || '学生'}</div>
            <div className="t2">{data?.week || ''} · 一周过程追溯</div>
          </div>
          <button className="pill p sm" style={{ width: 'auto', padding: '0 16px', margin: 0 }} onClick={() => setShowRange(true)}>生成周报</button>
        </div>

        {(data?.days || []).map((d) => (
          <div key={d.date}>
            {/* 每天信息栏：右上角转发入口 */}
            <div className="sec" style={{ display: 'flex', alignItems: 'center' }}>
              <span>{d.date}</span>
              <button className="pill s sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, width: 'auto', padding: '0 14px', margin: '0 0 0 auto' }} onClick={() => { setFwdDay(d); setFwdMerged(false); setShare(null); }}>
                {shareIcon}转发
              </button>
            </div>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {d.items.map((it, i) => (
                <div key={i} style={{ padding: '12px 14px', borderTop: i ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={'bdg ' + (SUBJ_BDG[it.subject] || 'k')}>{SUBJ[it.subject] || it.subject}</span>
                    <span className="t2">作业照片 {it.photos} 张</span>
                  </div>
                  {it.photos > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginTop: 10 }}>
                      {(it.photoUrls || []).length
                        ? it.photoUrls.map((url, index) => <img key={url.slice(-24) + index} src={url} alt={d.date + SUBJ[it.subject] + '作业'} className="photo" style={{ width: '100%', objectFit: 'cover' }} />)
                        : Array.from({ length: it.photos }).map((_, index) => <div key={index} className="photo">作业图</div>)}
                    </div>
                  )}
                  {it.tags.length > 0 && (
                    <div style={{ marginTop: 10 }}>
                      <div className="t2" style={{ marginBottom: 6 }}>错题标签</div>
                      <div>{it.tags.map((t) => <span key={t} className="chip on">{t}</span>)}</div>
                    </div>
                  )}
                  {it.comment && (
                    <div style={{ marginTop: 10 }}>
                      <div className="t2" style={{ marginBottom: 4 }}>教师评语</div>
                      <div style={{ fontSize: 14, lineHeight: 1.6 }}>{it.comment}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        {data && data.days.length === 0 && (
          <div className="card"><div className="row" style={{ cursor: 'default' }}><div className="t2">本周暂无记录</div></div></div>
        )}
      </div>

      {/* 转发方式选择 */}
      {fwdDay && !fwdMerged && !share && (
        <div className="overlay"><div className="sheet">
          <div className="sh-t">转发 {fwdDay.date} 作业记录</div>
          <button className="pill p" style={{ margin: '8px 0' }} onClick={() => setShare({ mode: 'single' })}>逐个转发</button>
          <button className="pill s" style={{ margin: '8px 0' }} onClick={() => setFwdMerged(true)}>合并转发</button>
          <button className="pill" style={{ margin: '8px 0', background: 'var(--canvas)', color: 'var(--txt-2)' }} onClick={closeForward}>取消</button>
        </div></div>
      )}
      {/* 合并转发海报预览（含底部二维码）→ 确认后进入微信转发 */}
      {fwdDay && fwdMerged && !share && (
        <ForwardPoster
          title="合并转发海报"
          subtitle={`${data?.name || ''} · ${fwdDay.date}`}
          days={[fwdDay]}
          onConfirm={() => setShare({ mode: 'merged' })}
          onClose={closeForward}
          studentId={id}
        />
      )}
      {/* 微信转发面板（小程序卡片） */}
      {fwdDay && share && (
        <WechatShare
          cardTitle={share.mode === 'merged' ? (data?.name || '') + ' · ' + fwdDay.date + ' 作业记录' : (data?.name || '') + ' · 作业照片'}
          cardDesc={share.mode === 'merged' ? '合并海报：作业图 + 标签 + 评语' : '逐个转发：每张作业图单独一条'}
          onDone={closeForward}
          onClose={closeForward}
        />
      )}

      {/* 生成周报：自主选择时间区间 */}
      {showRange && (
        <div className="overlay"><div className="sheet" style={{ textAlign: 'left' }}>
          <div className="sh-t">生成周报</div>
          <div className="t2" style={{ marginBottom: 10 }}>选择时间区间，合并生成周报图</div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
            <input type="date" className="field" style={{ flex: 1, margin: 0, minHeight: 0 }} value={range.start} onChange={(e) => setRange((r) => ({ ...r, start: e.target.value }))} />
            <span className="t2">至</span>
            <input type="date" className="field" style={{ flex: 1, margin: 0, minHeight: 0 }} value={range.end} onChange={(e) => setRange((r) => ({ ...r, end: e.target.value }))} />
          </div>
          <button className="pill p" style={{ margin: '4px 0 8px' }} onClick={generate}>生成</button>
          <button className="pill" style={{ margin: '0 0 4px', background: 'var(--canvas)', color: 'var(--txt-2)' }} onClick={() => setShowRange(false)}>取消</button>
        </div></div>
      )}

      {/* 周报图预览：保存路径为系统相册 */}
      {reportDays && (
        <ForwardPoster
          title="周报已生成"
          subtitle={`${data?.name || ''} · ${reportDays[reportDays.length - 1].date.replace(/ .*/, '')} 至 ${reportDays[0].date.replace(/ .*/, '')}`}
          days={reportDays}
          showAllDimensions
          confirmText="保存周报图"
          onConfirm={(agg) => {
            savePosterImage(data?.name || '学生', reportDays[reportDays.length - 1].date.replace(/ .*/, '') + '至' + reportDays[0].date.replace(/ .*/, ''), agg);
            alert('周报图已保存至系统相册');
            setReportDays(null);
          }}
          onClose={() => setReportDays(null)}
          studentId={id}
        />
      )}
    </div>
  );
}
