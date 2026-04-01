import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: '', unit_price: '' }]);

  useEffect(() => {
    fetchOrders();
    if (user?.role === 'manager') {
      fetchVendorsAndProducts();
    }
  }, []);

  const fetchOrders = async () => {
    try {
      const endpoint = user?.role === 'vendor' ? '/orders/my-orders' : '/orders';
      const res = await API.get(endpoint);
      setOrders(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVendorsAndProducts = async () => {
    try {
      const [vendorsRes, productsRes] = await Promise.all([
        API.get('/vendors'),
        API.get('/products')
      ]);
      setVendors(vendorsRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  const addItem = () => {
    setItems([...items, { product_id: '', quantity: '', unit_price: '' }]);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    try {
      await API.post('/orders', {
        vendor_id: selectedVendor,
        items
      });
      setShowForm(false);
      setSelectedVendor('');
      setItems([{ product_id: '', quantity: '', unit_price: '' }]);
      fetchOrders();
    } catch (error) {
      console.error(error);
    }
  };

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await API.patch(`/orders/${orderId}/status`, { status });
      fetchOrders();
    } catch (error) {
      console.error(error);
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Purchase Orders</h2>
            <p className="text-gray-500 text-sm mt-1">Track all procurement orders</p>
          </div>
          {user?.role === 'manager' && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              + New Order
            </button>
          )}
        </div>

        {/* Create Order Form */}
        {showForm && (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Create Purchase Order</h3>
            <form onSubmit={handleCreateOrder} className="space-y-4">

              {/* Vendor Select */}
              <div>
                <label className="text-sm text-gray-600 mb-1 block">Select Vendor</label>
                <select
                  value={selectedVendor}
                  onChange={(e) => setSelectedVendor(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">-- Select Vendor --</option>
                  {vendors.map(v => (
                    <option key={v.id} value={v.id}>{v.company_name}</option>
                  ))}
                </select>
              </div>

              {/* Order Items */}
              <div>
                <label className="text-sm text-gray-600 mb-2 block">Order Items</label>
                {items.map((item, index) => (
                  <div key={index} className="grid grid-cols-4 gap-3 mb-2">
                    <select
                      value={item.product_id}
                      onChange={(e) => updateItem(index, 'product_id', e.target.value)}
                      required
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">-- Product --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Quantity"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                      required
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="number"
                      placeholder="Unit Price"
                      value={item.unit_price}
                      onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="text-red-500 text-sm hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addItem}
                  className="text-blue-600 text-sm hover:underline mt-1"
                >
                  + Add another item
                </button>
              </div>

              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit"
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Create Order
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Orders Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <p className="text-center py-10 text-gray-400">Loading...</p>
          ) : orders.length === 0 ? (
            <p className="text-center py-10 text-gray-400">No orders found</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-left">
                <tr>
                  <th className="px-6 py-3">Order #</th>
                  {user?.role !== 'vendor' && <th className="px-6 py-3">Vendor</th>}
                  <th className="px-6 py-3">Manager</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-800">#{order.id}</td>
                    {user?.role !== 'vendor' && (
                      <td className="px-6 py-4 text-gray-600">{order.vendor_name}</td>
                    )}
                    <td className="px-6 py-4 text-gray-600">{order.manager_name}</td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {/* Vendor actions */}
                      {user?.role === 'vendor' && order.status === 'pending' && (
                        <button
                          onClick={() => handleStatusUpdate(order.id, 'dispatched')}
                          className="text-blue-600 hover:underline text-xs font-medium"
                        >
                          Mark Dispatched
                        </button>
                      )}
                      {user?.role === 'vendor' && order.status === 'dispatched' && (
                        <button
                          onClick={() => handleStatusUpdate(order.id, 'delivered')}
                          className="text-green-600 hover:underline text-xs font-medium"
                        >
                          Mark Delivered
                        </button>
                      )}
                      {/* Manager actions */}
                      {user?.role === 'manager' && order.status === 'pending' && (
                        <button
                          onClick={() => handleStatusUpdate(order.id, 'cancelled')}
                          className="text-red-500 hover:underline text-xs font-medium"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>
    </div>
  );
};

export default Orders;