import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">

      {/* Logo */}
      <h1 className="text-xl font-bold text-blue-600 hover:cursor-pointer">VendorSync</h1>

      {/* Links based on role */}
      <div className="flex gap-6 text-sm font-medium text-gray-600">
        <Link to="/dashboard" className="hover:text-blue-600">Dashboard</Link>
        {user?.role === 'admin' && (
  <Link to="/users" className="hover:text-blue-600">Users</Link>
)}
        <Link to="/products" className="hover:text-blue-600">Products</Link>

        {/* Only admin & manager see vendors */}
        {['admin', 'manager'].includes(user?.role) && (
          <Link to="/vendors" className="hover:text-blue-600">Vendors</Link>
        )}

        <Link to="/orders" className="hover:text-blue-600">Orders</Link>

        {/* Only admin sees reports */}
        {user?.role === 'admin' && (
          <Link to="/reports" className="hover:text-blue-600">Reports</Link>
        )}
      </div>

      {/* User info + logout */}
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-500 hover:cursor-pointer">
          {user?.name}
          <span className="ml-2 bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full capitalize hover:cursor-pointer">
            {user?.role}
          </span>
        </span>
        <button
          onClick={handleLogout}
          className="text-sm text-red-500 hover:text-red-700 hover:cursor-pointer font-medium"
        >
          Logout
        </button>
      </div>

    </nav>
  );
};

export default Navbar;