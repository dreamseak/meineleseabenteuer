const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'accounts.db');

let db = null;

function initDb() {
    return new Promise((resolve, reject) => {
        db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error('Error opening database:', err);
                reject(err);
            } else {
                console.log('Connected to SQLite database');
                createTables().then(resolve).catch(reject);
            }
        });
    });
}

function createTables() {
    return new Promise((resolve, reject) => {
        db.serialize(() => {
            // Accounts table
            db.run(`
                CREATE TABLE IF NOT EXISTS accounts (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    username TEXT UNIQUE NOT NULL,
                    password TEXT NOT NULL,
                    role TEXT DEFAULT 'student',
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `, (err) => {
                if (err) {
                    console.error('Error creating accounts table:', err);
                    reject(err);
                } else {
                    console.log('Accounts table ready');
                    resolve();
                }
            });
        });
    });
}

function getAccount(username) {
    return new Promise((resolve, reject) => {
        db.get('SELECT * FROM accounts WHERE username = ?', [username], (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

function createAccount(username, password, role = 'student') {
    return new Promise((resolve, reject) => {
        db.run('INSERT INTO accounts (username, password, role) VALUES (?, ?, ?)', 
            [username, password, role], 
            (err) => {
                if (err) {
                    reject(err);
                } else {
                    resolve({ username, role, created_at: new Date().toISOString() });
                }
            }
        );
    });
}

function getAllAccounts() {
    return new Promise((resolve, reject) => {
        db.all('SELECT username, role, created_at FROM accounts ORDER BY username', (err, rows) => {
            if (err) reject(err);
            else resolve(rows || []);
        });
    });
}

function deleteAccount(username) {
    return new Promise((resolve, reject) => {
        db.run('DELETE FROM accounts WHERE username = ?', [username], (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
}

function updateAccountRole(username, role) {
    return new Promise((resolve, reject) => {
        db.run('UPDATE accounts SET role = ? WHERE username = ?', [role, username], (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
}

module.exports = {
    initDb,
    getAccount,
    createAccount,
    getAllAccounts,
    deleteAccount,
    updateAccountRole
};
