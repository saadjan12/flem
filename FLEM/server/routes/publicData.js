const express = require('express');
const pool = require('../config/db');
const { authRequired } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const router = express.Router();

router.get('/players', asyncHandler(async (req, res) => {
  const { search = '', game = '', rank = '', country = '' } = req.query;
  const where = [];
  const params = [];
  if (search) { where.push('player_name LIKE ?'); params.push(`%${search}%`); }
  if (game) { where.push('game_name=?'); params.push(game); }
  if (rank) { where.push('rank_title=?'); params.push(rank); }
  if (country) { where.push('country=?'); params.push(country); }
  const sql = `SELECT * FROM players ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY score DESC`;
  const [rows] = await pool.query(sql, params);
  res.json(rows);
}));

router.get('/filters', asyncHandler(async (_req, res) => {
  const [games] = await pool.query('SELECT DISTINCT game_name value FROM players ORDER BY game_name');
  const [ranks] = await pool.query('SELECT DISTINCT rank_title value FROM players ORDER BY rank_title');
  const [countries] = await pool.query('SELECT DISTINCT country value FROM players ORDER BY country');
  res.json({ games, ranks, countries });
}));

router.get('/tournaments', asyncHandler(async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM tournaments ORDER BY tournament_date ASC');
  res.json(rows);
}));

router.post('/registrations', authRequired, asyncHandler(async (req, res) => {
  const { tournament_id, player_name, email, card_name, card_number } = req.body;
  if (!tournament_id || !player_name || !email || !card_name || !card_number) return res.status(400).json({ message: 'All registration and payment fields are required.' });
  const [tournamentRows] = await pool.query('SELECT * FROM tournaments WHERE id=?', [tournament_id]);
  const tournament = tournamentRows[0];
  if (!tournament) return res.status(404).json({ message: 'Tournament not found.' });
  if (tournament.available_slots <= 0 || tournament.status !== 'Open') return res.status(400).json({ message: 'Tournament registration is closed.' });
  const payment_status = String(card_number).replace(/\s/g, '').endsWith('0') ? 'failed' : 'paid';
  const transaction_id = `FLEM-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
  if (payment_status === 'failed') return res.status(402).json({ message: 'Simulated payment failed. Use any card number not ending in 0.', payment_status, transaction_id });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query('INSERT INTO tournament_registrations(user_id,tournament_id,player_name,email,payment_status,transaction_id) VALUES(?,?,?,?,?,?)', [req.user.id, tournament_id, player_name, email, payment_status, transaction_id]);
    await conn.query('UPDATE tournaments SET available_slots = available_slots - 1 WHERE id=? AND available_slots > 0', [tournament_id]);
    await conn.commit();
    res.status(201).json({ message: 'Registration successful and payment confirmed.', id: result.insertId, transaction_id, payment_status });
  } catch (err) { await conn.rollback(); throw err; } finally { conn.release(); }
}));

router.get('/leaderboard', asyncHandler(async (_req, res) => {
  const [rows] = await pool.query(`SELECT ROW_NUMBER() OVER (ORDER BY l.score DESC) AS rank_no, l.id, p.player_name, l.game_name, l.wins, l.losses, l.score, l.updated_at FROM leaderboard l JOIN players p ON p.id=l.player_id ORDER BY l.score DESC`);
  res.json(rows);
}));

router.post('/contact', asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !subject || !message) return res.status(400).json({ message: 'All contact fields are required.' });
  const [result] = await pool.query('INSERT INTO contact_messages(name,email,subject,message) VALUES(?,?,?,?)', [name, email, subject, message]);
  res.status(201).json({ message: 'Message sent successfully.', id: result.insertId });
}));

module.exports = router;
