const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

// Database file path
const DB_PATH = path.join(__dirname, '..', 'kriti.db');

// Create database connection
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database tables
function initializeDatabase() {
    // Create entries table
    db.run(`
        CREATE TABLE IF NOT EXISTS entries (
            id TEXT PRIMARY KEY,
            peopleCount INTEGER NOT NULL,
            fundingAmount REAL NOT NULL,
            description TEXT,
            date TEXT NOT NULL,
            createdAt TEXT NOT NULL,
            updatedAt TEXT NOT NULL
        )
    `, (err) => {
        if (err) {
            console.error('Error creating entries table:', err.message);
        } else {
            console.log('Entries table ready');
        }
    });

    // Create users table
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'admin',
            createdAt TEXT NOT NULL
        )
    `, (err) => {
        if (err) {
            console.error('Error creating users table:', err.message);
        } else {
            console.log('Users table ready');
            createDefaultAdmin();
        }
    });
}

// Create default admin user if not exists
function createDefaultAdmin() {
    const username = process.env.ADMIN_USERNAME;
    const password = process.env.ADMIN_PASSWORD;

    if (!username || !password) {
        console.warn('ADMIN_USERNAME / ADMIN_PASSWORD not set in .env - skipping default admin creation');
        return;
    }

    db.get('SELECT * FROM users WHERE username = ?', [username], async (err, row) => {
        if (err) {
            console.error('Error checking for admin user:', err.message);
            return;
        }

        if (!row) {
            const hashedPassword = await bcrypt.hash(password, 10);
            const createdAt = new Date().toISOString();

            db.run(
                'INSERT INTO users (username, password, role, createdAt) VALUES (?, ?, ?, ?)',
                [username, hashedPassword, 'admin', createdAt],
                (err) => {
                    if (err) {
                        console.error('Error creating admin user:', err.message);
                    } else {
                        console.log(`Default admin user created: ${username}`);
                    }
                }
            );
        } else {
            console.log('Admin user already exists');
        }
    });
}

module.exports = db;
