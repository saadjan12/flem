const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { authRequired, adminRequired } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const router = express.Router();
router.use(authRequired, adminRequired);

const tables = {
  users: ['full_name','username','email','password','role','theme_preference'],
  players: ['player_name','game_name','rank_title','country','score','avatar_url'],
  tournaments: ['title','game_name','tournament_date','registration_fee','prize_pool','total_slots','available_slots','status'],
  leaderboard: ['player_id','game_name','wins','losses','score']
};

router.get('/summary', asyncHandler(async (_req, res) => {
  const keys = ['users','players','tournaments','tournament_registrations','leaderboard','contact_messages'];
  const data = {};
  for (const key of keys) {
    const [rows] = await pool.query(`SELECT COUNT(*) total FROM ${key}`);
    data[key] = rows[0].total;
  }
  res.json(data);
}));

router.get('/:resource', asyncHandler(async (req, res) => {
  const { resource } = req.params;
  const search = req.query.search || '';
  const allowed = ['users','players','tournaments','tournament_registrations','leaderboard','contact_messages'];
  if (!allowed.includes(resource)) return res.status(404).json({ message: 'Unknown admin resource.' });
  let sql = `SELECT * FROM ${resource}`;
  const params = [];
  if (search) {
    if (resource === 'users') { sql += ' WHERE full_name LIKE ? OR username LIKE ? OR email LIKE ?'; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    if (resource === 'players') { sql += ' WHERE player_name LIKE ? OR game_name LIKE ? OR country LIKE ?'; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    if (resource === 'tournaments') { sql += ' WHERE title LIKE ? OR game_name LIKE ? OR status LIKE ?'; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    if (resource === 'contact_messages') { sql += ' WHERE name LIKE ? OR email LIKE ? OR subject LIKE ?'; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  }
  sql += ' ORDER BY id DESC';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
}));

router.post('/:resource', asyncHandler(async (req, res) => {
  const { resource } = req.params;
  if (!tables[resource]) return res.status(400).json({ message: 'Create not allowed for this resource.' });
  const body = { ...req.body };
  if (resource === 'users') {
    if (!body.password) return res.status(400).json({ message: 'Password is required for new users.' });
    body.password_hash = await bcrypt.hash(body.password, 12);
    delete body.password;
  }
  const keys = Object.keys(body).filter(k => k !== 'id' && (resource !== 'users' || k !== 'password_hash' || body[k]));
  const values = keys.map(k => body[k]);
  const [result] = await pool.query(`INSERT INTO ${resource}(${keys.join(',')}) VALUES(${keys.map(()=>'?').join(',')})`, values);
  res.status(201).json({ message: `${resource} created.`, id: result.insertId });
}));

router.put('/:resource/:id', asyncHandler(async (req, res) => {
  const { resource, id } = req.params;
  if (!tables[resource]) return res.status(400).json({ message: 'Update not allowed for this resource.' });
  const body = { ...req.body };
  delete body.id; delete body.created_at; delete body.updated_at; delete body.registration_date;
  if (resource === 'users') {
    if (body.password) body.password_hash = await bcrypt.hash(body.password, 12);
    delete body.password;
  }
  const keys = Object.keys(body).filter(k => body[k] !== undefined && body[k] !== '');
  if (!keys.length) return res.status(400).json({ message: 'No fields to update.' });
  await pool.query(`UPDATE ${resource} SET ${keys.map(k=>`${k}=?`).join(', ')} WHERE id=?`, [...keys.map(k => body[k]), id]);
  res.json({ message: `${resource} updated.` });
}));

router.delete('/:resource/:id', asyncHandler(async (req, res) => {
  const { resource, id } = req.params;
  if (!tables[resource]) return res.status(400).json({ message: 'Delete not allowed for this resource.' });
  await pool.query(`DELETE FROM ${resource} WHERE id=?`, [id]);
  res.json({ message: `${resource} deleted.` });
}));

module.exports = router;
