import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { AwardsPage } from './pages/AwardsPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { NominatePage } from './pages/NominatePage';
import { MyNominationsPage } from './pages/MyNominationsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <div className="min-h-screen flex flex-col gala-gradient-bg">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/awards" element={<AwardsPage />} />
                  <Route path="/login" element={<AuthPage initialMode="login" />} />
                  <Route path="/register" element={<AuthPage initialMode="register" />} />

                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute requiredRole="user">
                        <CustomerDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/nominate"
                    element={
                      <ProtectedRoute requiredRole="user">
                        <NominatePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-nominations"
                    element={
                      <ProtectedRoute requiredRole="user">
                        <MyNominationsPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute requiredRole="admin">
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>

              <footer className="border-t border-[var(--border-subtle)] py-6 mt-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                  <span>OCAI Awards 2026 • Nomination &amp; Management System (Fictional Sample Data)</span>
                  <span>Built for IdiaOne Events Assessment</span>
                </div>
              </footer>
            </div>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
