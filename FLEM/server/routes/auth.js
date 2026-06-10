const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { authRequired } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const router = express.Router();

const userSelect = 'id, full_name, username, email, role, theme_preference, created_at';

router.post('/signup', asyncHandler(async (req, res) => {
  const { full_name, username, email, password, theme_preference = 'dark' } = req.body;
  if (!full_name || !username || !email || !password) return res.status(400).json({ message: 'All fields are required.' });
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  const [exists] = await pool.query('SELECT id FROM users WHERE username=? OR email=?', [username, email]);
  if (exists.length) return res.status(409).json({ message: 'Username or email already exists.' });
  const hash = await bcrypt.hash(password, 12);
  const [result] = await pool.query(
    'INSERT INTO users(full_name, username, email, password_hash, role, theme_preference) VALUES(?,?,?,?,?,?)',
    [full_name, username, email, hash, 'user', theme_preference]
  );
  res.status(201).json({ message: 'Account created successfully.', id: result.insertId });
}));

router.post('/signin', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
  const [rows] = await pool.query(`SELECT * FROM users WHERE email=? OR username=? LIMIT 1`, [email, email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ message: 'Invalid login credentials.' });
  const token = jwt.sign({ id: user.id, role: user.role, username: user.username }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '2h' });
  res.json({ message: 'Login successful.', token, user: { id: user.id, full_name: user.full_name, username: user.username, email: user.email, role: user.role, theme_preference: user.theme_preference, created_at: user.created_at } });
}));

router.get('/me', authRequired, asyncHandler(async (req, res) => {
  const [rows] = await pool.query(`SELECT ${userSelect} FROM users WHERE id=?`, [req.user.id]);
  if (!rows[0]) return res.status(404).json({ message: 'User not found.' });
  res.json(rows[0]);
}));

router.put('/theme', authRequired, asyncHandler(async (req, res) => {
  const { theme_preference } = req.body;
  if (!['dark', 'light', 'neon', 'royal'].includes(theme_preference)) return res.status(400).json({ message: 'Invalid theme.' });
  await pool.query('UPDATE users SET theme_preference=? WHERE id=?', [theme_preference, req.user.id]);
  res.json({ message: 'Theme saved.', theme_preference });
}));

module.exports = router;
