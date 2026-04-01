// Import packages
const cors = require('cors');
const express = require('express');
const dotenv = require('dotenv');

// Load .env variables into process.env
dotenv.config();

// Import route files (we'll create these soon)
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const vendorRoutes = require('./routes/vendorRoutes');
const orderRoutes = require('./routes/orderRoutes');
const stockRoutes = require('./routes/stockRoutes');     
const reportRoutes = require('./routes/reportRoutes'); 

// Create the express app
const app = express();

// MIDDLEWARE — parse incoming JSON requests
// Without this, req.body will be undefined
app.use(express.json());

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://vendorsync.vercel.app'  // ← your vercel URL (update after deploy)
  ],
  credentials: true
}));

// ROUTES — tell express which file handles which URL
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/stock', stockRoutes);       
app.use('/api/reports', reportRoutes);    

// A simple test route
app.get('/', (req, res) => {
  res.send('VendorSync API is running ✅');
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`VendorSync server running on port ${PORT}`);
});