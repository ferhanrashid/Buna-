import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import { Server } from "socket.io";
import http from "http";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("database.sqlite");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    uid TEXT PRIMARY KEY,
    phoneNumber TEXT,
    password TEXT,
    displayName TEXT,
    role TEXT,
    balance REAL,
    demoBalance REAL,
    status TEXT,
    hasDeposited INTEGER,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    userId TEXT,
    bet REAL,
    win REAL,
    reels TEXT,
    mode TEXT,
    timestamp TEXT
  );

  CREATE TABLE IF NOT EXISTS deposit_requests (
    id TEXT PRIMARY KEY,
    userId TEXT,
    amount REAL,
    method TEXT,
    transactionId TEXT,
    status TEXT,
    timestamp TEXT
  );

  CREATE TABLE IF NOT EXISTS withdrawal_requests (
    id TEXT PRIMARY KEY,
    userId TEXT,
    amount REAL,
    method TEXT,
    accountNumber TEXT,
    status TEXT,
    timestamp TEXT
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    action TEXT,
    details TEXT,
    adminUid TEXT,
    timestamp TEXT
  );
`);

// Seed admin if not exists
const adminPhone = '+251952779456';
const admin = db.prepare("SELECT * FROM users WHERE uid = ?").get(adminPhone);
if (!admin) {
  db.prepare(`
    INSERT INTO users (uid, phoneNumber, password, displayName, role, balance, demoBalance, status, hasDeposited, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    adminPhone,
    adminPhone,
    'farhan1+1',
    'Super Admin',
    'admin',
    1000000,
    1000000,
    'approved',
    1,
    new Date().toISOString()
  );
}

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.set("io", io);

io.on("connection", (socket) => {
  console.log("Client connected to socket");
});

app.use(cors());
app.use(express.json());

const PORT = parseInt(process.env.PORT || '3000', 10);

// API Routes
app.get("/api/users", (req, res) => {
  const users = db.prepare("SELECT * FROM users").all();
  res.json(users.map((u: any) => ({ ...u, hasDeposited: !!u.hasDeposited })));
});

app.get("/api/users/:uid", (req, res) => {
  const user = db.prepare("SELECT * FROM users WHERE uid = ?").get(req.params.uid) as any;
  if (user) {
    res.json({ ...user, hasDeposited: !!user.hasDeposited });
  } else {
    res.status(404).json({ error: "User not found" });
  }
});

