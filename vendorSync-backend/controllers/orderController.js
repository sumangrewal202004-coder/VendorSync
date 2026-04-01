const db = require('../config/db');

// ✅ CREATE PURCHASE ORDER (Manager raises a PO)
exports.createOrder = async (req, res) => {
  try {
    const { vendor_id, items } = req.body;
    const manager_id = req.user.id;

    // items = [{ product_id, quantity, unit_price }, ...]

    // Step 1 — Create the purchase order
    const [orderResult] = await db.query(
      'INSERT INTO purchase_orders (manager_id, vendor_id) VALUES (?, ?)',
      [manager_id, vendor_id]
    );

    const orderId = orderResult.insertId;

    // Step 2 — Insert each item into order_items
    for (const item of items) {
      await db.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.unit_price]
      );
    }

    res.status(201).json({ message: 'Purchase order created ✅', orderId });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ GET ALL ORDERS (Admin & Manager see all)
exports.getAllOrders = async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT 
        po.id,
        po.status,
        po.created_at,
        u.name AS manager_name,
        v.company_name AS vendor_name
       FROM purchase_orders po
       JOIN users u ON po.manager_id = u.id
       JOIN vendors v ON po.vendor_id = v.id
       ORDER BY po.created_at DESC`
    );

    res.json(orders);

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ GET ORDERS FOR LOGGED IN VENDOR ONLY
exports.getVendorOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    // First get vendor id from user id
    const [vendorRows] = await db.query(
      'SELECT id FROM vendors WHERE user_id = ?',
      [userId]
    );

    if (vendorRows.length === 0) {
      return res.status(404).json({ message: 'Vendor profile not found' });
    }

    const vendorId = vendorRows[0].id;

    const [orders] = await db.query(
      `SELECT 
        po.id,
        po.status,
        po.created_at,
        u.name AS manager_name
       FROM purchase_orders po
       JOIN users u ON po.manager_id = u.id
       WHERE po.vendor_id = ?
       ORDER BY po.created_at DESC`,
      [vendorId]
    );

    res.json(orders);

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ GET SINGLE ORDER WITH ITEMS
exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    // Get order details
    const [orders] = await db.query(
      `SELECT 
        po.id,
        po.status,
        po.created_at,
        u.name AS manager_name,
        v.company_name AS vendor_name
       FROM purchase_orders po
       JOIN users u ON po.manager_id = u.id
       JOIN vendors v ON po.vendor_id = v.id
       WHERE po.id = ?`,
      [id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Get all items inside this order
    const [items] = await db.query(
      `SELECT 
        oi.quantity,
        oi.unit_price,
        p.name AS product_name,
        p.unit
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [id]
    );

    res.json({ order: orders[0], items });

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ UPDATE ORDER STATUS (Vendor updates to dispatched/delivered, Manager can cancel)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userRole = req.user.role;

    // Role based status permission
    const vendorAllowed = ['dispatched', 'delivered'];
    const managerAllowed = ['cancelled'];

    if (userRole === 'vendor' && !vendorAllowed.includes(status)) {
      return res.status(403).json({ message: 'Vendors can only set dispatched or delivered' });
    }

    if (userRole === 'manager' && !managerAllowed.includes(status)) {
      return res.status(403).json({ message: 'Managers can only cancel orders' });
    }

    // Update the status
    await db.query(
      'UPDATE purchase_orders SET status = ? WHERE id = ?',
      [status, id]
    );

    // ⭐ If delivered → auto update stock
    if (status === 'delivered') {
      // Get all items in this order
      const [items] = await db.query(
        'SELECT product_id, quantity FROM order_items WHERE order_id = ?',
        [id]
      );

      for (const item of items) {
        // Increase current_stock in products table
        await db.query(
          'UPDATE products SET current_stock = current_stock + ? WHERE id = ?',
          [item.quantity, item.product_id]
        );

        // Log the stock movement
        await db.query(
          `INSERT INTO stock_movements 
            (product_id, movement_type, quantity, reference_order_id, note)
           VALUES (?, 'in', ?, ?, ?)`,
          [item.product_id, item.quantity, id, `Stock received from order #${id}`]
        );
      }
    }

    res.json({ message: `Order status updated to ${status} ✅` });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};