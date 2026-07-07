import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar      from './components/Navbar';
import Home        from './pages/Home';
import DetailKos   from './pages/DetailKos';
import Login       from './pages/Login';
import Register    from './pages/Register';
import Dashboard   from './pages/Dashboard';
import TambahKos   from './pages/TambahKos';
import MyRequests  from './pages/MyRequests';
import MyBookings  from './pages/MyBookings';
import EditProfil  from './pages/EditProfil';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 40 }}>Memuat...</div>;
  return user ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/"            element={<Home />} />
          <Route path="/kos/:id"     element={<DetailKos />} />
          <Route path="/login"       element={<Login />} />
          <Route path="/register"    element={<Register />} />
          <Route path="/dashboard"   element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/tambah-kos"  element={<PrivateRoute><TambahKos /></PrivateRoute>} />
          <Route path="/requests"    element={<PrivateRoute><MyRequests /></PrivateRoute>} />
          <Route path="/bookings"    element={<PrivateRoute><MyBookings /></PrivateRoute>} />
          <Route path="/edit-profil" element={<PrivateRoute><EditProfil /></PrivateRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;