import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ParticleBackground } from './components/ParticleBackground';
import { ToastContainer } from './components/ToastContainer';
import { AgentApp } from './pages/AgentApp';
import { ExecutiveView } from './pages/ExecutiveView';
import { LoginPage } from './pages/LoginPage';
import { ManagerDashboard } from './pages/ManagerDashboard';
import { useRecoverStore } from './store/useRecoverStore';

function RoleGuard({ allowedRole, children }) {
  const role = useRecoverStore((s) => s.role);
  if (role !== allowedRole) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="relative min-h-screen text-[#14181F]">
        <ParticleBackground />
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/agent"
            element={
              <RoleGuard allowedRole="agent">
                <AgentApp />
              </RoleGuard>
            }
          />
          <Route
            path="/manager"
            element={
              <RoleGuard allowedRole="manager">
                <ManagerDashboard />
              </RoleGuard>
            }
          />
          <Route
            path="/executive"
            element={
              <RoleGuard allowedRole="executive">
                <ExecutiveView />
              </RoleGuard>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </div>
    </BrowserRouter>
  );
}
