
const express = require('express');
const router = express.Router();
const User = require('../User');

// Test route to verify router is working
router.get('/test', (req, res) => {
  console.log('Auth test route hit');
  res.json({ message: 'Auth router is working!' });
});

// Register
router.post('/register', async (req, res) => {
  console.log('Register request body:', req.body);
  // Accept name as fullName, username, or name
  let name = req.body.name || req.body.fullName || req.body.username;
  const { email, password, role } = req.body;
  if (!name || !email || !password || !role) {
    console.log('Missing required fields:', { name, email, password, role });
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const user = new User({ name, email, password, role });
    await user.save();
    res.status(201).json({ message: 'User registered successfully', user });
  } catch (err) {
    console.log('Registration error:', err);
    res.status(400).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email, password }); // In production, use hashed passwords!
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    res.json({ message: 'Login successful', user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
