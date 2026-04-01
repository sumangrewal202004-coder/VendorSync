const db = require('../config/db');

// ✅ STOCK SUMMARY REPORT
exports.stockSummary = async (req, res) => {
  try {
    const [products] = await db.query(
      `SELECT 
        id,
        name,
        category,
        unit,
        current_stock,
        min_stock_level,
        CASE 
          WHEN current_stock < min_stock_level THEN 'Low Stock ⚠️'
          ELSE 'Sufficient ✅'
        END AS stock_status
       FROM products
       ORDER BY stock_status DESC`
    );

    res.json(products);

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ VENDOR WISE ORDER REPORT
exports.vendorOrderReport = async (req, res) => {
  try {
    const [report] = await db.query(
      `SELECT 
        v.company_name,
        COUNT(po.id) AS total_orders,
        SUM(CASE WHEN po.status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
        SUM(CASE WHEN po.status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN po.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled
       FROM vendors v
       LEFT JOIN purchase_orders po ON v.id = po.vendor_id
       GROUP BY v.id, v.company_name`
    );

    res.json(report);

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ ORDER HISTORY REPORT with date filter
exports.orderHistory = async (req, res) => {
  try {
    const { from, to } = req.query;

    let query = `
      SELECT 
        po.id,
        po.status,
        po.created_at,
        u.name AS manager_name,
        v.company_name AS vendor_name
      FROM purchase_orders po
      JOIN users u ON po.manager_id = u.id
      JOIN vendors v ON po.vendor_id = v.id
    `;

    const params = [];

    // Dynamically add date filter if provided
    if (from && to) {
      query += ' WHERE po.created_at BETWEEN ? AND ?';
      params.push(from, to);
    }

    query += ' ORDER BY po.created_at DESC';

    const [orders] = await db.query(query, params);

    res.json(orders);

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};