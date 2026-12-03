import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Toast from './components/Toast';
import { AuthProvider } from './context/AuthContext';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import ResumeFormPage from './pages/ResumeFormPage';
import ResumePreviewPage from './pages/ResumePreviewPage';
import SignupPage from './pages/SignupPage';

export default function App() {
  const [toast, setToast] = useState(null);

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#FFF8F9] text-[#1F2430] flex flex-col">
          <Navbar />

          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/signup" element={<SignupPage onToast={setToast} />} />
              <Route path="/login" element={<LoginPage onToast={setToast} />} />

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage onToast={setToast} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/resumes/new"
                element={
                  <ProtectedRoute>
                    <ResumeFormPage onToast={setToast} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/resumes/:id/edit"
                element={
                  <ProtectedRoute>
                    <ResumeFormPage onToast={setToast} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/resumes/:id"
                element={
                  <ProtectedRoute>
                    <ResumePreviewPage onToast={setToast} />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>

          <Toast toast={toast} onDismiss={() => setToast(null)} />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
