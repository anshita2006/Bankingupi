const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const PORT = 3000;
const SECRET_KEY = 'myjwtsecret';

// Dummy user and balance
const USER = { username: 'user1', password: 'password123' };
let accountBalance = 1000;

// Login route
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === USER.username && password === USER.password) {
    const token = jwt.sign({ username }, SECRET_KEY, { expiresIn: '1h' });
    return res.json({ message: 'Login successful', token });
  }
  res.status(401).json({ message: 'Invalid username or password' });
});

// Middleware to authenticate token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Authorization header missing' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token missing' });

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid or expired token' });
    req.user = user;
    next();
  });
}

// Protected routes
app.get('/balance', authenticateToken, (req, res) => {
  res.json({ balance: accountBalance });
});

app.post('/deposit', authenticateToken, (req, res) => {
  const { amount } = req.body;
  if (typeof amount !== 'number' || amount <= 0)
    return res.status(400).json({ message: 'Invalid deposit amount' });

  accountBalance += amount;
  res.json({ message: `Deposited ₹${amount} successfully`, newBalance: accountBalance });
});

app.post('/withdraw', authenticateToken, (req, res) => {
  const { amount } = req.body;
  if (typeof amount !== 'number' || amount <= 0)
    return res.status(400).json({ message: 'Invalid withdrawal amount' });

  if (amount > accountBalance)
    return res.status(400).json({ message: 'Insufficient balance' });

  accountBalance -= amount;
  res.json({ message: `Withdrawn ₹${amount} successfully`, newBalance: accountBalance });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Banking API running on http://localhost:${PORT}`);
});
