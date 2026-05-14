const { Pool } = require('pg');
const pool = new Pool({
  user: 'clark',
  host: '199.244.49.83',
  database: 'swingsocialdb',
  password: 'Bmw740il#$',
  port: 5432,
});

async function run() {
  const query = `
    SELECT pg_get_functiondef(p.oid)
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE proname = 'admin_getalldata' AND n.nspname = 'public';
  `;
  try {
    const result = await pool.query(query);
    console.log("Function def:\n", result.rows[0].pg_get_functiondef);
  } catch (err) {
    console.error("Error:", err);
  } finally {
    pool.end();
  }
}
run();
