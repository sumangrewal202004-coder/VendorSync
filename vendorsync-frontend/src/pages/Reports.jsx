import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import API from '../api/axios';

const Reports = () => {
  const [stockReport, setStockReport] = useState([]);
  const [vendorReport, setVendorReport] = useState([]);
  const [orderHistory, setOrderHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('stock');
  const [dateFilter, setDateFilter] = useState({ from: '', to: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStockReport();
    fetchVendorReport();
    fetchOrderHistory();
  }, []);

  const fetchStockReport = async () => {
    try {
      const res = await API.get('/reports/stock');
      setStockReport(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchVendorReport = async () => {
    try {
      const res = await API.get('/reports/vendors');
      setVendorReport(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchOrderHistory = async () => {
    setLoading(true);
    try {
      const params = dateFilter.from && dateFilter.to
        ? `?from=${dateFilter.from}&to=${dateFilter.to}`
        : '';
      const res = await API.get(`/reports/orders${params}`);
      setOrderHistory(res.data);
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
    return colors[status] || 'bg-gray-100 text-gray-600';
  };

  const tabs = ['stock', 'vendors', 'orders'];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-8">

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Reports</h2>
          <p className="text-gray-500 text-sm mt-1">Analytics and summaries for BuildCore</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'stock' ? '📦 Stock' : tab === 'vendors' ? '🏭 Vendors' : '📋 Orders'}
            </button>
          ))}
        </div>

        {/* Stock Report Tab */}
        {activeTab === 'stock' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-left">
                <tr>
                  <th className="px-6 py-3">Product</th>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Current Stock</th>
                  <th className="px-6 py-3">Min Level</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {stockReport.map(item => (
                  <tr key={item.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-800">{item.name}</td>
                    <td className="px-6 py-4 text-gray-600">{item.category}</td>
                    <td className="px-6 py-4 font-semibold text-gray-800">
                      {item.current_stock} {item.unit}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {item.min_stock_level} {item.unit}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        item.stock_status.includes('Low')
                          ? 'bg-red-100 text-red-600'
                          : 'bg-green-100 text-green-600'
                      }`}>
                        {item.stock_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Vendor Report Tab */}
        {activeTab === 'vendors' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-left">
                <tr>
                  <th className="px-6 py-3">Vendor</th>
                  <th className="px-6 py-3">Total Orders</th>
                  <th className="px-6 py-3">Delivered</th>
                  <th className="px-6 py-3">Pending</th>
                  <th className="px-6 py-3">Cancelled</th>
                </tr>
              </thead>
              <tbody>
                {vendorReport.map((v, i) => (
                  <tr key={i} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-800">{v.company_name}</td>
                    <td className="px-6 py-4 text-gray-700 font-semibold">{v.total_orders}</td>
                    <td className="px-6 py-4 text-green-600 font-medium">{v.delivered}</td>
                    <td className="px-6 py-4 text-yellow-600 font-medium">{v.pending}</td>
                    <td className="px-6 py-4 text-red-500 font-medium">{v.cancelled}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Order History Tab */}
        {activeTab === 'orders' && (
          <div>
            {/* Date Filter */}
            <div className="flex gap-4 mb-4 items-end">
              <div>
                <label className="text-sm text-gray-600 mb-1 block">From</label>
                <input
                  type="date"
                  value={dateFilter.from}
                  onChange={(e) => setDateFilter({ ...dateFilter, from: e.target.value })}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600 mb-1 block">To</label>
                <input
                  type="date"
                  value={dateFilter.to}
                  onChange={(e) => setDateFilter({ ...dateFilter, to: e.target.value })}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={fetchOrderHistory}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
              >
                Filter
              </button>
              <button
                onClick={() => { setDateFilter({ from: '', to: '' }); fetchOrderHistory(); }}
                className="border border-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50"
              >
                Reset
              </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {loading ? (
                <p className="text-center py-10 text-gray-400">Loading...</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-left">
                    <tr>
                      <th className="px-6 py-3">Order #</th>
                      <th className="px-6 py-3">Vendor</th>
                      <th className="px-6 py-3">Manager</th>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderHistory.map(order => (
                      <tr key={order.id} className="border-t border-gray-100 hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-800">#{order.id}</td>
                        <td className="px-6 py-4 text-gray-600">{order.vendor_name}</td>
                        <td className="px-6 py-4 text-gray-600">{order.manager_name}</td>
                        <td className="px-6 py-4 text-gray-500">
                          {new Date(order.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusColor(order.status)}`}>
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
        )}

      </div>
    </div>
  );
};

export default Reports;