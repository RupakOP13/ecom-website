// ─── NexaBuy Database Setup Helper ───
// Run: node setup-db.js
// This creates the admin user with a proper bcrypt hash

const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function setup() {
    console.log('\n⚡ NexaBuy Database Setup\n');

    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        multipleStatements: true
    });

    console.log('✅ Connected to MySQL');

    // Create database
    await conn.query('CREATE DATABASE IF NOT EXISTS nexabuy');
    await conn.query('USE nexabuy');
    console.log('✅ Database created');

    // Read and execute setup.sql
    const fs = require('fs');
    const sql = fs.readFileSync('./setup.sql', 'utf8')
        .replace('CREATE DATABASE IF NOT EXISTS nexabuy;', '')
        .replace('USE nexabuy;', '');

    // Split by semicolons and run each statement
    const statements = sql.split(';').filter(s => s.trim() && !s.includes('INSERT INTO users'));
    for (const stmt of statements) {
        try { await conn.query(stmt); } catch(e) { /* ignore duplicates */ }
    }
    console.log('✅ Tables and seed data created');

    // Create admin with proper hash
    const hash = await bcrypt.hash('admin123', 10);
    try {
        await conn.query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', ['Admin', 'admin@nexabuy.com', hash, 'admin']);
        console.log('✅ Admin user created (admin@nexabuy.com / admin123)');
    } catch(e) {
        // Update existing
        await conn.query('UPDATE users SET password = ? WHERE email = ?', [hash, 'admin@nexabuy.com']);
        console.log('✅ Admin user updated');
    }

    await conn.end();
    console.log('\n🚀 Setup complete! Run: npm start\n');
}

setup().catch(e => { console.error('❌ Setup failed:', e.message); process.exit(1); });
