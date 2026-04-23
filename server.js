require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'nexabuy_secret_key';

// ─── Middleware ───
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(express.static(path.join(__dirname, 'public')));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api/', limiter);

// ─── Database Connection Pool ───
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'nexabuy',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
});

// ─── Auth Middleware ───
async function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const [users] = await pool.query('SELECT id FROM users WHERE id = ?', [decoded.id]);
    if (!users.length) return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    req.user = decoded;
    next();
  } catch { return res.status(401).json({ error: 'Invalid token' }); }
}
function adminAuth(req, res, next) {
  auth(req, res, () => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    next();
  });
}

// ═══════════════════════════════════════
// AUTH ROUTES
// ═══════════════════════════════════════
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) return res.status(400).json({ error: 'Email already registered' });
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query('INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)', [name, email, hash, phone || null]);
    const token = jwt.sign({ id: result.insertId, email, name, role: 'customer' }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: result.insertId, name, email, role: 'customer' } });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    if (!users.length) return res.status(401).json({ error: 'Invalid credentials' });
    const user = users[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/auth/me', auth, async (req, res) => {
  try {
    const [users] = await pool.query('SELECT id, name, email, phone, address, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!users.length) return res.status(404).json({ error: 'User not found' });
    res.json(users[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ═══════════════════════════════════════
// PRODUCT ROUTES
// ═══════════════════════════════════════
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT c.*, COUNT(p.id) as product_count FROM categories c LEFT JOIN products p ON p.category_id = c.id AND p.active = 1 GROUP BY c.id ORDER BY c.name');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/products', async (req, res) => {
  try {
    const { category, search, sort, featured, limit, page } = req.query;
    let sql = 'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.active = 1';
    const params = [];
    if (category) { sql += ' AND c.slug = ?'; params.push(category); }
    if (search) { sql += ' AND (p.name LIKE ? OR p.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (featured === 'true') { sql += ' AND p.featured = 1'; }
    const sortMap = { 'price-asc': 'p.price ASC', 'price-desc': 'p.price DESC', 'rating': 'p.rating DESC', 'newest': 'p.created_at DESC', 'name': 'p.name ASC' };
    sql += ` ORDER BY ${sortMap[sort] || 'p.featured DESC, p.rating DESC'}`;
    const lim = Math.min(parseInt(limit) || 50, 100);
    const pg = Math.max(parseInt(page) || 1, 1);
    const offset = (pg - 1) * lim;
    sql += ' LIMIT ? OFFSET ?'; params.push(lim, offset);
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Product not found' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ═══════════════════════════════════════
// CART ROUTES
// ═══════════════════════════════════════
app.get('/api/cart', auth, async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT ci.*, p.name, p.price, p.image_url, p.stock, p.compare_price FROM cart_items ci JOIN products p ON ci.product_id = p.id WHERE ci.user_id = ? ORDER BY ci.created_at DESC`, [req.user.id]);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/cart', auth, async (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;
    const [product] = await pool.query('SELECT id, stock FROM products WHERE id = ? AND active = 1', [product_id]);
    if (!product.length) return res.status(404).json({ error: 'Product not found' });
    if (product[0].stock < quantity) return res.status(400).json({ error: 'Insufficient stock' });
    await pool.query('INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE quantity = quantity + ?', [req.user.id, product_id, quantity, quantity]);
    res.json({ message: 'Added to cart' });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.put('/api/cart/:id', auth, async (req, res) => {
  try {
    const { quantity } = req.body;
    if (quantity < 1) return res.status(400).json({ error: 'Quantity must be at least 1' });
    await pool.query('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?', [quantity, req.params.id, req.user.id]);
    res.json({ message: 'Cart updated' });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/cart/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Item removed' });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/cart', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    res.json({ message: 'Cart cleared' });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

// ═══════════════════════════════════════
// ORDER ROUTES
// ═══════════════════════════════════════
app.post('/api/orders', auth, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { shipping_name, shipping_address, shipping_city, shipping_state, shipping_zip, shipping_country, payment_id, payer_email, notes } = req.body;
    const [cartItems] = await conn.query(`SELECT ci.*, p.name, p.price, p.image_url, p.stock FROM cart_items ci JOIN products p ON ci.product_id = p.id WHERE ci.user_id = ?`, [req.user.id]);
    if (!cartItems.length) { await conn.rollback(); return res.status(400).json({ error: 'Cart is empty' }); }
    for (const item of cartItems) {
      if (item.stock < item.quantity) { await conn.rollback(); return res.status(400).json({ error: `Insufficient stock for ${item.name}` }); }
    }
    const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const tax = +(subtotal * 0.18).toFixed(2);
    const shipping = subtotal > 500 ? 0 : 9.99;
    const total = +(subtotal + tax + shipping).toFixed(2);
    const orderNumber = 'NXB-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 5).toUpperCase();
    const [orderResult] = await conn.query(
      `INSERT INTO orders (user_id, order_number, subtotal, tax, shipping, total, status, payment_id, payer_email, shipping_name, shipping_address, shipping_city, shipping_state, shipping_zip, shipping_country, notes) VALUES (?, ?, ?, ?, ?, ?, 'paid', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, orderNumber, subtotal, tax, shipping, total, payment_id || null, payer_email || null, shipping_name, shipping_address, shipping_city, shipping_state, shipping_zip, shipping_country || 'India', notes || null]
    );
    for (const item of cartItems) {
      await conn.query('INSERT INTO order_items (order_id, product_id, product_name, product_image, quantity, price) VALUES (?, ?, ?, ?, ?, ?)', [orderResult.insertId, item.product_id, item.name, item.image_url, item.quantity, item.price]);
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }
    await conn.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    await conn.commit();
    res.status(201).json({ message: 'Order placed successfully', order: { id: orderResult.insertId, order_number: orderNumber, total } });
  } catch (err) { await conn.rollback(); console.error(err); res.status(500).json({ error: 'Server error' }); }
  finally { conn.release(); }
});

app.get('/api/orders', auth, async (req, res) => {
  try {
    const [orders] = await pool.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    for (const order of orders) {
      const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
      order.items = items;
    }
    res.json(orders);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/orders/:id', auth, async (req, res) => {
  try {
    const [orders] = await pool.query('SELECT * FROM orders WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!orders.length) return res.status(404).json({ error: 'Order not found' });
    const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [orders[0].id]);
    orders[0].items = items;
    res.json(orders[0]);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ═══════════════════════════════════════
// ADMIN ROUTES
// ═══════════════════════════════════════
app.get('/api/admin/stats', adminAuth, async (req, res) => {
  try {
    const [[{ totalProducts }]] = await pool.query('SELECT COUNT(*) as totalProducts FROM products');
    const [[{ totalOrders }]] = await pool.query('SELECT COUNT(*) as totalOrders FROM orders');
    const [[{ totalRevenue }]] = await pool.query('SELECT COALESCE(SUM(total), 0) as totalRevenue FROM orders WHERE status != "cancelled"');
    const [[{ totalUsers }]] = await pool.query('SELECT COUNT(*) as totalUsers FROM users WHERE role = "customer"');
    const [recentOrders] = await pool.query('SELECT o.*, u.name as user_name FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 10');
    res.json({ totalProducts, totalOrders, totalRevenue, totalUsers, recentOrders });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/admin/products', adminAuth, async (req, res) => {
  try {
    const { name, description, price, compare_price, image_url, category_id, stock, featured } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const [result] = await pool.query('INSERT INTO products (name, slug, description, price, compare_price, image_url, category_id, stock, featured) VALUES (?,?,?,?,?,?,?,?,?)', [name, slug, description, price, compare_price || null, image_url, category_id, stock || 0, featured || false]);
    res.status(201).json({ message: 'Product created', id: result.insertId });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.put('/api/admin/products/:id', adminAuth, async (req, res) => {
  try {
    const { name, description, price, compare_price, image_url, category_id, stock, featured, active } = req.body;
    await pool.query('UPDATE products SET name=?, description=?, price=?, compare_price=?, image_url=?, category_id=?, stock=?, featured=?, active=? WHERE id=?', [name, description, price, compare_price, image_url, category_id, stock, featured, active, req.params.id]);
    res.json({ message: 'Product updated' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/admin/products/:id', adminAuth, async (req, res) => {
  try {
    await pool.query('UPDATE products SET active = 0 WHERE id = ?', [req.params.id]);
    res.json({ message: 'Product deactivated' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/admin/orders', adminAuth, async (req, res) => {
  try {
    const [orders] = await pool.query('SELECT o.*, u.name as user_name, u.email as user_email FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC');
    for (const order of orders) {
      const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
      order.items = items;
    }
    res.json(orders);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.put('/api/admin/orders/:id', adminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Order updated' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// SPA fallback
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => console.log(`\n  🚀 NexaBuy server running at http://localhost:${PORT}\n`));
