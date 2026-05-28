const express = require('express');
const session = require('express-session');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const app = express();

const PORT = process.env.PORT || 8080;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

// Setup SQLite Database
const db = new sqlite3.Database('./newsletter.db', (err) => {
    if (err) console.error(err.message);
    else console.log('Connected to the SQLite database.');
});

// Run DB setup inside serialize
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS subscribers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        signup_date TEXT NOT NULL
    )`);
    db.run(`CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
    )`);
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: 'aqza-super-secret-key-2026',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // Set to true if using HTTPS
}));

// API Endpoint for Newsletter Subscription
app.post('/api/subscribe', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const date = new Date().toISOString();
    db.run(`INSERT INTO subscribers (email, signup_date) VALUES (?, ?)`, [email, date], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE')) {
                return res.status(400).json({ error: 'Email already subscribed' });
            }
            return res.status(500).json({ error: 'Database error' });
        }
        res.json({ success: true, message: 'Successfully subscribed' });
    });
});

// Admin Authentication Middleware
function isAuthenticated(req, res, next) {
    if (req.session.authenticated) return next();
    res.redirect('/admin/login');
}

// Admin Routes
app.get('/admin/signup', (req, res) => {
    res.sendFile(path.join(__dirname, 'signup.html'));
});

app.post('/admin/signup', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.send('<script>alert("Username and password are required"); window.location.href="/admin/signup";</script>');
    }

    db.run(`INSERT INTO admins (username, password) VALUES (?, ?)`, [username.trim(), password], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE')) {
                return res.send('<script>alert("Username is already taken"); window.location.href="/admin/signup";</script>');
            }
            return res.send('<script>alert("Database error during registration"); window.location.href="/admin/signup";</script>');
        }
        // Auto-login after registration
        req.session.authenticated = true;
        req.session.adminUsername = username.trim();
        res.send('<script>alert("Admin account registered successfully!"); window.location.href="/admin/subscribers";</script>');
    });
});

app.get('/admin/login', (req, res) => {
    // If no admins exist in database, redirect to signup automatically
    db.get(`SELECT COUNT(*) as count FROM admins`, [], (err, row) => {
        if (err) {
            return res.status(500).send('Database error');
        }
        if (!row || row.count === 0) {
            return res.redirect('/admin/signup?msg=first_time');
        }
        res.sendFile(path.join(__dirname, 'login.html'));
    });
});

app.post('/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.send('<script>alert("Username and password are required"); window.location.href="/admin/login";</script>');
    }

    db.get(`SELECT * FROM admins WHERE username = ? AND password = ?`, [username.trim(), password], (err, row) => {
        if (err) {
            return res.status(500).send('Database error');
        }
        if (row) {
            req.session.authenticated = true;
            req.session.adminUsername = row.username;
            res.redirect('/admin/subscribers');
        } else {
            res.send('<script>alert("Incorrect Username or Password"); window.location.href="/admin/login";</script>');
        }
    });
});

app.get('/admin/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/admin/login');
    });
});

app.get('/admin/subscribers', isAuthenticated, (req, res) => {
    db.all(`SELECT * FROM subscribers ORDER BY id DESC`, [], (err, rows) => {
        if (err) return res.status(500).send('Database error');
        
        let tableRows = rows.map(row => `
            <tr class="table-row">
                <td class="table-cell font-mono text-muted">${row.id}</td>
                <td class="table-cell font-medium">${row.email}</td>
                <td class="table-cell text-muted">${new Date(row.signup_date).toLocaleString()}</td>
            </tr>
        `).join('');

        const html = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>AQZA Admin | Subscribers Database</title>
                <link rel="preconnect" href="https://fonts.googleapis.com">
                <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&display=swap" rel="stylesheet">
                <style>
                    :root {
                        --bg-color: #050505;
                        --card-bg: rgba(20, 20, 22, 0.6);
                        --border-color: rgba(255, 255, 255, 0.08);
                        --text-color: #ffffff;
                        --text-muted: #888888;
                        --accent-color: #D4AF37; /* Luxury Gold */
                        --transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                    }
                    body {
                        font-family: 'Outfit', sans-serif;
                        background-color: var(--bg-color);
                        color: var(--text-color);
                        margin: 0;
                        padding: 3rem 2rem;
                        min-height: 100vh;
                        display: flex;
                        justify-content: center;
                        align-items: flex-start;
                        box-sizing: border-box;
                    }
                    .admin-container {
                        width: 100%;
                        max-width: 900px;
                        background: var(--card-bg);
                        backdrop-filter: blur(20px);
                        border: 1px solid var(--border-color);
                        border-radius: 16px;
                        padding: 3rem;
                        box-shadow: 0 30px 60px rgba(0, 0, 0, 0.6);
                    }
                    .header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        border-bottom: 1px solid var(--border-color);
                        padding-bottom: 2rem;
                        margin-bottom: 2.5rem;
                    }
                    .brand-title {
                        margin: 0;
                        font-size: 2.2rem;
                        font-weight: 800;
                        letter-spacing: 0.15em;
                        color: var(--text-color);
                    }
                    .brand-title span {
                        font-weight: 300;
                        color: var(--text-muted);
                        font-size: 1.1rem;
                        letter-spacing: 0.05em;
                    }
                    .user-profile {
                        display: flex;
                        align-items: center;
                        gap: 1.5rem;
                    }
                    .profile-info {
                        text-align: right;
                    }
                    .profile-label {
                        font-size: 0.75rem;
                        text-transform: uppercase;
                        letter-spacing: 0.1em;
                        color: var(--text-muted);
                    }
                    .profile-name {
                        font-size: 0.95rem;
                        font-weight: 600;
                    }
                    .logout-btn {
                        background: rgba(255, 68, 68, 0.1);
                        color: #ff4444;
                        border: 1px solid rgba(255, 68, 68, 0.2);
                        padding: 0.6rem 1.2rem;
                        border-radius: 8px;
                        font-size: 0.85rem;
                        font-weight: 600;
                        cursor: pointer;
                        text-transform: uppercase;
                        letter-spacing: 0.05em;
                        transition: var(--transition);
                    }
                    .logout-btn:hover {
                        background: #ff4444;
                        color: white;
                        border-color: #ff4444;
                        box-shadow: 0 0 15px rgba(255, 68, 68, 0.4);
                    }
                    .dashboard-summary {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 1.5rem;
                    }
                    .summary-title {
                        font-size: 1.25rem;
                        font-weight: 600;
                        margin: 0;
                    }
                    .badge {
                        background: var(--border-color);
                        padding: 0.4rem 0.8rem;
                        border-radius: 20px;
                        font-size: 0.85rem;
                        font-weight: 600;
                        color: var(--accent-color);
                        border: 1px solid rgba(212, 175, 55, 0.2);
                    }
                    .table-wrapper {
                        overflow-x: auto;
                        border: 1px solid var(--border-color);
                        border-radius: 12px;
                        background: rgba(0, 0, 0, 0.2);
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        text-align: left;
                    }
                    th {
                        background: rgba(255, 255, 255, 0.02);
                        padding: 1.2rem 1.5rem;
                        font-size: 0.8rem;
                        font-weight: 600;
                        text-transform: uppercase;
                        letter-spacing: 0.1em;
                        color: var(--text-muted);
                        border-bottom: 1px solid var(--border-color);
                    }
                    .table-row {
                        border-bottom: 1px solid rgba(255, 255, 255, 0.03);
                        transition: var(--transition);
                    }
                    .table-row:hover {
                        background: rgba(255, 255, 255, 0.015);
                    }
                    .table-row:last-child {
                        border-bottom: none;
                    }
                    .table-cell {
                        padding: 1.2rem 1.5rem;
                        font-size: 0.95rem;
                    }
                    .font-mono {
                        font-family: monospace;
                    }
                    .text-muted {
                        color: var(--text-muted);
                    }
                    .font-medium {
                        font-weight: 600;
                    }
                    .empty-state {
                        text-align: center;
                        padding: 4rem 2rem;
                        color: var(--text-muted);
                    }
                </style>
            </head>
            <body>
                <div class="admin-container">
                    <div class="header">
                        <h1 class="brand-title">AQZA <span>/ Admin Portal</span></h1>
                        <div class="user-profile">
                            <div class="profile-info">
                                <div class="profile-label">Administrator</div>
                                <div class="profile-name">${req.session.adminUsername || 'Admin'}</div>
                            </div>
                            <button class="logout-btn" onclick="window.location.href='/admin/logout'">Logout</button>
                        </div>
                    </div>
                    
                    <div class="dashboard-summary">
                        <h2 class="summary-title">Newsletter Subscribers</h2>
                        <span class="badge">${rows.length} Subscribed</span>
                    </div>

                    <div class="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th style="width: 10%;">ID</th>
                                    <th style="width: 50%;">Email Address</th>
                                    <th style="width: 40%;">Sign Up Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${tableRows || '<tr><td colspan="3" class="empty-state">No subscribers have registered yet.</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>
            </body>
            </html>
        `;
        res.send(html);
    });
});

// Serve static files AFTER API/Admin routes so it doesn't override them
app.use(express.static(__dirname));

// Fallback to index.html for root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
