const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: ['http://127.0.0.1:5500', 'https://meineleseabenteuer-production.up.railway.app', 'https://meineleseabenteuer.netlify.app'],
    credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from parent directory (frontend files)
app.use(express.static(path.join(__dirname, '..')));

// API Routes

// Create account (Register)
app.post('/api/account/create', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password required' });
        }

        const existing = await db.getAccount(username);
        if (existing) {
            return res.status(400).json({ error: 'Username already exists' });
        }

        const account = await db.createAccount(username, password, 'student');
        res.json({ success: true, account });
    } catch (error) {
        console.error('Error creating account:', error);
        res.status(500).json({ error: 'Failed to create account' });
    }
});

// Login
app.post('/api/account/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password required' });
        }

        const account = await db.getAccount(username);
        if (!account) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        if (account.password !== password) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        res.json({ 
            success: true, 
            username: account.username,
            role: account.role,
            created_at: account.created_at
        });
    } catch (error) {
        console.error('Error logging in:', error);
        res.status(500).json({ error: 'Failed to login' });
    }
});

// Get all accounts (admin only)
app.get('/api/accounts', async (req, res) => {
    try {
        const accounts = await db.getAllAccounts();
        res.json({ accounts });
    } catch (error) {
        console.error('Error fetching accounts:', error);
        res.status(500).json({ error: 'Failed to fetch accounts' });
    }
});

// Delete account (admin only)
app.delete('/api/account/:username', async (req, res) => {
    try {
        const { username } = req.params;
        await db.deleteAccount(username);
        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting account:', error);
        res.status(500).json({ error: 'Failed to delete account' });
    }
});

// Update account role (admin only)
app.put('/api/account/:username/role', async (req, res) => {
    try {
        const { username } = req.params;
        const { role } = req.body;

        if (!role) {
            return res.status(400).json({ error: 'Role required' });
        }

        await db.updateAccountRole(username, role);
        res.json({ success: true });
    } catch (error) {
        console.error('Error updating account role:', error);
        res.status(500).json({ error: 'Failed to update account' });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Initialize database and start server
db.initDb().then(() => {
    app.listen(PORT, () => {
        console.log(`\n🚀 Server running on http://localhost:${PORT}`);
        console.log(`📚 Open the app at http://localhost:${PORT}\n`);
    });
}).catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
});
