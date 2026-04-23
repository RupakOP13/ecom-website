-- ============================================
-- NexaBuy E-Commerce Database Setup Script
-- Run this in MySQL: source setup.sql
-- ============================================

CREATE DATABASE IF NOT EXISTS nexabuy CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nexabuy;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    role ENUM('customer', 'admin') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    icon VARCHAR(50) DEFAULT '📦',
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Products Table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    compare_price DECIMAL(10,2) DEFAULT NULL,
    image_url VARCHAR(500),
    category_id INT,
    stock INT DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    featured BOOLEAN DEFAULT FALSE,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Cart Items Table
CREATE TABLE IF NOT EXISTS cart_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_cart_item (user_id, product_id)
) ENGINE=InnoDB;

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    order_number VARCHAR(20) NOT NULL UNIQUE,
    subtotal DECIMAL(10,2) NOT NULL,
    tax DECIMAL(10,2) DEFAULT 0.00,
    shipping DECIMAL(10,2) DEFAULT 0.00,
    total DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'processing', 'paid', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    payment_method VARCHAR(50) DEFAULT 'paypal',
    payment_id VARCHAR(100),
    payer_email VARCHAR(100),
    shipping_name VARCHAR(100),
    shipping_address TEXT,
    shipping_city VARCHAR(100),
    shipping_state VARCHAR(100),
    shipping_zip VARCHAR(20),
    shipping_country VARCHAR(100) DEFAULT 'India',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    product_image VARCHAR(500),
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ============================================
-- Seed Data: Categories
-- ============================================
INSERT INTO categories (name, slug, icon, description) VALUES
('Smartphones', 'smartphones', 'bx-mobile', 'Latest smartphones and mobile devices'),
('Laptops', 'laptops', 'bx-laptop', 'High-performance laptops and notebooks'),
('Audio', 'audio', 'bx-headphone', 'Headphones, speakers, and audio equipment'),
('Wearables', 'wearables', 'bx-stopwatch', 'Smartwatches, fitness bands, and wearables'),
('Gaming', 'gaming', 'bx-joystick', 'Gaming consoles, accessories, and peripherals'),
('Cameras', 'cameras', 'bx-camera', 'Digital cameras and photography equipment'),
('Tablets', 'tablets', 'bx-tab', 'Tablets and e-readers'),
('Accessories', 'accessories', 'bx-plug', 'Chargers, cables, cases, and more');

