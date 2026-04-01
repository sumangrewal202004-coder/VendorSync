const db = require('../config/db');

// ✅ GET ALL STOCK MOVEMENTS (full audit trail)
exports.getStockMovements = async (req, res) => {
  try {
    const [movements] = await db.query(
      `SELECT 
        sm.id,
        sm.movement_type,
        sm.quantity,
        sm.note,
        sm.created_at,
        p.name AS product_name,
        p.unit
       FROM stock_movements sm
       JOIN products p ON sm.product_id = p.id
       ORDER BY sm.created_at DESC`
    );

    res.json(movements);

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ GET STOCK MOVEMENTS FOR ONE PRODUCT
exports.getProductMovements = async (req, res) => {
  try {
    const { productId } = req.params;

    const [movements] = await db.query(
      `SELECT 
        sm.id,
        sm.movement_type,
        sm.quantity,
        sm.note,
        sm.created_at
       FROM stock_movements sm
       WHERE sm.product_id = ?
       ORDER BY sm.created_at DESC`,
      [productId]
    );

    res.json(movements);

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ MANUAL STOCK OUT (manager records stock used at site)
exports.manualStockOut = async (req, res) => {
  try {
    const { product_id, quantity, note } = req.body;

    // Step 1 — Check if enough stock exists
    const [products] = await db.query(
      'SELECT current_stock FROM products WHERE id = ?',
      [product_id]
    );

    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (products[0].current_stock < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    // Step 2 — Reduce stock
    await db.query(
      'UPDATE products SET current_stock = current_stock - ? WHERE id = ?',
      [quantity, product_id]
    );

    // Step 3 — Log movement
    await db.query(
      `INSERT INTO stock_movements 
        (product_id, movement_type, quantity, note)
       VALUES (?, 'out', ?, ?)`,
      [product_id, quantity, note || 'Manual stock out']
    );

    res.json({ message: 'Stock updated ✅' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};