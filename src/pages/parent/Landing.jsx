import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
export default function Landing() {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="page white-bg" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '0 32px 138px' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="ava b" style={{ width: 64, height: 64, borderRadius: 20, fontSize: 22, margin: '0 auto' }}>琪</div>
        <div style={{ fontSize: 20, fontWeight: 800, marginTop: 10, color: 'var(--ink)' }}>李思琪</div>
        <div style={{ fontSize: 13, color: 'var(--txt-2)', marginTop: 4 }}>三年级 / 数学</div>
      </div>
      <div style={{ width: '100%', background: 'var(--canvas)', borderRadius: 12, padding: 16, fontSize: 12, lineHeight: 1.8, color: 'var(--txt-1)', marginTop: 20 }}>为生成孩子专属的作业过程记录，可能需要将作业照片存入分析库。我们不会打分、排名或横向比较。您可随时撤回授权，撤回后新图像将停止进入分析库。</div>
      <button className="pill p" style={{ marginTop: 20, width: '100%' }} onClick={() => navigate('/parent/report/1')}>同意授权并查看</button>
      <button className="pill s" style={{ marginTop: 12, width: '100%' }} onClick={() => alert('已拒绝授权，将不会生成孩子的作业过程记录')}>拒绝</button>
      <div style={{ marginTop: 16 }}><span className="link" onClick={() => setConfirming(true)}>已授权 · 撤回授权 ›</span></div>
      {confirming && (
        <div className="overlay"><div className="sheet">
          <div className="sh-t">确认撤回授权？</div>
          <div className="t2" style={{ textAlign: 'center', margin: '-6px 0 12px' }}>撤回后新作业照片将停止进入分析库，历史记录不受影响</div>
          <button className="pill p" style={{ margin: '8px 0' }} onClick={() => { setConfirming(false); alert('已撤回授权'); }}>确认撤回</button>
          <button className="pill" style={{ margin: '8px 0', background: 'var(--canvas)', color: 'var(--txt-2)' }} onClick={() => setConfirming(false)}>取消</button>
        </div></div>
      )}
    </div>
  );
}
