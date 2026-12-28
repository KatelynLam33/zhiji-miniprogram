import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { request } from '../../api/client';
import Navbar from '../../components/Navbar';

const GRADES = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级', '七年级', '八年级', '九年级'];
const SUBJECTS = ['语文', '数学', '英语'];
const CLASSES = Array.from({ length: 15 }, (_, i) => (i + 1) + '班');

const chevron = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"/></svg>
);

// 滚轮选择器（像素级对齐参考）：中间选中行加粗深色，上下行灰阶，选中带浅灰圆角条
function Wheel({ options, value, onChange }) {
  const listRef = useRef(null);
  const timer = useRef(null);
  useEffect(() => {
    const i = Math.max(0, options.indexOf(value));
    if (listRef.current) listRef.current.scrollTop = i * 44;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const onScroll = (e) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const i = Math.round(e.target.scrollTop / 44);
      if (options[i] && options[i] !== value) onChange(options[i]);
    }, 80);
  };
  return (
    <div className="wheel">
      <div className="wheel-band" />
      <div className="wheel-list" ref={listRef} onScroll={onScroll}>
        {options.map((o) => <div key={o} className={'wheel-item' + (o === value ? ' on' : '')} onClick={() => onChange(o)}>{o}</div>)}
      </div>
    </div>
  );
}

// 可输入 + 滚轮选择的填写框：点击右侧箭头打开滚轮；输入时弹出匹配的可选项
function SelectField({ label, value, onChange, options, placeholder }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const matched = options.filter((o) => value && o.includes(value) && o !== value);

  const pick = (v) => { onChange(v); setSuggestOpen(false); };

  return (
    <div style={{ marginBottom: 14 }}>
      <div className="t2" style={{ marginBottom: 6 }}>{label}</div>
      <div style={{ position: 'relative' }}>
        <div className="qinput-wrap" style={{ marginBottom: 0 }}>
          <input
            className="qinput"
            value={value}
            placeholder={placeholder}
            onChange={(e) => { onChange(e.target.value); setSuggestOpen(true); }}
            onFocus={() => setSuggestOpen(true)}
            onBlur={() => setTimeout(() => setSuggestOpen(false), 150)}
          />
          <span className="qinput-icon" onClick={() => setSheetOpen(true)}>{chevron}</span>
        </div>
        {/* 输入时弹出的匹配项 */}
        {suggestOpen && matched.length > 0 && (
          <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, background: '#fff', border: '1px solid var(--border)', borderRadius: 12, boxShadow: '0 8px 28px rgba(40,46,62,.08)', zIndex: 5, overflow: 'hidden' }}>
            {matched.map((o) => (
              <div key={o} className="row" style={{ padding: '10px 16px' }} onMouseDown={() => pick(o)}>{o}</div>
            ))}
          </div>
        )}
      </div>
      {/* 滚轮选择页 */}
      {sheetOpen && (
        <div className="overlay" onClick={() => setSheetOpen(false)}><div className="sheet" style={{ textAlign: 'left' }} onClick={(e) => e.stopPropagation()}>
          <div className="sh-t">选择{label}</div>
          <Wheel options={options} value={value} onChange={onChange} />
          <button className="pill p" style={{ margin: '12px 0 0' }} onClick={() => setSheetOpen(false)}>完成</button>
        </div></div>
      )}
    </div>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const [name, setName] = useState('王老师');
  const [grade, setGrade] = useState('三年级');
  const [subject, setSubject] = useState('数学');
  const [clazz, setClazz] = useState('3班');

  // 读取教师资料
  useEffect(() => {
    request('/teacher/profile').then((p) => {
      if (!p) return;
      if (p.name) setName(p.name);
      if (p.grade) setGrade(p.grade);
      if (p.subject) setSubject(p.subject);
      if (p.clazz) setClazz(p.clazz);
    }).catch(() => {});
  }, []);

  const save = async () => {
    if (!name.trim()) return alert('请填写教师姓名');
    try {
      await request('/teacher/profile', { method: 'PUT', body: { name: name.trim(), grade, subject, clazz } });
      alert('已保存');
      navigate('/teacher/me');
    } catch (e) { alert(e.message); }
  };

  return (
    <div className="page canvas-bg">
      <Navbar title="个人信息" />
      <div className="scroll">
        <div className="card" style={{ marginTop: 12, padding: 20 }}>
          <div style={{ marginBottom: 14 }}>
            <div className="t2" style={{ marginBottom: 6 }}>教师姓名</div>
            <div className="qinput-wrap" style={{ marginBottom: 0 }}>
              <input className="qinput" style={{ paddingRight: 20 }} value={name} placeholder="请输入姓名" onChange={(e) => setName(e.target.value)} />
            </div>
          </div>
          <SelectField label="年级" value={grade} onChange={setGrade} options={GRADES} placeholder="选择或填写年级" />
          <SelectField label="学科" value={subject} onChange={setSubject} options={SUBJECTS} placeholder="选择或填写学科" />
          <SelectField label="班级" value={clazz} onChange={setClazz} options={CLASSES} placeholder="选择或填写班级" />
        </div>
        <button className="pill p" style={{ marginTop: 20 }} onClick={save}>保存</button>
      </div>
    </div>
  );
}
