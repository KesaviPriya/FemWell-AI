import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store.js';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { useAuth } from './hooks/useAuth.js';
import Loader from './components/common/Loader.jsx';

// Layouts
import DashboardLayout from './components/layout/DashboardLayout.jsx';
import AuthLayout from './components/layout/AuthLayout.jsx';

// Public Pages
import LandingPage from './pages/LandingPage.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import VerifyEmail from './pages/VerifyEmail.jsx';
import OAuthSuccess from './pages/OAuthSuccess.jsx';

import Dashboard from './pages/Dashboard.jsx';
import AssessmentPage from './pages/AssessmentPage.jsx';
import AssessmentResultPage from './pages/AssessmentResultPage.jsx';
import CervicalAssessment from './pages/assessments/CervicalAssessment.jsx';
import EndometrialAssessment from './pages/assessments/EndometrialAssessment.jsx';
import ReportUploadPage from './pages/ReportUploadPage.jsx';
import ReportDetailPage from './pages/ReportDetailPage.jsx';
import WellnessPage from './pages/WellnessPage.jsx';
import JournalPage from './pages/JournalPage.jsx';
import HealthPassportPage from './pages/HealthPassportPage.jsx';
import Profile from './pages/Profile.jsx';

// New Premium Pages
import MenstrualPage from './pages/MenstrualPage.jsx';
import NutritionPage from './pages/NutritionPage.jsx';
import FitnessPage from './pages/FitnessPage.jsx';
import ChatbotPage from './pages/ChatbotPage.jsx';
import BlogPage from './pages/BlogPage.jsx';
import BlogPostDetailPage from './pages/BlogPostDetailPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import NotFound from './pages/NotFound.jsx';

// Doctor Pages
import DoctorDashboard from './pages/DoctorDashboard.jsx';
import DoctorPatientDetailPage from './pages/DoctorPatientDetailPage.jsx';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard.jsx';

// Session Loader and Routing wrapper
const SessionWrapper = () => {
  const { fetchMe, isAuthenticated } = useAuth();
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    const checkUserSession = async () => {
      try {
        await fetchMe();
      } catch (err) {
        // No session token cached
      } finally {
        setCheckingSession(false);
      }
    };
    checkUserSession();
  }, []);

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-surface-darkPrimary flex flex-col items-center justify-center gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">
          Establishing Secure Session...
        </span>
      </div>
    );
  }

  return <Outlet />;
};

// Route protection guards
const PatientGuard = ({ allowedRoles = ['user', 'doctor', 'admin'] }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user && !allowedRoles.includes(user.role)) {
    // If clinician attempts to access user dashboard, redirect
    if (user.role === 'doctor') return <Navigate to="/doctor/dashboard" replace />;
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Session check wrapper */}
      <Route element={<SessionWrapper />}>
        {/* Public Landing */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/oauth-success" element={<OAuthSuccess />} />

        {/* Auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
        </Route>

        {/* Private Patient Dashboard routes */}
        <Route element={<PatientGuard allowedRoles={['user']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/assessment" element={<AssessmentPage />} />
            <Route path="/assessment/cervical" element={<CervicalAssessment />} />
            <Route path="/assessment/endometrial" element={<EndometrialAssessment />} />
            <Route path="/assessment/result/:id" element={<AssessmentResultPage />} />
            <Route path="/report/upload" element={<ReportUploadPage />} />
            <Route path="/report/details/:id" element={<ReportDetailPage />} />
            <Route path="/wellness" element={<WellnessPage />} />
            <Route path="/journal" element={<JournalPage />} />
            <Route path="/passport" element={<HealthPassportPage />} />
            <Route path="/menstrual" element={<MenstrualPage />} />
            <Route path="/nutrition" element={<NutritionPage />} />
            <Route path="/fitness" element={<FitnessPage />} />
            <Route path="/chatbot" element={<ChatbotPage />} />
            <Route path="/learn" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPostDetailPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Profile />} />
          </Route>
        </Route>

        {/* Private Doctor routes */}
        <Route element={<PatientGuard allowedRoles={['doctor']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
            <Route path="/doctor/patient/:id" element={<DoctorPatientDetailPage />} />
          </Route>
        </Route>

        {/* Private Admin routes */}
        <Route element={<PatientGuard allowedRoles={['admin']} />}>
          <Route element={<DashboardLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
          </Route>
        </Route>

        {/* Catch-all fallback */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
