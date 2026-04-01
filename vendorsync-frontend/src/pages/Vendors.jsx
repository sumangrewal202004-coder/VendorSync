import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Vendors = () => {
  const { user } = useAuth();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    company_name: '', contact_number: '', address: ''
  });

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const res = await API.get('/vendors');
      setVendors(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/vendors', form);
      setShowForm(false);
      setForm({ name: '', email: '', password: '', company_name: '', contact_number: '', address: '' });
      fetchVendors();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vendor?')) return;
    try {
      await API.delete(`/vendors/${id}`);
      fetchVendors();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Vendors</h2>
            <p className="text-gray-500 text-sm mt-1">Manage your suppliers</p>
          </div>
          {user?.role === 'admin' && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              + Add Vendor
            </button>
          )}
        </div>

        {/* Add Vendor Form */}
        {showForm && (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Add New Vendor</h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              {[
                { label: 'Contact Person Name', key: 'name', type: 'text' },
                { label: 'Email', key: 'email', type: 'email' },
                { label: 'Password', key: 'password', type: 'password' },
                { label: 'Company Name', key: 'company_name', type: 'text' },
                { label: 'Contact Number', key: 'contact_number', type: 'text' },
                { label: 'Address', key: 'address', type: 'text' },
              ].map(field => (
                <div key={field.key}>
                  <label className="text-sm text-gray-600 mb-1 block">{field.label}</label>
                  <input
                    type={field.type}
                    value={form[field.key]}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
              <div className="col-span-2 flex gap-3 justify-end">
                <button type="button" onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit"
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Create Vendor
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Vendors Grid */}
        {loading ? (
          <p className="text-center py-10 text-gray-400">Loading...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vendors.map(vendor => (
              <div key={vendor.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-800">{vendor.company_name}</h3>
                    <p className="text-sm text-gray-500">{vendor.contact_person}</p>
                  </div>
                  <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">Vendor</span>
                </div>
                <div className="space-y-1 text-sm text-gray-600">
                  <p>📧 {vendor.email}</p>
                  <p>📞 {vendor.contact_number}</p>
                  <p>📍 {vendor.address}</p>
                </div>
                {user?.role === 'admin' && (
                  <button
                    onClick={() => handleDelete(vendor.id)}
                    className="mt-4 text-red-500 hover:text-red-700 text-xs font-medium"
                  >
                    Delete Vendor
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Vendors;