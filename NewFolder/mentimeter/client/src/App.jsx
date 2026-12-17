import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SuperAuthProvider } from './context/SuperAuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/shared/ProtectedRoute';
import ProtectedSuperRoute from './components/super/ProtectedSuperRoute';

// Auth
import Login from './pages/auth/Login';

// Admin
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import QuizManager from './pages/admin/QuizManager';
import QuizEditor from './pages/admin/QuizEditor';
import Analytics from './pages/admin/Analytics';
import QuestionAnalytics from './pages/admin/QuestionAnalytics';

// Student
import QuestionPage from './pages/student/QuestionPage';
import LeaderboardPage from './pages/student/LeaderboardPage';

// Super Admin
import SuperLogin from './pages/super/SuperLogin';
import SuperLayout from './pages/super/SuperLayout';
import SuperDashboard from './pages/super/SuperDashboard';
import AllAdmins from './pages/super/AllAdmins';
import AdminDetail from './pages/super/AdminDetail';

export default function App() {
  return (
    <AuthProvider>
      <SuperAuthProvider>
        <SocketProvider>
          <Routes>
            {/* Public student routes */}
            <Route path="/q/:questionId" element={<QuestionPage />} />
            <Route path="/q/:questionId/leaderboard" element={<LeaderboardPage />} />

            {/* Admin auth */}
            <Route path="/admin/login" element={<Login />} />

            {/* Protected admin routes */}
            <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="quizzes" element={<QuizManager />} />
              <Route path="quizzes/:quizId" element={<QuizEditor />} />
              <Route path="quizzes/:quizId/analytics" element={<Analytics />} />
              <Route path="quizzes/:quizId/questions/:questionId/analytics" element={<QuestionAnalytics />} />
            </Route>

            {/* Super admin auth */}
            <Route path="/super/login" element={<SuperLogin />} />

            {/* Protected super admin routes */}
            <Route path="/super" element={<ProtectedSuperRoute><SuperLayout /></ProtectedSuperRoute>}>
              <Route index element={<SuperDashboard />} />
              <Route path="admins" element={<AllAdmins />} />
              <Route path="admins/:adminId" element={<AdminDetail />} />
            </Route>

            <Route path="/" element={<Navigate to="/admin" replace />} />
          </Routes>
        </SocketProvider>
      </SuperAuthProvider>
    </AuthProvider>
  );
}
