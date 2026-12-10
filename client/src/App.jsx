import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Pages
import LoginPage from './pages/LoginPage.jsx';
import UnauthorizedPage from './pages/UnauthorizedPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import IntroPage from './pages/IntroPage.jsx'; // <-- Make sure this file exists!

// Admin
import AdminDashboard from './admin/AdminDashboard.jsx';

// Student
import WaitingRoom from './student/WaitingRoom.jsx';
import StudentDashboard from './student/StudentDashboard.jsx';

function HomeRedirect() {
  const { user, token } = useAuth();

  // If NOT logged in, go to the Cinematic Intro
  if (!token || !user) return <Navigate to="/intro" replace />;

  // If logged in, go to the correct dashboard
  return <Navigate to={user.role === 'admin' ? '/admin' : '/waiting'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <Routes>
            {/* Main Routing */}
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/intro" element={<IntroPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* Admin Routes */}
            <Route element={<ProtectedRoute role="admin" />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>

            {/* Student Routes */}
            <Route element={<ProtectedRoute role="student" />}>
              <Route path="/waiting" element={<WaitingRoom />} />
              <Route path="/quiz" element={<StudentDashboard />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}