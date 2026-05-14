const { Pool } = require('pg');
const pool = new Pool({
  user: 'clark',
  host: '199.244.49.83',
  database: 'swingsocialdb',
  password: 'Bmw740il#$',
  port: 5432,
});

async function run() {
  const query = `SELECT * FROM public.admin_getalldata() LIMIT 1`;
  try {
    const result = await pool.query(query);
    console.log("Columns returned by admin_getalldata():", Object.keys(result.rows[0]));
  } catch (err) {
    console.error("Error:", err);
  } finally {
    pool.end();
  }
}
run();
