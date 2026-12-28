import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { request } from '../../api/client';
import TabBar from '../../components/TabBar';

export default function Me() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ name: '王老师', grade: '三年级', subject: '数学', clazz: '3班' });

  useEffect(() => {
    request('/teacher/profile').then(setProfile).catch(() => {});
  }, []);

  return (
    <div className="page white-bg">
      <div className="scroll">
        <div className="card" style={{ marginTop: 12 }}>
          <div className="row" style={{ cursor: 'default' }}>
            <div className="ava b" style={{ borderRadius: 16 }}>{profile.name[0] || '师'}</div>
            <div style={{ flex: 1 }}><div className="t1">{profile.name}</div><div className="t2">教师 · {profile.grade}{profile.subject} · {profile.clazz}</div></div>
          </div>
        </div>
        <div className="sec">班级与学生</div>
        <div className="card"><div className="row" onClick={() => navigate('/teacher/students')}><div style={{ flex: 1 }} className="t1">学生管理</div><span className="link">›</span></div></div>
        <div className="sec">设置</div>
        <div className="card"><div className="row" onClick={() => navigate('/teacher/profile')}><div style={{ flex: 1 }} className="t1">个人信息</div><span className="link">›</span></div></div>
      </div>
      <TabBar />
    </div>
  );
}
