# ⚡ NexaBuy — E-Commerce Web App with Payment Gateway

A fully functional, premium electronics e-commerce web application built with **Node.js**, **Express**, **MySQL**, and **PayPal Sandbox** integration.

## 🎯 Features

### Customer Features
- **Product Browsing** — Browse 30+ products across 8 categories with search, filters, and sorting
- **Product Details** — Detailed product view with images, ratings, pricing, and stock info
- **Cart Management** — Add/remove items, update quantities, real-time price calculation
- **Secure Checkout** — Shipping form with address validation
- **PayPal Payment** — PayPal Sandbox integration for secure dummy payments
- **Order History** — Track all past orders with status and details
- **User Authentication** — JWT-based register/login with bcrypt password hashing

### Admin Features
- **Dashboard** — Stats overview (products, orders, revenue, customers)
- **Product Management** — Full CRUD (Create, Read, Update, Delete) for products
- **Order Management** — View all orders, update order status

### Security
- **JWT Authentication** — Secure token-based sessions
- **Bcrypt Hashing** — Password encryption with salt rounds
- **Helmet.js** — HTTP security headers
- **Rate Limiting** — API request throttling
- **SQL Parameterization** — Protection against SQL injection
- **HTTPS Ready** — SSL/TLS compatible

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Payment | PayPal JavaScript SDK (Sandbox) |
| Auth | JWT + Bcrypt |
| Security | Helmet, Rate Limiter |

## 📋 Prerequisites

- **Node.js** (v16+)
- **MySQL** (v8+)
- **PayPal Developer Account** (for sandbox credentials)

## 🚀 Setup & Installation

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Edit `.env` file with your MySQL credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=nexabuy
```

### 3. Setup Database
**Option A** — Run the SQL script directly:
```bash
mysql -u root -p < setup.sql
```

**Option B** — Use the setup helper:
```bash
npm run setup-db
```

### 4. Start the Server
```bash
npm start
```
Visit: **http://localhost:3000**

## 🔑 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@nexabuy.com | admin123 |

## 📁 Project Structure
```
nexabuy/
├── server.js           # Express server with all API routes
├── setup.sql           # MySQL schema + seed data
├── setup-db.js         # Database setup helper
├── .env                # Environment configuration
├── package.json        # Dependencies
└── public/             # Frontend (static files)
    ├── index.html      # Homepage
    ├── shop.html       # Products listing
    ├── product.html    # Product detail
    ├── cart.html       # Shopping cart
    ├── checkout.html   # Checkout + PayPal
    ├── auth.html       # Login/Register
    ├── orders.html     # Order history
    ├── admin.html      # Admin dashboard
    ├── css/style.css   # Global stylesheet
    └── js/common.js    # Shared utilities
```

## 🎨 Design Highlights
- Dark premium theme with glassmorphism effects
- Gradient accents (Purple → Cyan)
- Smooth animations and hover effects
- Fully responsive (mobile, tablet, desktop)
- Modern typography (Inter + Outfit)

## 📖 Topics Covered
1. **Tech Backbone** — Node.js/Express backend, MySQL database, RESTful API
2. **Payment Solutions** — PayPal SDK sandbox integration, order processing
3. **Security** — JWT auth, bcrypt, helmet, rate limiting, parameterized queries

---
*Mini Project 1: End-to-End E-Commerce Web App with Payment Gateway*