-- ============================================
-- Seed Data: Products (30 products)
-- ============================================
INSERT INTO products (name, slug, description, price, compare_price, image_url, category_id, stock, rating, total_reviews, featured) VALUES
-- Smartphones
('iPhone 15 Pro Max', 'iphone-15-pro-max', 'The most powerful iPhone ever with A17 Pro chip, titanium design, 48MP camera system, and USB-C. Experience unprecedented performance and photography capabilities.', 1499.99, 1599.99, 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&q=80', 1, 50, 4.80, 234, TRUE),
('Samsung Galaxy S24 Ultra', 'samsung-galaxy-s24-ultra', 'AI-powered flagship with Galaxy AI, S Pen, 200MP camera, Snapdragon 8 Gen 3, and titanium frame. The ultimate Android experience.', 1399.99, 1499.99, 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500&q=80', 1, 45, 4.70, 189, TRUE),
('Google Pixel 8 Pro', 'google-pixel-8-pro', 'Google Tensor G3 chip with best-in-class AI photography, 7 years of updates, and pure Android experience.', 999.99, 1099.99, 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&q=80', 1, 60, 4.60, 156, FALSE),
('OnePlus 12', 'oneplus-12', 'Snapdragon 8 Gen 3, Hasselblad camera, 100W SUPERVOOC charging, and stunning 2K LTPO display.', 799.99, 899.99, 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&q=80', 1, 80, 4.50, 120, FALSE),

-- Laptops
('MacBook Pro 16" M3 Max', 'macbook-pro-16-m3-max', 'Apple M3 Max chip with 40-core GPU, up to 128GB unified memory, Liquid Retina XDR display, and all-day battery life. The ultimate pro laptop.', 3499.99, 3699.99, 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&q=80', 2, 25, 4.90, 312, TRUE),
('Dell XPS 15', 'dell-xps-15', 'InfinityEdge OLED display, Intel Core i9, NVIDIA GeForce RTX 4070, stunning design with ultra-thin bezels.', 1899.99, 2099.99, 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500&q=80', 2, 35, 4.50, 178, FALSE),
('ASUS ROG Zephyrus G16', 'asus-rog-zephyrus-g16', 'Intel Core Ultra 9, NVIDIA RTX 4090, 240Hz OLED display, and premium aluminum chassis. Gaming perfection.', 2799.99, 2999.99, 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=500&q=80', 2, 20, 4.70, 145, TRUE),
('ThinkPad X1 Carbon Gen 11', 'thinkpad-x1-carbon-gen11', 'Ultra-lightweight business laptop with Intel vPro, gorgeous 2.8K OLED display, legendary keyboard, and enterprise security.', 1649.99, 1849.99, 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80', 2, 40, 4.60, 203, FALSE),

-- Audio
('Sony WH-1000XM5', 'sony-wh-1000xm5', 'Industry-leading noise cancellation, 30-hour battery, premium comfort, Hi-Res Audio, and multipoint connection. The gold standard.', 349.99, 399.99, 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&q=80', 3, 100, 4.80, 567, TRUE),
('AirPods Pro 2nd Gen', 'airpods-pro-2', 'H2 chip with 2x Active Noise Cancellation, Adaptive Audio, USB-C charging, and spatial audio with dynamic head tracking.', 249.99, 279.99, 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=500&q=80', 3, 150, 4.70, 890, TRUE),
('JBL Charge 5', 'jbl-charge-5', 'Powerful portable Bluetooth speaker with 20 hours of playtime, IP67 waterproof, and built-in powerbank.', 179.99, 199.99, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&q=80', 3, 75, 4.50, 345, FALSE),
('Bose QuietComfort Ultra', 'bose-qc-ultra', 'Immersive spatial audio, world-class noise cancellation, and luxurious comfort. Premium listening redefined.', 429.99, 449.99, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80', 3, 55, 4.60, 234, FALSE),

-- Wearables
('Apple Watch Ultra 2', 'apple-watch-ultra-2', '49mm titanium case, S9 SiP, precision dual-frequency GPS, 72-hour battery life, and 3000 nit display. Built for extreme adventure.', 799.99, 849.99, 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=500&q=80', 4, 40, 4.80, 267, TRUE),
('Samsung Galaxy Watch 6 Classic', 'galaxy-watch-6-classic', 'Rotating bezel, BioActive sensor, Wear OS, sleep coaching, and premium stainless steel design.', 399.99, 449.99, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80', 4, 65, 4.40, 178, FALSE),
('Garmin Fenix 7X Pro', 'garmin-fenix-7x-pro', 'Solar charging, LED flashlight, multi-band GPS, topo maps, and advanced training metrics. The ultimate adventure watch.', 899.99, 999.99, 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=500&q=80', 4, 30, 4.70, 156, FALSE),

-- Gaming
('PlayStation 5 Pro', 'ps5-pro', 'Enhanced GPU with 67% more CUs, advanced ray tracing, AI upscaling, 2TB SSD, and 8K output support. Next-gen gaming evolved.', 699.99, 749.99, 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=500&q=80', 5, 30, 4.90, 445, TRUE),
('Xbox Series X', 'xbox-series-x', '12 teraflops of processing power, 4K gaming at 120fps, 1TB custom SSD, and Xbox Game Pass Ultimate ready.', 499.99, 549.99, 'https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=500&q=80', 5, 50, 4.60, 367, FALSE),
('Nintendo Switch OLED', 'nintendo-switch-oled', 'Vibrant 7-inch OLED screen, wide adjustable stand, enhanced audio, 64GB internal storage. Play anywhere.', 349.99, 379.99, 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=500&q=80', 5, 70, 4.70, 523, TRUE),
('SteelSeries Arctis Nova Pro', 'steelseries-arctis-nova-pro', 'Hi-Fi gaming headset with active noise cancellation, hot-swappable battery, and premium drivers.', 349.99, 379.99, 'https://images.unsplash.com/photo-1599669454699-248893623440?w=500&q=80', 5, 45, 4.50, 189, FALSE),

-- Cameras
('Sony A7R V', 'sony-a7rv', '61MP full-frame mirrorless with AI-based autofocus, 8K video, 5-axis stabilization, and remarkable dynamic range.', 3899.99, 4199.99, 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&q=80', 6, 15, 4.90, 123, TRUE),
('Canon EOS R5', 'canon-eos-r5', '45MP full-frame, 8K RAW video, Dual Pixel CMOS AF II, in-body image stabilization. Professional imaging.', 3299.99, 3599.99, 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=500&q=80', 6, 20, 4.80, 198, FALSE),
('GoPro HERO12 Black', 'gopro-hero12-black', 'HyperSmooth 6.0 stabilization, 5.3K60 video, HDR photo, and Max Lens Mod 2.0. Adventure capture reimagined.', 399.99, 449.99, 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&q=80', 6, 90, 4.50, 345, FALSE),

-- Tablets
('iPad Pro 12.9" M2', 'ipad-pro-12-m2', 'M2 chip, Liquid Retina XDR, ProMotion, Face ID, Thunderbolt, Apple Pencil hover. The ultimate iPad.', 1099.99, 1199.99, 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&q=80', 7, 55, 4.80, 278, TRUE),
('Samsung Galaxy Tab S9 Ultra', 'galaxy-tab-s9-ultra', '14.6" Dynamic AMOLED 2X, Snapdragon 8 Gen 2, S Pen included, IP68 rated. Android productivity unleashed.', 1199.99, 1299.99, 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=500&q=80', 7, 35, 4.50, 156, FALSE),

-- Accessories
('Anker 737 Power Bank', 'anker-737-power-bank', '24,000mAh capacity, 140W USB-C output, smart digital display, and PowerIQ 3.0. Power everything.', 109.99, 129.99, 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=500&q=80', 8, 200, 4.60, 567, FALSE),
('Apple AirTag 4-Pack', 'apple-airtag-4pack', 'Precision Finding with Ultra Wideband, replaceable battery, IP67 water resistant. Never lose your things.', 99.99, 119.99, 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=500&q=80', 8, 300, 4.40, 890, FALSE),
('Samsung T7 Shield 2TB', 'samsung-t7-shield-2tb', 'Portable SSD with IP65 rating, 1,050 MB/s read speed, and shock resistance up to 3m drops.', 159.99, 189.99, 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500&q=80', 8, 120, 4.70, 234, FALSE),
('Logitech MX Master 3S', 'logitech-mx-master-3s', 'Ergonomic wireless mouse with 8K DPI sensor, MagSpeed scroll, USB-C charging, and multi-device support.', 99.99, 109.99, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&q=80', 8, 180, 4.80, 445, TRUE),
('Belkin 3-in-1 MagSafe Charger', 'belkin-3in1-magsafe', 'Wireless charging station for iPhone, Apple Watch, and AirPods. Fast 15W MagSafe charging with elegant design.', 139.99, 159.99, 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500&q=80', 8, 95, 4.50, 178, FALSE),
('Razer Huntsman V3 Pro', 'razer-huntsman-v3-pro', 'Analog optical switches, magnetic wrist rest, Chroma RGB, and rapid trigger technology. Precision keystroke control.', 249.99, 279.99, 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=500&q=80', 8, 60, 4.60, 234, FALSE);

-- ============================================
-- Create Default Admin User
-- Password: admin123 (bcrypt hashed)
-- ============================================
INSERT INTO users (name, email, password, role) VALUES
('Admin', 'admin@nexabuy.com', '$2a$10$rICGcNMKqWMYE5GQ4VnHqOaT7hJGQRmFrFBpWKaKJGQnGGQ9TGRKS', 'admin');

-- ============================================
-- Indexes for Performance
-- ============================================
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_featured ON products(featured);
CREATE INDEX idx_products_active ON products(active);
CREATE INDEX idx_cart_user ON cart_items(user_id);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_order_items_order ON order_items(order_id);

SELECT 'NexaBuy database setup complete!' AS status;
