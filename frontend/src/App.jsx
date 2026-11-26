import { useCallback, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import ManagerDashboard from './pages/ManagerDashboard.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';

function readSavedUser() {
  try {
    return JSON.parse(localStorage.getItem('messSaveUser')) || null;
  } catch {
    return null;
  }
}

function ProtectedRoute({ user, role, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== role) {
    return <Navigate to={user.role === 'manager' ? '/manager' : '/student'} replace />;
  }

  return children;
}

function App() {
  const [user, setUser] = useState(readSavedUser);

  function handleLogin({ token, user: signedInUser }) {
    localStorage.setItem('messSaveToken', token);
    localStorage.setItem('messSaveUser', JSON.stringify(signedInUser));
    setUser(signedInUser);
  }

  const updateUser = useCallback((updates) => {
    setUser((currentUser) => {
      const updatedUser = { ...currentUser, ...updates };
      localStorage.setItem('messSaveUser', JSON.stringify(updatedUser));
      return updatedUser;
    });
  }, []);

  function handleLogout() {
    localStorage.removeItem('messSaveToken');
    localStorage.removeItem('messSaveUser');
    setUser(null);
  }

  return (
    <BrowserRouter>
      <Navbar user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Home user={user} />} />
        <Route
          path="/login"
          element={user ? <Navigate to={user.role === 'manager' ? '/manager' : '/student'} replace /> : <Login onLogin={handleLogin} />}
        />
        <Route
          path="/student"
          element={
            <ProtectedRoute user={user} role="student">
              <StudentDashboard user={user} onUserUpdate={updateUser} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager"
          element={
            <ProtectedRoute user={user} role="manager">
              <ManagerDashboard user={user} />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
