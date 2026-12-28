import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import TeacherWorkbench from './pages/teacher/Workbench';
import Camera from './pages/teacher/Camera';
import Me from './pages/teacher/Me';
import Reports from './pages/teacher/Reports';
import Weekly from './pages/teacher/Weekly';
import Profile from './pages/teacher/Profile';
import Poster from './pages/teacher/Poster';
import StudentPhotos from './pages/teacher/StudentPhotos';
import Students from './pages/teacher/Students';
import AdminWorkbench from './pages/admin/Workbench';
import ReviewList from './pages/admin/ReviewList';
import ReviewDetail from './pages/admin/ReviewDetail';
import Dictionary from './pages/admin/Dictionary';
import Calibration from './pages/admin/Calibration';
import Annotate from './pages/admin/Annotate';

const PORTAL = window.__ZHIJI_PORTAL__ === 'admin' ? 'admin' : 'teacher';
const HOME = PORTAL === 'admin' ? '/admin/workbench' : '/teacher/workbench';

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Navigate to={HOME} replace />} />
          {PORTAL === 'teacher' ? (
            <>
              <Route path="/teacher/workbench" element={<TeacherWorkbench />} />
              <Route path="/teacher/camera" element={<Camera />} />
              <Route path="/teacher/reports" element={<Reports />} />
              <Route path="/teacher/weekly-reports/:id" element={<Weekly />} />
              <Route path="/teacher/me" element={<Me />} />
              <Route path="/teacher/profile" element={<Profile />} />
              <Route path="/teacher/poster" element={<Poster />} />
              <Route path="/teacher/student-photos/:id" element={<StudentPhotos />} />
              <Route path="/teacher/students" element={<Students />} />
            </>
          ) : (
            <>
              <Route path="/admin/workbench" element={<AdminWorkbench />} />
              <Route path="/admin/review-list" element={<ReviewList />} />
              <Route path="/admin/review-detail/:id" element={<ReviewDetail />} />
              <Route path="/admin/dictionary" element={<Dictionary />} />
              <Route path="/admin/calibration" element={<Calibration />} />
              <Route path="/admin/annotate" element={<Annotate />} />
            </>
          )}
          <Route path="*" element={<Navigate to={HOME} replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}
