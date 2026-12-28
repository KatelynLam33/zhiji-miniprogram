import { useNavigate } from 'react-router-dom';
export default function Navbar({ title }) {
  const navigate = useNavigate();
  return (
    <div className="navbar">
      <div className="nb" onClick={() => navigate(-1)}>‹ 返回</div>
      <div className="nt">{title}</div>
      <div className="ns" />
    </div>
  );
}
