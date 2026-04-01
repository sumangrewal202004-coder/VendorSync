import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockCount: 0,
    totalVendors: 0,
    totalOrders: 0
  });
  const [lowStockItems, setLowStockItems] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch all data in parallel
      const [productsRes, lowStockRes, ordersRes] = await Promise.all([
        API.get('/products'),
        API.get('/products/low-stock'),
        API.get('/orders')
      ]);

      // Vendors only for admin & manager
      let vendorsCount = 0;
      if (user?.role !== 'vendor') {
        const vendorsRes = await API.get('/vendors');
        vendorsCount = vendorsRes.data.length;
      }

      setStats({
        totalProducts: productsRes.data.length,
        lowStockCount: lowStockRes.data.length,
        totalVendors: vendorsCount,
        totalOrders: ordersRes.data.length
      });

      setLowStockItems(lowStockRes.data.slice(0, 5));
      setRecentOrders(ordersRes.data.slice(0, 5));

    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const statusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-700',
      dispatched: 'bg-blue-100 text-blue-700',
      delivered: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Welcome */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800">
            Welcome back, {user?.name} 👋
          </h2>
          <p className="text-gray-500 mt-1">
            Here's what's happening today.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Products" value={stats.totalProducts} color="blue" />
          <StatCard title="Low Stock Alerts" value={stats.lowStockCount} color="red" />
          {user?.role !== 'vendor' && (
            <StatCard title="Total Vendors" value={stats.totalVendors} color="green" />
          )}
          <StatCard title="Total Orders" value={stats.totalOrders} color="purple" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Low Stock Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              ⚠️ Low Stock Items
            </h3>
            {lowStockItems.length === 0 ? (
              <p className="text-gray-400 text-sm">All stock levels are healthy ✅</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="pb-2">Product</th>
                    <th className="pb-2">Current</th>
                    <th className="pb-2">Minimum</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockItems.map(item => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="py-2 font-medium text-gray-700">{item.name}</td>
                      <td className="py-2 text-red-500 font-semibold">{item.current_stock} {item.unit}</td>
                      <td className="py-2 text-gray-500">{item.min_stock_level} {item.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              📋 Recent Orders
            </h3>
            {recentOrders.length === 0 ? (
              <p className="text-gray-400 text-sm">No orders yet</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="pb-2">Order #</th>
                    <th className="pb-2">Vendor</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(order => (
                    <tr key={order.id} className="border-b last:border-0">
                      <td className="py-2 text-gray-700 font-medium">#{order.id}</td>
                      <td className="py-2 text-gray-600">{order.vendor_name}</td>
                      <td className="py-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

// Reusable stat card component
const StatCard = ({ title, value, color }) => {
  const colors = {
    blue: 'text-blue-600 bg-blue-50',
    red: 'text-red-500 bg-red-50',
    green: 'text-green-600 bg-green-50',
    purple: 'text-purple-600 bg-purple-50',
  };

   const icons = {
    blue: '📦',
    red: '⚠️',
    green: '🏭',
    purple: '📋',
  };
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center justify-center gap-4">
      {/* Icon circle */}
      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl ${colors[color]}`}>
        {icons[color]}
      </div>
      {/* Text */}
      <div className='flex items-center justify-center gap-4'>
        <p className="text-l text-gray-500 ">{title}</p>
        <p className={`text-3xl font-bold  ${colors[color].split(' ')[0]}`}>{value}</p>
      </div>
    </div>
  );
};

export default Dashboard;