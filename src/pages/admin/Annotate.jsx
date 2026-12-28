import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { request } from '../../api/client';
import Navbar from '../../components/Navbar';

const CONCLUSIONS = ['与原标一致', '与原标不一致'];

export default function Annotate() {
  const navigate = useNavigate();
  const [tags, setTags] = useState([]);
  const [tag, setTag] = useState(null);
  const [conclusion, setConclusion] = useState(null);

  // 复核标签与标签字典同步（该记录为语文学科，取字典中语文学科的知识标签）
  useEffect(() => {
    request('/tags?subject=chinese').then((rows) => {
      const knowledge = rows.filter((t) => t.dimension === 'knowledge');
      setTags(knowledge);
      if (knowledge.length && !tag) setTag(knowledge[0].tag_name);
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = () => {
    if (!tag) return alert('请选择复核标签');
    if (!conclusion) return alert('请选择结论');
    alert('标注已提交');
    navigate('/admin/calibration');
  };

  return (
    <div className="page canvas-bg">
      <Navbar title="独立标注" />
      <div className="scroll">
        <div className="row" style={{ padding: '6px 4px 12px', cursor: 'default' }}>
          <div className="ava l" style={{ width: 38, height: 38, borderRadius: 12, fontSize: 13 }}>#1045</div>
          <div style={{ flex: 1 }}><div className="t1">王梓辰</div><div className="t2">原标：字词书写</div></div>
        </div>
        <div className="sec" style={{ marginTop: 0 }}>复核标签（独立选择 · 与标签字典同步）</div>
        <div>{tags.map((t) => <span key={t.id} className={'chip ' + (tag === t.tag_name ? 'on' : '')} onClick={() => setTag(t.tag_name)}>{t.tag_name}</span>)}</div>
        <div className="sec">结论</div>
        <div>{CONCLUSIONS.map((c) => <span key={c} className={'chip ' + (conclusion === c ? 'on' : '')} onClick={() => setConclusion(c)}>{c}</span>)}</div>
        <button className="pill p" style={{ marginTop: 20 }} onClick={submit}>提交标注</button>
      </div>
    </div>
  );
}
