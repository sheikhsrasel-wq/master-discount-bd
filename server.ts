import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("database.db");
const JWT_SECRET = process.env.JWT_SECRET || "master-discount-bd-secret-key";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    phone TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'customer',
    is_blocked INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS banners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    subtitle TEXT,
    image TEXT,
    link TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS coupons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    discount_type TEXT, -- 'percentage' or 'fixed'
    discount_value REAL,
    min_order_amount REAL,
    expiry_date DATETIME,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    action TEXT,
    details TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE,
    slug TEXT UNIQUE,
    image TEXT
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    code TEXT UNIQUE,
    description TEXT,
    price REAL,
    old_price REAL,
    discount_percentage INTEGER,
    stock_quantity INTEGER,
    category_id INTEGER,
    section TEXT, -- 'new', 'flash', 'special', 'exclusive', 'trending', 'popular', 'essential', 'no_advance'
    delivery_time TEXT,
    delivery_charge REAL,
    warranty TEXT,
    refund_policy TEXT,
    rating REAL DEFAULT 0,
    images TEXT, -- JSON array of image URLs
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    customer_name TEXT,
    phone TEXT,
    address TEXT,
    payment_method TEXT,
    transaction_id TEXT,
    total_amount REAL,
    status TEXT DEFAULT 'pending', -- 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    price REAL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER,
    user_id INTEGER,
    rating INTEGER,
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

// Migration: Add is_blocked to users if not exists
try {
  db.prepare("SELECT is_blocked FROM users LIMIT 1").get();
} catch (e) {
  db.exec("ALTER TABLE users ADD COLUMN is_blocked INTEGER DEFAULT 0");
}

// Migration: Add subtitle to banners if not exists
try {
  db.prepare("SELECT subtitle FROM banners LIMIT 1").get();
} catch (e) {
  db.exec("ALTER TABLE banners ADD COLUMN subtitle TEXT");
}

// Migration: Update noyachar_exclusive to noyachor_exclusive
try {
  db.prepare("UPDATE products SET section = 'noyachor_exclusive' WHERE section = 'noyachar_exclusive'").run();
} catch (e) {
  // Ignore if fails
}

// Migration: Add transaction_id to orders if not exists
try {
  db.prepare("ALTER TABLE orders ADD COLUMN transaction_id TEXT").run();
} catch (e) {
  // Column already exists or other error
}

