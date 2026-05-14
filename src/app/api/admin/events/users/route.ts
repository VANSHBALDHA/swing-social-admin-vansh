import { NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
    user: 'clark',
    host: '199.244.49.83',
    database: 'swingsocialdb',
    password: 'Bmw740il#$',
    port: 5432,
});

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
    try {
        const result = await pool.query(`SELECT * FROM public.admin_getalldata()`);
        return NextResponse.json({ profiles: result.rows });
    } catch (error) {
        console.error('Error fetching all profiles:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
