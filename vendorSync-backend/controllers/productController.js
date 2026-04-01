const db = require('../config/db');

// ✅ CREATE PRODUCT
exports.createProduct = async (req, res) => {
  try {
    const { name, category, unit, min_stock_level } = req.body;

    await db.query(
      `INSERT INTO products (name, category, unit, min_stock_level)
       VALUES (?, ?, ?, ?)`,
      [name, category, unit, min_stock_level]
    );

    res.status(201).json({ message: 'Product created ✅' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const [products] = await db.query('SELECT * FROM products');

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getLowStockProducts = async (req, res) => {
  try {
    const [products] = await db.query(
      `SELECT * FROM products
       WHERE current_stock < min_stock_level`
    );

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, unit, min_stock_level } = req.body;

    await db.query(
      `UPDATE products
       SET name=?, category=?, unit=?, min_stock_level=?
       WHERE id=?`,
      [name, category, unit, min_stock_level, id]
    );

    res.json({ message: 'Product updated ✅' });

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query('DELETE FROM products WHERE id = ?', [id]);

    res.json({ message: 'Product deleted ✅' });

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};