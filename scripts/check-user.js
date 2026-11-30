require('dotenv').config();
const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const c = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
(async () => {
  await c.connect();
  const r = await c.query("SELECT email,password,status FROM users WHERE email=$1", ['petugas@nsprime.co.id']);
  console.log(JSON.stringify(r.rows));
  if (r.rows[0]) console.log('bcrypt compare:', await bcrypt.compare('Petugas#12345', r.rows[0].password));
  await c.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