// Seed Categories if empty
const categoryCount = db.prepare("SELECT COUNT(*) as count FROM categories").get() as { count: number };
const categoryData = [
  { name: 'Mobile', slug: 'mobile', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=200&h=200&auto=format&fit=crop' },
  { name: 'Computer', slug: 'computer', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=200&h=200&auto=format&fit=crop' },
  { name: 'Electronic', slug: 'electronic', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=200&h=200&auto=format&fit=crop' },
  { name: 'Men\'s Fashion', slug: 'mens-fashion', image: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?q=80&w=200&h=200&auto=format&fit=crop' },
  { name: 'Women\'s Fashion', slug: 'womens-fashion', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=200&h=200&auto=format&fit=crop' },
  { name: 'Kids', slug: 'kids', image: 'https://images.unsplash.com/photo-1514064019862-23e2a332a6a6?q=80&w=200&h=200&auto=format&fit=crop' },
  { name: 'Gifts Item', slug: 'gifts', image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=200&h=200&auto=format&fit=crop' },
  { name: 'Furniture', slug: 'furniture', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=200&h=200&auto=format&fit=crop' },
  { name: 'Home and Living', slug: 'home-living', image: 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?q=80&w=200&h=200&auto=format&fit=crop' },
  { name: 'Health and Beauty', slug: 'health-beauty', image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=200&h=200&auto=format&fit=crop' },
  { name: 'Others product', slug: 'others-product', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=200&h=200&auto=format&fit=crop' },
];

if (categoryCount.count === 0) {
  const insertCategory = db.prepare("INSERT INTO categories (name, slug, image) VALUES (?, ?, ?)");
  categoryData.forEach(c => insertCategory.run(c.name, c.slug, c.image));
} else {
  // Update existing categories with new images
  const updateCategoryImage = db.prepare("UPDATE categories SET image = ? WHERE slug = ?");
  categoryData.forEach(c => updateCategoryImage.run(c.image, c.slug));
  
  // Ensure "Others product" exists (redundant but safe)
  const othersExists = db.prepare("SELECT id FROM categories WHERE slug = 'others-product'").get();
  if (!othersExists) {
    db.prepare("INSERT INTO categories (name, slug, image) VALUES (?, ?, ?)").run(
      'Others product', 'others-product', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=200&h=200&auto=format&fit=crop'
    );
  }
}

// Seed Admin if empty or update old admin
const oldAdmin = db.prepare("SELECT * FROM users WHERE email = 'admin@masterdiscount.bd'").get();
if (oldAdmin) {
  const hashedPassword = bcrypt.hashSync("1917726802", 10);
  db.prepare("UPDATE users SET email = ?, password = ? WHERE email = ?").run(
    "sheikhsrasel@gmail.com", hashedPassword, "admin@masterdiscount.bd"
  );
}

// Ensure sheikhsrasel@gmail.com is an admin
const targetAdmin = db.prepare("SELECT * FROM users WHERE email = 'sheikhsrasel@gmail.com'").get() as any;
if (targetAdmin) {
  if (targetAdmin.role !== 'admin') {
    db.prepare("UPDATE users SET role = 'admin' WHERE email = 'sheikhsrasel@gmail.com'").run();
  }
} else {
  const hashedPassword = bcrypt.hashSync("1917726802", 10);
  db.prepare("INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)").run(
    "Admin", "sheikhsrasel@gmail.com", "01700000000", hashedPassword, "admin"
  );
}

// Seed Settings if empty
const settingsCount = db.prepare("SELECT COUNT(*) as count FROM settings").get() as { count: number };
if (settingsCount.count === 0) {
  const defaultSettings = [
    { key: 'site_name', value: 'Master Discount Bd' },
    { key: 'contact_phone', value: '+880 1700 000000' },
    { key: 'contact_email', value: 'info@masterdiscount.bd' },
    { key: 'address', value: 'Uttara, Dhaka, Bangladesh' },
    { key: 'facebook_url', value: 'https://facebook.com/masterdiscountbd' },
    { key: 'instagram_url', value: 'https://instagram.com/masterdiscountbd' },
    { key: 'twitter_url', value: 'https://twitter.com/masterdiscountbd' },
    { key: 'delivery_charge_inside_dhaka', value: '60' },
    { key: 'delivery_charge_outside_dhaka', value: '120' },
  ];
  const insertSetting = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
  defaultSettings.forEach(s => insertSetting.run(s.key, s.value));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // --- API ROUTES ---

  // Auth
  app.post("/api/auth/register", (req, res) => {
    const { name, email, phone, password } = req.body;
    try {
      const hashedPassword = bcrypt.hashSync(password, 10);
      const result = db.prepare("INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)").run(name, email, phone, hashedPassword);
      const user = db.prepare("SELECT id, name, email, phone, role FROM users WHERE id = ?").get(result.lastInsertRowid);
      const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
      res.json({ user, token });
    } catch (e) {
      res.status(400).json({ error: "User already exists or invalid data" });
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { identifier, password } = req.body; // identifier can be email or phone
    const user = db.prepare("SELECT * FROM users WHERE email = ? OR phone = ?").get(identifier, identifier) as any;
    if (user && bcrypt.compareSync(password, user.password)) {
      if (user.is_blocked) {
        return res.status(403).json({ error: "Your account has been blocked. Please contact support." });
      }
      const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.get("/api/banners", (req, res) => {
    const banners = db.prepare("SELECT * FROM banners WHERE is_active = 1").all();
    res.json(banners);
  });

  // Categories
  app.get("/api/categories", (req, res) => {
    const categories = db.prepare("SELECT * FROM categories").all();
    res.json(categories);
  });

  // Products
  app.get("/api/products", (req, res) => {
    const { section, category_id, search } = req.query;
    let query = "SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE 1=1";
    const params: any[] = [];

    if (section) {
      query += " AND p.section = ?";
      params.push(section);
    }
    if (category_id) {
      query += " AND p.category_id = ?";
      params.push(category_id);
    }
    if (search) {
      query += " AND (p.title LIKE ? OR p.code LIKE ? OR p.description LIKE ?)";
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      // Prioritize exact matches on code and title
      query += ` ORDER BY 
        CASE 
          WHEN p.code = ? THEN 1
          WHEN p.title = ? THEN 2
          WHEN p.code LIKE ? THEN 3
          WHEN p.title LIKE ? THEN 4
          ELSE 5
        END, p.created_at DESC`;
      params.push(search, search, `${search}%`, `%${search}%`);
    } else {
      query += " ORDER BY p.created_at DESC";
    }

    const products = db.prepare(query).all(...params);
    res.json(products);
  });

  app.get("/api/products/:id", (req, res) => {
    const product = db.prepare("SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.id = ?").get(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ error: "Product not found" });
    }
  });

  // Orders
  app.post("/api/orders", (req, res) => {
    const { user_id, customer_name, phone, address, payment_method, transaction_id, items, total_amount } = req.body;
    const transaction = db.transaction(() => {
      const result = db.prepare(`
        INSERT INTO orders (user_id, customer_name, phone, address, payment_method, transaction_id, total_amount)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(user_id || null, customer_name, phone, address, payment_method, transaction_id || null, total_amount);
      
      const orderId = result.lastInsertRowid;
      const insertItem = db.prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
      
      for (const item of items) {
        insertItem.run(orderId, item.product_id, item.quantity, item.price);
        // Update stock
        db.prepare("UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?").run(item.quantity, item.product_id);
      }
      return orderId;
    });

    try {
      const orderId = transaction();
      res.json({ orderId, message: "Order placed successfully" });
    } catch (e) {
      console.error("Order placement error:", e);
      res.status(500).json({ error: "Failed to place order" });
    }
  });

  // Admin Routes (Protected)
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      req.user = decoded;
      next();
    } catch (e) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  const isAdmin = (req: any, res: any, next: any) => {
    authenticate(req, res, () => {
      if (req.user.role === 'admin') {
        next();
      } else {
        res.status(403).json({ error: "Forbidden" });
      }
    });
  };

  app.get("/api/user/orders", authenticate, (req: any, res) => {
    const orders = db.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
    res.json(orders);
  });

  app.get("/api/user/orders/:id", authenticate, (req: any, res) => {
    const order = db.prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    const items = db.prepare(`
      SELECT oi.*, p.title, p.code, p.images
      FROM order_items oi 
      JOIN products p ON oi.product_id = p.id 
      WHERE oi.order_id = ?
    `).all(req.params.id);
    res.json({ ...order, items });
  });

  app.delete("/api/user/orders/:id", authenticate, (req: any, res) => {
    const order = db.prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id) as any;
    if (!order) return res.status(404).json({ error: "Order not found" });
    
    // Only allow deleting pending or cancelled orders for safety
    if (order.status !== 'pending' && order.status !== 'cancelled') {
      return res.status(400).json({ error: "Only pending or cancelled orders can be deleted" });
    }

    const transaction = db.transaction(() => {
      db.prepare("DELETE FROM order_items WHERE order_id = ?").run(req.params.id);
      db.prepare("DELETE FROM orders WHERE id = ?").run(req.params.id);
    });
    
    transaction();
    res.json({ message: "Order deleted successfully" });
  });

  const logActivity = (userId: number, action: string, details: string) => {
    db.prepare("INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)").run(userId, action, details);
  };

  app.post("/api/admin/products", isAdmin, (req, res) => {
    const { title, code, description, price, old_price, discount_percentage, stock_quantity, category_id, section, delivery_time, delivery_charge, warranty, refund_policy, images } = req.body;
    try {
      const result = db.prepare(`
        INSERT INTO products (title, code, description, price, old_price, discount_percentage, stock_quantity, category_id, section, delivery_time, delivery_charge, warranty, refund_policy, images)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(title, code, description, price, old_price, discount_percentage, stock_quantity, category_id, section, delivery_time, delivery_charge, warranty, refund_policy, JSON.stringify(images));
      logActivity((req as any).user.id, "ADD_PRODUCT", `Added product: ${title}`);
      res.json({ id: result.lastInsertRowid });
    } catch (e) {
      res.status(400).json({ error: "Failed to add product" });
    }
  });

  app.put("/api/admin/products/:id", isAdmin, (req, res) => {
    const { title, code, description, price, old_price, discount_percentage, stock_quantity, category_id, section, delivery_time, delivery_charge, warranty, refund_policy, images } = req.body;
    try {
      db.prepare(`
        UPDATE products SET 
          title = ?, code = ?, description = ?, price = ?, old_price = ?, 
          discount_percentage = ?, stock_quantity = ?, category_id = ?, 
          section = ?, delivery_time = ?, delivery_charge = ?, 
          warranty = ?, refund_policy = ?, images = ?
        WHERE id = ?
      `).run(title, code, description, price, old_price, discount_percentage, stock_quantity, category_id, section, delivery_time, delivery_charge, warranty, refund_policy, JSON.stringify(images), req.params.id);
      logActivity((req as any).user.id, "UPDATE_PRODUCT", `Updated product ID: ${req.params.id}`);
      res.json({ message: "Product updated" });
    } catch (e) {
      res.status(400).json({ error: "Failed to update product" });
    }
  });

  app.delete("/api/admin/products/:id", isAdmin, (req, res) => {
    db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
    logActivity((req as any).user.id, "DELETE_PRODUCT", `Deleted product ID: ${req.params.id}`);
    res.json({ message: "Product deleted" });
  });

  app.get("/api/admin/orders", isAdmin, (req, res) => {
    const orders = db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all();
    res.json(orders);
  });

  app.get("/api/admin/orders/:id", isAdmin, (req, res) => {
    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
    const items = db.prepare(`
      SELECT oi.*, p.title, p.code 
      FROM order_items oi 
      JOIN products p ON oi.product_id = p.id 
      WHERE oi.order_id = ?
    `).all(req.params.id);
    res.json({ ...order, items });
  });

  app.patch("/api/admin/orders/:id/status", isAdmin, (req, res) => {
    const { status } = req.body;
    db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, req.params.id);
    logActivity((req as any).user.id, "UPDATE_ORDER_STATUS", `Updated order #${req.params.id} to ${status}`);
    res.json({ message: "Status updated" });
  });

  app.get("/api/admin/stats", isAdmin, (req, res) => {
    const totalSales = db.prepare("SELECT SUM(total_amount) as total FROM orders WHERE status = 'delivered'").get() as any;
    const totalOrders = db.prepare("SELECT COUNT(*) as count FROM orders").get() as any;
    const totalProducts = db.prepare("SELECT COUNT(*) as count FROM products").get() as any;
    const totalCustomers = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'customer'").get() as any;
    
    res.json({
      totalSales: totalSales.total || 0,
      totalOrders: totalOrders.count,
      totalProducts: totalProducts.count,
      totalCustomers: totalCustomers.count
    });
  });

  app.get("/api/admin/customers", isAdmin, (req, res) => {
    const customers = db.prepare("SELECT id, name, email, phone, role, is_blocked, created_at FROM users WHERE role = 'customer'").all();
    res.json(customers);
  });

  app.patch("/api/admin/customers/:id/block", isAdmin, (req, res) => {
    const { is_blocked } = req.body;
    db.prepare("UPDATE users SET is_blocked = ? WHERE id = ?").run(is_blocked ? 1 : 0, req.params.id);
    logActivity((req as any).user.id, "BLOCK_CUSTOMER", `${is_blocked ? 'Blocked' : 'Unblocked'} customer ID: ${req.params.id}`);
    res.json({ message: "Status updated" });
  });

  // Banners
  app.get("/api/admin/banners", isAdmin, (req, res) => {
    const banners = db.prepare("SELECT * FROM banners").all();
    res.json(banners);
  });

  app.post("/api/admin/banners", isAdmin, (req, res) => {
    const { title, subtitle, image, link } = req.body;
    const result = db.prepare("INSERT INTO banners (title, subtitle, image, link) VALUES (?, ?, ?, ?)").run(title, subtitle, image, link);
    res.json({ id: result.lastInsertRowid });
  });

  app.patch("/api/admin/banners/:id/status", isAdmin, (req, res) => {
    const { is_active } = req.body;
    db.prepare("UPDATE banners SET is_active = ? WHERE id = ?").run(is_active ? 1 : 0, req.params.id);
    res.json({ message: "Status updated" });
  });

  app.delete("/api/admin/banners/:id", isAdmin, (req, res) => {
    db.prepare("DELETE FROM banners WHERE id = ?").run(req.params.id);
    res.json({ message: "Banner deleted" });
  });

  app.put("/api/admin/banners/:id", isAdmin, (req, res) => {
    const { title, subtitle, image, link } = req.body;
    db.prepare("UPDATE banners SET title = ?, subtitle = ?, image = ?, link = ? WHERE id = ?").run(title, subtitle, image, link, req.params.id);
    res.json({ message: "Banner updated" });
  });

  // Categories
  app.get("/api/admin/categories", isAdmin, (req, res) => {
    const categories = db.prepare("SELECT * FROM categories").all();
    res.json(categories);
  });

  app.post("/api/admin/categories", isAdmin, (req, res) => {
    const { name, slug, image } = req.body;
    const result = db.prepare("INSERT INTO categories (name, slug, image) VALUES (?, ?, ?)").run(name, slug, image);
    res.json({ id: result.lastInsertRowid });
  });

  app.put("/api/admin/categories/:id", isAdmin, (req, res) => {
    const { name, slug, image } = req.body;
    db.prepare("UPDATE categories SET name = ?, slug = ?, image = ? WHERE id = ?").run(name, slug, image, req.params.id);
    res.json({ message: "Category updated" });
  });

  app.delete("/api/admin/categories/:id", isAdmin, (req, res) => {
    db.prepare("DELETE FROM categories WHERE id = ?").run(req.params.id);
    res.json({ message: "Category deleted" });
  });

  // Coupons
  app.get("/api/admin/coupons", isAdmin, (req, res) => {
    const coupons = db.prepare("SELECT * FROM coupons").all();
    res.json(coupons);
  });

  app.post("/api/admin/coupons", isAdmin, (req, res) => {
    const { code, discount_type, discount_value, min_order_amount, expiry_date } = req.body;
    const result = db.prepare("INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, expiry_date) VALUES (?, ?, ?, ?, ?)").run(code, discount_type, discount_value, min_order_amount, expiry_date);
    res.json({ id: result.lastInsertRowid });
  });

  // Settings
  app.get("/api/settings", (req, res) => {
    const settings = db.prepare("SELECT * FROM settings").all();
    const s: Record<string, string> = {};
    settings.forEach((item: any) => s[item.key] = item.value);
    res.json(s);
  });

  app.get("/api/admin/settings", isAdmin, (req, res) => {
    const settings = db.prepare("SELECT * FROM settings").all();
    res.json(settings);
  });

  app.post("/api/admin/settings", isAdmin, (req, res) => {
    const { key, value } = req.body;
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").run(key, value);
    res.json({ message: "Setting saved" });
  });

  // Activity Logs
  app.get("/api/admin/logs", isAdmin, (req, res) => {
    const logs = db.prepare(`
      SELECT al.*, u.name as user_name 
      FROM activity_logs al 
      JOIN users u ON al.user_id = u.id 
      ORDER BY al.created_at DESC 
      LIMIT 100
    `).all();
    res.json(logs);
  });

  // Seed Products if empty
  const productCount = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
  if (productCount.count === 0) {
    const sampleProducts = [
      {
        title: "Noyachor Exclusive Premium Honey",
        code: "NY-EX-HONEY-01",
        description: "Pure and organic premium honey, exclusively collected for Noyachor Market.",
        price: 1500,
        old_price: 1800,
        discount_percentage: 16,
        stock_quantity: 50,
        category_id: 9,
        section: 'noyachor_exclusive',
        delivery_time: "2-4 Days",
        delivery_charge: 60,
        warranty: "No Warranty",
        refund_policy: "7 Days Refund",
        images: JSON.stringify(["https://picsum.photos/seed/honey/800"])
      },
      {
        title: "iPhone 15 Pro Max - 256GB - Natural Titanium",
        code: "IP15PM-256-NT",
        description: "The latest iPhone with A17 Pro chip, titanium design, and advanced camera system.",
        price: 155000,
        old_price: 165000,
        discount_percentage: 6,
        stock_quantity: 10,
        category_id: 1,
        section: 'flash',
        delivery_time: "2-3 Days",
        delivery_charge: 100,
        warranty: "1 Year International Warranty",
        refund_policy: "7 Days Replacement",
        images: JSON.stringify(["https://picsum.photos/seed/iphone1/800", "https://picsum.photos/seed/iphone2/800"])
      },
      {
        title: "MacBook Air M2 - 8GB RAM - 256GB SSD",
        code: "MBA-M2-256",
        description: "Supercharged by M2, the redesigned MacBook Air is more portable than ever.",
        price: 115000,
        old_price: 125000,
        discount_percentage: 8,
        stock_quantity: 5,
        category_id: 2,
        section: 'exclusive',
        delivery_time: "3-5 Days",
        delivery_charge: 200,
        warranty: "1 Year Apple Warranty",
        refund_policy: "No Refund",
        images: JSON.stringify(["https://picsum.photos/seed/macbook1/800", "https://picsum.photos/seed/macbook2/800"])
      },
      {
        title: "Sony WH-1000XM5 Wireless Noise Canceling Headphones",
        code: "SONY-XM5-BLK",
        description: "Industry-leading noise cancellation and premium sound quality.",
        price: 35000,
        old_price: 38000,
        discount_percentage: 8,
        stock_quantity: 15,
        category_id: 3,
        section: 'trending',
        delivery_time: "2-3 Days",
        delivery_charge: 60,
        warranty: "6 Months Warranty",
        refund_policy: "7 Days Refund",
        images: JSON.stringify(["https://picsum.photos/seed/sony1/800", "https://picsum.photos/seed/sony2/800"])
      },
      {
        title: "Men's Slim Fit Cotton Shirt - Navy Blue",
        code: "SHIRT-NB-SLIM",
        description: "Premium quality cotton shirt for a sharp and professional look.",
        price: 1200,
        old_price: 1500,
        discount_percentage: 20,
        stock_quantity: 50,
        category_id: 4,
        section: 'new',
        delivery_time: "2-4 Days",
        delivery_charge: 60,
        warranty: "No Warranty",
        refund_policy: "7 Days Exchange",
        images: JSON.stringify(["https://picsum.photos/seed/shirt1/800", "https://picsum.photos/seed/shirt2/800"])
      },
      {
        title: "Samsung Galaxy S24 Ultra - 12GB RAM - 512GB",
        code: "S24U-512-GRY",
        description: "The ultimate Galaxy with AI features and 200MP camera.",
        price: 145000,
        old_price: 155000,
        discount_percentage: 6,
        stock_quantity: 8,
        category_id: 1,
        section: 'special',
        delivery_time: "2-3 Days",
        delivery_charge: 100,
        warranty: "1 Year Samsung Warranty",
        refund_policy: "7 Days Replacement",
        images: JSON.stringify(["https://picsum.photos/seed/s24u1/800", "https://picsum.photos/seed/s24u2/800"])
      },
      {
        title: "T-Shirt for Men - Premium Quality",
        code: "TSHIRT-PREM-BLK",
        description: "Comfortable and stylish premium quality t-shirt for men.",
        price: 800,
        old_price: 1000,
        discount_percentage: 20,
        stock_quantity: 100,
        category_id: 4,
        section: 'no_advance',
        delivery_time: "2-4 Days",
        delivery_charge: 60,
        warranty: "No Warranty",
        refund_policy: "7 Days Exchange",
        images: JSON.stringify(["https://picsum.photos/seed/tshirt1/800", "https://picsum.photos/seed/tshirt2/800"])
      },
      {
        title: "Wireless Mouse - Ergonomic Design",
        code: "MOUSE-WRLS-01",
        description: "Smooth and precise wireless mouse for daily use.",
        price: 1500,
        old_price: 1800,
        discount_percentage: 16,
        stock_quantity: 30,
        category_id: 2,
        section: 'no_advance',
        delivery_time: "2-3 Days",
        delivery_charge: 60,
        warranty: "6 Months Warranty",
        refund_policy: "7 Days Refund",
        images: JSON.stringify(["https://picsum.photos/seed/mouse1/800"])
      },
      {
        title: "Smart Watch Series 9 Clone",
        code: "SW-S9-CLONE",
        description: "Feature-rich smart watch with health tracking and notifications.",
        price: 2500,
        old_price: 3500,
        discount_percentage: 28,
        stock_quantity: 20,
        category_id: 3,
        section: 'no_advance',
        delivery_time: "2-4 Days",
        delivery_charge: 60,
        warranty: "No Warranty",
        refund_policy: "7 Days Replacement",
        images: JSON.stringify(["https://picsum.photos/seed/watch1/800"])
      },
      {
        title: "Leather Wallet for Men",
        code: "WALLET-LTHR-BRN",
        description: "Genuine leather wallet with multiple card slots.",
        price: 1200,
        old_price: 1500,
        discount_percentage: 20,
        stock_quantity: 40,
        category_id: 4,
        section: 'no_advance',
        delivery_time: "2-4 Days",
        delivery_charge: 60,
        warranty: "No Warranty",
        refund_policy: "7 Days Exchange",
        images: JSON.stringify(["https://picsum.photos/seed/wallet1/800"])
      },
      {
        title: "Portable Bluetooth Speaker",
        code: "SPKR-BT-PORT",
        description: "Compact speaker with powerful bass and long battery life.",
        price: 1800,
        old_price: 2200,
        discount_percentage: 18,
        stock_quantity: 25,
        category_id: 3,
        section: 'no_advance',
        delivery_time: "2-3 Days",
        delivery_charge: 60,
        warranty: "No Warranty",
        refund_policy: "7 Days Refund",
        images: JSON.stringify(["https://picsum.photos/seed/speaker1/800"])
      }
    ];
    const insertProduct = db.prepare(`
      INSERT INTO products (title, code, description, price, old_price, discount_percentage, stock_quantity, category_id, section, delivery_time, delivery_charge, warranty, refund_policy, images)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    sampleProducts.forEach(p => insertProduct.run(p.title, p.code, p.description, p.price, p.old_price, p.discount_percentage, p.stock_quantity, p.category_id, p.section, p.delivery_time, p.delivery_charge, p.warranty, p.refund_policy, p.images));
  }

  // Ensure at least one Noyachor Exclusive product exists
  const noyachorCount = db.prepare("SELECT COUNT(*) as count FROM products WHERE section = 'noyachor_exclusive'").get() as { count: number };
  if (noyachorCount.count === 0) {
    const categoryId = (db.prepare("SELECT id FROM categories LIMIT 1").get() as any)?.id || 1;
    db.prepare(`
      INSERT INTO products (title, code, description, price, old_price, discount_percentage, stock_quantity, category_id, section, delivery_time, delivery_charge, warranty, refund_policy, images)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "Noyachor Exclusive Premium Honey",
      "NY-EX-HONEY-01",
      "Pure and organic premium honey, exclusively collected for Noyachor Market.",
      1500,
      1800,
      16,
      50,
      categoryId,
      'noyachor_exclusive',
      "2-4 Days",
      60,
      "No Warranty",
      "7 Days Refund",
      JSON.stringify(["https://picsum.photos/seed/honey/800"])
    );
  }

  // Seed Banners if empty
  const bannerCount = db.prepare("SELECT COUNT(*) as count FROM banners").get() as { count: number };
  if (bannerCount.count === 0) {
    const sampleBanners = [
      { title: 'Mega Summer Sale', subtitle: 'Up to 50% Off', image: 'https://picsum.photos/seed/banner1/1200/400', link: '/category/mobile' },
      { title: 'New Tech Arrival', subtitle: 'Explore Latest Gadgets', image: 'https://picsum.photos/seed/banner2/1200/400', link: '/category/computer' },
      { title: 'Fashion Week', subtitle: 'Trendy Collection 2026', image: 'https://picsum.photos/seed/banner3/1200/400', link: '/category/mens-fashion' },
    ];
    const insertBanner = db.prepare("INSERT INTO banners (title, subtitle, image, link) VALUES (?, ?, ?, ?)");
    sampleBanners.forEach(b => insertBanner.run(b.title, b.subtitle, b.image, b.link));
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
