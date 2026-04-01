import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Vendors from './pages/Vendors';
import Orders from './pages/Orders';
import Reports from './pages/Reports';
import Users from './pages/Users';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />

        {/* Protected routes — must be logged in */}
        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        } />

        <Route path="/products" element={
          <ProtectedRoute><Products /></ProtectedRoute>
        } />

        <Route path="/orders" element={
          <ProtectedRoute><Orders /></ProtectedRoute>
        } />

        {/* Admin & Manager only */}
        <Route path="/vendors" element={
          <RoleRoute roles={['admin', 'manager']}>
            <Vendors />
          </RoleRoute>
        } />

        {/* Admin only */}
        <Route path="/reports" element={
          <RoleRoute roles={['admin']}>
            <Reports />
          </RoleRoute>
        } />

        <Route path="/users" element={
  <RoleRoute roles={['admin']}>
    <Users />
  </RoleRoute>
} />


        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>

    </BrowserRouter>
  );
}

export default App;