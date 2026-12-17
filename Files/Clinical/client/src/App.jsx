import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import PageTransition from './components/common/PageTransition.jsx';
import { useAuth } from './hooks/useAuth.js';
import { ROLES } from './utils/constants.js';

import Landing from './pages/Landing.jsx';
import NotFound from './pages/NotFound.jsx';
import Profile from './pages/Profile.jsx';

import Login from './pages/Auth/Login.jsx';
import Signup from './pages/Auth/Signup.jsx';
import ForgotPassword from './pages/Auth/ForgotPassword.jsx';
import ResetPassword from './pages/Auth/ResetPassword.jsx';

import PatientDashboard from './pages/Patient/Dashboard.jsx';
import BookAppointment from './pages/Patient/BookAppointment.jsx';
import AppointmentHistory from './pages/Patient/AppointmentHistory.jsx';
import AppointmentDetails from './pages/Patient/AppointmentDetails.jsx';
import IntakeForm from './pages/Patient/IntakeForm.jsx';

import ReceptionDashboard from './pages/Reception/Dashboard.jsx';
import ManageAppointments from './pages/Reception/ManageAppointments.jsx';

import DoctorDashboard from './pages/Doctor/Dashboard.jsx';

import AdminDashboard from './pages/Admin/Dashboard.jsx';
import ManageUsers from './pages/Admin/ManageUsers.jsx';

const DASHBOARD_BY_ROLE = {
  [ROLES.PATIENT]: '/patient/dashboard',
  [ROLES.RECEPTIONIST]: '/reception/dashboard',
  [ROLES.DOCTOR]: '/doctor/dashboard',
  [ROLES.ADMIN]: '/admin/dashboard',
};

// Sends an already-authenticated user straight to their dashboard instead
// of the marketing landing page or auth forms.
const RedirectIfAuthenticated = ({ children }) => {
  const { user } = useAuth();
  if (user) return <Navigate to={DASHBOARD_BY_ROLE[user.role] || '/patient/dashboard'} replace />;
  return children;
};

const page = (element) => <PageTransition>{element}</PageTransition>;

function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<RedirectIfAuthenticated>{page(<Landing />)}</RedirectIfAuthenticated>} />
        <Route path="/login" element={<RedirectIfAuthenticated>{page(<Login />)}</RedirectIfAuthenticated>} />
        <Route path="/signup" element={<RedirectIfAuthenticated>{page(<Signup />)}</RedirectIfAuthenticated>} />
        <Route path="/forgot-password" element={page(<ForgotPassword />)} />
        <Route path="/reset-password/:token" element={page(<ResetPassword />)} />

        <Route path="/profile" element={<ProtectedRoute>{page(<Profile />)}</ProtectedRoute>} />

        {/* Patient */}
        <Route
          path="/patient/dashboard"
          element={<ProtectedRoute allowedRoles={[ROLES.PATIENT]}>{page(<PatientDashboard />)}</ProtectedRoute>}
        />
        <Route
          path="/patient/book-appointment"
          element={<ProtectedRoute allowedRoles={[ROLES.PATIENT]}>{page(<BookAppointment />)}</ProtectedRoute>}
        />
        <Route
          path="/patient/appointments"
          element={<ProtectedRoute allowedRoles={[ROLES.PATIENT]}>{page(<AppointmentHistory />)}</ProtectedRoute>}
        />
        <Route
          path="/patient/appointments/:id"
          element={<ProtectedRoute allowedRoles={[ROLES.PATIENT]}>{page(<AppointmentDetails />)}</ProtectedRoute>}
        />
        <Route
          path="/patient/appointments/:id/intake"
          element={<ProtectedRoute allowedRoles={[ROLES.PATIENT]}>{page(<IntakeForm />)}</ProtectedRoute>}
        />

        {/* Reception (also used by admin for appointment management) */}
        <Route
          path="/reception/dashboard"
          element={<ProtectedRoute allowedRoles={[ROLES.RECEPTIONIST]}>{page(<ReceptionDashboard />)}</ProtectedRoute>}
        />
        <Route
          path="/reception/appointments"
          element={
            <ProtectedRoute allowedRoles={[ROLES.RECEPTIONIST, ROLES.ADMIN]}>
              {page(<ManageAppointments />)}
            </ProtectedRoute>
          }
        />

        {/* Doctor */}
        <Route
          path="/doctor/dashboard"
          element={<ProtectedRoute allowedRoles={[ROLES.DOCTOR]}>{page(<DoctorDashboard />)}</ProtectedRoute>}
        />

        {/* Admin */}
        <Route
          path="/admin/dashboard"
          element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}>{page(<AdminDashboard />)}</ProtectedRoute>}
        />
        <Route
          path="/admin/users"
          element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}>{page(<ManageUsers />)}</ProtectedRoute>}
        />

        <Route path="/404" element={page(<NotFound />)} />
        <Route path="*" element={page(<NotFound />)} />
      </Routes>
    </AnimatePresence>
  );
}

export default App;
