const db = require('../config/db');
const bcrypt = require('bcryptjs');

// ✅ CREATE VENDOR (Admin creates a user account + vendor profile)
exports.createVendor = async (req, res) => {
  try {
    const { name, email, password, company_name, contact_number, address } = req.body;

    // Step 1 — Check if email already exists
    const [existing] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    // Step 2 — Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Step 3 — Create user with role 'vendor'
    const [userResult] = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'vendor']
    );

    // Step 4 — Get the newly created user's id
    const userId = userResult.insertId;

    // Step 5 — Create vendor profile linked to that user
    await db.query(
      'INSERT INTO vendors (user_id, company_name, contact_number, address) VALUES (?, ?, ?, ?)',
      [userId, company_name, contact_number, address]
    );

    res.status(201).json({ message: 'Vendor created successfully ✅' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ GET ALL VENDORS
exports.getVendors = async (req, res) => {
  try {
    const [vendors] = await db.query(
      `SELECT 
        v.id,
        v.company_name,
        v.contact_number,
        v.address,
        u.name AS contact_person,
        u.email
       FROM vendors v
       JOIN users u ON v.user_id = u.id`
    );

    res.json(vendors);

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ GET SINGLE VENDOR
exports.getVendorById = async (req, res) => {
  try {
    const { id } = req.params;

    const [vendors] = await db.query(
      `SELECT 
        v.id,
        v.company_name,
        v.contact_number,
        v.address,
        u.name AS contact_person,
        u.email
       FROM vendors v
       JOIN users u ON v.user_id = u.id
       WHERE v.id = ?`,
      [id]
    );

    if (vendors.length === 0) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    res.json(vendors[0]);

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ UPDATE VENDOR
exports.updateVendor = async (req, res) => {
  try {
    const { id } = req.params;
    const { company_name, contact_number, address } = req.body;

    await db.query(
      `UPDATE vendors 
       SET company_name=?, contact_number=?, address=?
       WHERE id=?`,
      [company_name, contact_number, address, id]
    );

    res.json({ message: 'Vendor updated ✅' });

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ✅ DELETE VENDOR
exports.deleteVendor = async (req, res) => {
  try {
    const { id } = req.params;

    // Step 1 — Find the user_id linked to this vendor
    const [vendors] = await db.query(
      'SELECT user_id FROM vendors WHERE id = ?',
      [id]
    );

    if (vendors.length === 0) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    const userId = vendors[0].user_id;

    // Step 2 — Delete the user (vendor record deletes automatically via CASCADE)
    await db.query('DELETE FROM users WHERE id = ?', [userId]);

    res.json({ message: 'Vendor deleted ✅' });

  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};