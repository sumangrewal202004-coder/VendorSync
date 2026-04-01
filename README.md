# VendorSync 📦

> Enterprise Vendor & Inventory Management System built for the construction industry.

VendorSync is a full-stack web application that digitizes and streamlines the procurement and inventory workflow for construction companies. It replaces scattered Excel sheets with a structured, role-based system where admins, managers, and vendors collaborate through a clean and efficient interface.

---

## 🌐 Live Demo

- **Frontend:** https://vendorsync.vercel.app
- **Backend API:** https://vendorsync-backend.onrender.com

---

## 🎯 Problem Statement

Mid-sized construction companies manage raw materials from multiple vendors — cement, steel, bricks, sand, and more. Without a proper system, teams rely on Excel sheets to track stock levels, raise purchase orders, and follow up with vendors. This leads to:

- Stock running out unexpectedly at construction sites
- No visibility into which vendor is supplying what
- No audit trail of stock changes
- Manual follow-ups with vendors on order status
- No centralized reporting for management

**VendorSync solves all of this.**

---

## ✨ Features

### 🔐 Authentication & Role-Based Access Control
- Secure login with JWT (JSON Web Tokens)
- Passwords hashed using bcrypt — never stored in plain text
- Three distinct roles with different permissions:
  - **Admin** — full system access
  - **Manager** — inventory and procurement operations
  - **Vendor** — view and update their assigned orders
- Protected API routes on the backend
- Protected pages on the frontend — unauthorized users are redirected automatically

### 👥 User Management (Admin)
- Admin creates and manages all system users
- Managers are created directly by admin with login credentials
- Vendors get their own login account when registered
- No public self-registration — every user is verified and role-assigned

### 📦 Product & Inventory Management
- Add, edit, and delete products (cement, steel, bricks, timber, etc.)
- Track current stock level and unit type for each product
- Set minimum stock thresholds per product
- Low stock alert system — products below minimum level are automatically flagged
- Real-time stock status visible across the system

### 🏭 Vendor Management
- Register vendors with company details and login credentials
- Each vendor is linked to a user account for portal access
- View all vendors with contact details and company info
- Admin can remove vendors when no longer active

### 📋 Purchase Order Workflow
- Managers raise purchase orders selecting a vendor and listing products with quantities and prices
- Support for multiple products in a single order
- Full order lifecycle tracking: