import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { request } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { SUBJ, SUBJ_ORDER } from '../../api/constants';
import Navbar from '../../components/Navbar';
import ReportSection from '../../components/ReportSection';

const SUBJ_BDG = { math: 'k', chinese: 'r', english: 'h' };

// 频次标识：保持 ×N 样式，仅改为橙色
const Freq = ({ n }) => (
  <span style={{ color: 'var(--accent)', fontWeight: 700 }}> ×{n}</span>
);

export default function ReviewDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [weekly, setWeekly] = useState(null);
  const [plan, setPlan] = useState('');

  useEffect(() => {
    request('/internal/reports').then((rows) => {
      const r = rows.find((x) => x.id === Number(id));
      setReport(r);
      if (r) {
        // 读取教师工作台学生周报数据（近 7 日）
        request('/teacher/weekly-reports/' + r.studentId + '/days').then(setWeekly).catch(() => {});
      }
    }).catch(() => {});
  }, [id]);

  // 教师工作：近 7 日教师评语汇总（按日期合并）
  const actionSummary = (() => {
    if (!weekly) return '';
    const parts = [];
    weekly.days.forEach((d) => {
      const cs = d.items.map((it) => it.comment).filter(Boolean).map((c) => c.replace(/。?$/, ''));
      if (cs.length) parts.push(d.date.replace(/ .*/, '') + '：' + cs.join('；'));
    });
    return parts.join('。') + (parts.length ? '。' : '近 7 日暂无评语记录');
  })();

  // 学科问题：错题标签频次汇总，按学科分行
  const issuesBySubject = (() => {
    if (!weekly) return [];
    const freq = {};
    weekly.days.forEach((d) => d.items.forEach((it) => {
      if (!it.tags.length) return;
      freq[it.subject] = freq[it.subject] || {};
      it.tags.forEach((t) => { freq[it.subject][t] = (freq[it.subject][t] || 0) + 1; });
    }));
    return SUBJ_ORDER.filter((s) => freq[s]).map((s) => ({
      subject: s,
      tags: Object.entries(freq[s]).sort((a, b) => b[1] - a[1]),
    }));
  })();

  const approve = async () => {
    try {
      await request('/internal/reports/' + id + '/approve', { method: 'POST', body: { reviewerId: user.id || 2 } });
      // 提高规划同步到教师工作台首页的关注提示栏
      if (plan.trim()) {
        await request('/teacher/prompts', { method: 'POST', body: { studentId: report?.studentId, message: (report?.name || '学生') + '提高规划：' + plan.trim() } });
      }
      alert('已通过');
      navigate('/admin/review-list');
    } catch (e) { alert(e.message); }
  };

  return (
    <div className="page canvas-bg">
      <Navbar title="周报审核" />
      <div className="scroll">
        <div className="row" style={{ padding: '6px 4px 12px', cursor: 'default' }}>
          <div className="ava b" style={{ width: 38, height: 38, borderRadius: 12, fontSize: 14 }}>{(report?.name || '周')[0]}</div>
          <div style={{ flex: 1 }}><div className="t1">{report?.name || '周报'} · 周报草稿</div><div className="t2">{report?.clazz || ''} · {report?.week_start} 至 {report?.week_end}</div></div>
        </div>

        <ReportSection title="教师工作" body={actionSummary || '加载中…'} fill />

        {/* 学科问题：学科徽章 + 标签 + 橙色频次图标 */}
        <div style={{ marginTop: 12 }}>
          <ReportSection title="学科问题" fill>
            {issuesBySubject.length === 0 && <div>近 7 日暂无错题标签记录</div>}
            {issuesBySubject.map((s) => (
              <div key={s.subject} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                <span className={'bdg ' + (SUBJ_BDG[s.subject] || 'k')} style={{ flex: 'none' }}>{SUBJ[s.subject]}</span>
                <span style={{ flex: 1, textAlign: 'justify' }}>
                  {s.tags.map(([t, c], i) => (
                    <span key={t}>
                      {i > 0 && '、'}
                      {t}{c > 1 && <Freq n={c} />}
                    </span>
                  ))}
                </span>
              </div>
            ))}
          </ReportSection>
        </div>

        {/* 提高规划：审核人自主编辑，限 200 字 */}
        <div style={{ marginTop: 12 }}>
          <ReportSection title="提高规划" fill>
            <div style={{ position: 'relative' }}>
              <textarea
                className="field"
                value={plan}
                maxLength={200}
                onChange={(e) => setPlan(e.target.value)}
                placeholder="填写提高规划，审核通过后将同步至教师工作台的关注提示栏…"
                style={{ width: '100%', boxSizing: 'border-box', background: '#fff', paddingBottom: 26 }}
              />
              <span style={{ position: 'absolute', right: 12, bottom: 8, fontSize: 12, color: 'var(--txt-3)', pointerEvents: 'none' }}>{plan.length}/200</span>
            </div>
          </ReportSection>
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <button className="pill s" style={{ flex: 1 }} onClick={() => navigate(-1)}>返回</button>
          <button className="pill p" style={{ flex: 1 }} onClick={approve}>审核通过</button>
        </div>
      </div>
    </div>
  );
}