app.post("/api/users", (req, res) => {
  const userData = req.body;
  try {
    db.prepare(`
      INSERT INTO users (uid, phoneNumber, password, displayName, role, balance, demoBalance, status, hasDeposited, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userData.uid,
      userData.phoneNumber,
      userData.password,
      userData.displayName,
      userData.role || 'user',
      userData.balance || 0,
      userData.demoBalance || 10000,
      userData.status || 'approved',
      userData.hasDeposited ? 1 : 0,
      userData.createdAt || new Date().toISOString()
    );
    req.app.get("io").emit("data_change", { type: 'user' });
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: "User already exists or invalid data" });
  }
});

app.patch("/api/users/:uid", (req, res) => {
  const updates = req.body;
  const user = db.prepare("SELECT * FROM users WHERE uid = ?").get(req.params.uid) as any;
  if (!user) return res.status(404).json({ error: "User not found" });

  const newUser = { ...user, ...updates };
  db.prepare(`
    UPDATE users SET
      phoneNumber = ?, password = ?, displayName = ?, role = ?, balance = ?,
      demoBalance = ?, status = ?, hasDeposited = ?
    WHERE uid = ?
  `).run(
    newUser.phoneNumber,
    newUser.password,
    newUser.displayName,
    newUser.role,
    newUser.balance,
    newUser.demoBalance,
    newUser.status,
    newUser.hasDeposited ? 1 : 0,
    req.params.uid
  );
  req.app.get("io").emit("data_change", { type: 'user' });
  res.json({ success: true });
});

app.delete("/api/users/:uid", (req, res) => {
  db.prepare("DELETE FROM users WHERE uid = ?").run(req.params.uid);
  req.app.get("io").emit("data_change", { type: 'user' });
  res.json({ success: true });
});

app.get("/api/sessions", (req, res) => {
  const sessions = db.prepare("SELECT * FROM sessions ORDER BY timestamp DESC").all();
  res.json(sessions.map((s: any) => {
    if (s.reels && s.reels !== 'undefined') {
      try {
        return { ...s, reels: JSON.parse(s.reels) };
      } catch (e) {
        console.error("Failed to parse reels:", s.reels, e);
        return { ...s, reels: [] };
      }
    }
    return { ...s, reels: [] };
  }));
});

app.post("/api/sessions", (req, res) => {
  const session = req.body;
  const id = Math.random().toString(36).substr(2, 9);
  db.prepare(`
    INSERT INTO sessions (id, userId, bet, win, reels, mode, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    session.userId,
    session.bet,
    session.win,
    JSON.stringify(session.reels),
    session.mode,
    new Date().toISOString()
  );
  res.json({ success: true });
});

app.get("/api/deposit-requests", (req, res) => {
  const requests = db.prepare("SELECT * FROM deposit_requests ORDER BY timestamp DESC").all();
  res.json(requests);
});

app.post("/api/deposit-requests", (req, res) => {
  const request = req.body;
  const id = Math.random().toString(36).substr(2, 9);
  db.prepare(`
    INSERT INTO deposit_requests (id, userId, amount, method, transactionId, status, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    request.userId,
    request.amount,
    request.method,
    request.transactionId,
    'pending',
    new Date().toISOString()
  );
  res.json({ success: true });
});

app.patch("/api/deposit-requests/:id", (req, res) => {
  const { status } = req.body;
  const request = db.prepare("SELECT * FROM deposit_requests WHERE id = ?").get(req.params.id) as any;
  if (request && request.status === 'pending') {
    db.prepare("UPDATE deposit_requests SET status = ? WHERE id = ?").run(status, req.params.id);
    if (status === 'approved') {
      db.prepare("UPDATE users SET balance = balance + ?, hasDeposited = 1 WHERE uid = ?").run(request.amount, request.userId);
    }
    req.app.get("io").emit("data_change", { type: 'deposit' });
    res.json({ success: true });
  } else {
    res.status(400).json({ error: "Invalid request or already processed" });
  }
});

app.get("/api/withdrawal-requests", (req, res) => {
  const requests = db.prepare("SELECT * FROM withdrawal_requests ORDER BY timestamp DESC").all();
  res.json(requests);
});

app.post("/api/withdrawal-requests", (req, res) => {
  const request = req.body;
  const user = db.prepare("SELECT * FROM users WHERE uid = ?").get(request.userId) as any;
  if (user && user.balance >= request.amount) {
    const id = Math.random().toString(36).substr(2, 9);
    db.prepare("UPDATE users SET balance = balance - ? WHERE uid = ?").run(request.amount, request.userId);
    db.prepare(`
      INSERT INTO withdrawal_requests (id, userId, amount, method, accountNumber, status, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      request.userId,
      request.amount,
      request.method,
      request.accountNumber,
      'pending',
      new Date().toISOString()
    );
    req.app.get("io").emit("data_change", { type: 'withdrawal' });
    res.json({ success: true });
  } else {
    res.status(400).json({ error: "Insufficient funds" });
  }
});

app.patch("/api/withdrawal-requests/:id", (req, res) => {
  const { status } = req.body;
  const request = db.prepare("SELECT * FROM withdrawal_requests WHERE id = ?").get(req.params.id) as any;
  if (request && request.status === 'pending') {
    db.prepare("UPDATE withdrawal_requests SET status = ? WHERE id = ?").run(status, req.params.id);
    if (status === 'rejected') {
      db.prepare("UPDATE users SET balance = balance + ? WHERE uid = ?").run(request.amount, request.userId);
    }
    req.app.get("io").emit("data_change", { type: 'withdrawal' });
    res.json({ success: true });
  } else {
    res.status(400).json({ error: "Invalid request or already processed" });
  }
});

app.get("/api/audit-logs", (req, res) => {
  const logs = db.prepare("SELECT * FROM audit_logs ORDER BY timestamp DESC").all();
  res.json(logs);
});

app.post("/api/audit-logs", (req, res) => {
  const log = req.body;
  const id = Math.random().toString(36).substr(2, 9);
  db.prepare(`
    INSERT INTO audit_logs (id, action, details, adminUid, timestamp)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    id,
    log.action,
    log.details,
    log.adminUid,
    new Date().toISOString()
  );
  req.app.get("io").emit("data_change", { type: 'audit' });
  res.json({ success: true });
});

// Vite middleware for development
async function startServer() {
  // Global error handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
