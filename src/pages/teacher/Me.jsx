import { useNavigate } from 'react-router-dom';
import TabBar from '../../components/TabBar';

export default function Me() {
  const navigate = useNavigate();

  return (
    <div className="page white-bg">
      <div className="scroll">
        <div className="card" style={{ marginTop: 12 }}>
          <div className="row" style={{ cursor: 'default' }}>
            <div className="ava b" style={{ borderRadius: 16 }}>王</div>
            <div style={{ flex: 1 }}><div className="t1">王老师</div><div className="t2">教师 · 三年级数学 · 3班</div></div>
          </div>
        </div>
        <div className="sec">班级与学生</div>
        <div className="card"><div className="row" onClick={() => navigate('/teacher/students')}><div style={{ flex: 1 }} className="t1">学生管理</div><span className="link">›</span></div></div>
        <div className="sec">设置</div>
        <div className="card">
          <div className="row" onClick={() => navigate('/teacher/profile')}><div style={{ flex: 1 }} className="t1">个人信息</div><span className="link">›</span></div>
        </div>
      </div>
      <TabBar />
    </div>
  );
}
