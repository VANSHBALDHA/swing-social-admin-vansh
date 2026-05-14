const { Pool } = require('pg');
const pool = new Pool({
  user: 'clark',
  host: '199.244.49.83',
  database: 'swingsocialdb',
  password: 'Bmw740il#$',
  port: 5432,
});

async function run() {
  const res1 = await pool.query(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'TenantProducts';
  `);
  console.log("TenantProducts Columns:", res1.rows);

  const res2 = await pool.query(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'UserProfiles';
  `);
  console.log("UserProfiles Columns:", res2.rows);

  const res3 = await pool.query(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'admin_history';
  `);
  console.log("admin_history Columns:", res3.rows);

  pool.end();
}
run();
