import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthLayout } from './layouts/AuthLayout.jsx';
import { DashboardLayout } from './layouts/DashboardLayout.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { DashboardHomePage } from './pages/DashboardHomePage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { OfficeTasksPage } from './pages/OfficeTasksPage.jsx';
import { HabitsPage } from './pages/HabitsPage.jsx';
import { ExpensesPage } from './pages/ExpensesPage.jsx';
import { InvestmentsPage } from './pages/InvestmentsPage.jsx';
import { LearningPage } from './pages/LearningPage.jsx';
import { ReviewsPage } from './pages/ReviewsPage.jsx';
import { GoalsPage } from './pages/GoalsPage.jsx';
import { CalendarPage } from './pages/CalendarPage.jsx';
import { AnalyticsPage } from './pages/AnalyticsPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<DashboardHomePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/learning" element={<LearningPage />} />
          <Route path="/office" element={<OfficeTasksPage />} />
          <Route path="/habits" element={<HabitsPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/investments" element={<InvestmentsPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
        </Route>
      </Route>

      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
