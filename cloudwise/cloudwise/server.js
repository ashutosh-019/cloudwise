const express = require('express');
const { Pool } = require('pg');
const { advise } = require('./advisor');
const app = express();
app.use(express.json());
app.use(express.static('public'));

const db = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } }) : null;
const memory = [];
const ready = db ? db.query('create table if not exists estimates (id serial primary key, data jsonb, created timestamptz default now())') : Promise.resolve();
ready.catch(e => console.error('Database setup failed:', e.message));

app.get('/health', (req, res) => res.json({
  roll_no: process.env.ROLL_NO || 'SET_ROLL_NO',
  problem: 'CloudWise',
  commit: process.env.RENDER_GIT_COMMIT || 'local'
}));

app.post('/api/advise', async (req, res) => {
  const users = Number(req.body.users), storage = Number(req.body.storage);
  const { control, custom } = req.body;
  if (!(users >= 1 && users <= 1e6) || !(storage >= 0 && storage <= 1e5) ||
      !['high', 'low'].includes(control) || !['yes', 'no'].includes(custom))
    return res.status(400).json({ error: 'Enter users from 1 to 1,000,000 and storage from 0 to 100,000 GB.' });
  const result = advise({ users, storage, control, custom });
  const record = { users, storage, control, custom, ...result };
  try {
    if (db) await db.query('insert into estimates(data) values($1)', [record]);
    else { memory.unshift(record); memory.length = Math.min(memory.length, 50); }
  } catch (e) { console.error(e.message); }
  res.json(result);
});

// Evaluator login (HTTP Basic), set ADMIN_USER and ADMIN_PASS
app.get('/api/history', async (req, res) => {
  const { ADMIN_USER, ADMIN_PASS } = process.env;
  const expected = 'Basic ' + Buffer.from(`${ADMIN_USER}:${ADMIN_PASS}`).toString('base64');
  if (!ADMIN_USER || !ADMIN_PASS || req.headers.authorization !== expected)
    return res.set('WWW-Authenticate', 'Basic').status(401).send('Login required');
  try {
    res.json(db ? (await db.query('select data, created from estimates order by id desc limit 50')).rows : memory);
  } catch (e) { res.status(500).json({ error: 'Could not read history.' }); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}`));
