import { NextResponse } from 'next/server';
import { Pool } from 'pg';

export const dynamic = 'force-dynamic';

const pool = new Pool({
    user: 'clark',
    host: '199.244.49.83',
    database: 'swingsocialdb',
    password: 'Bmw740il#$',
    port: 5432,
});

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const promoCode = searchParams.get('id');

        if (!promoCode) {
            return NextResponse.json(
                { error: 'Promo code is required' },
                { status: 400 }
            );
        }

        // Calculate offset for pagination

        // Get total count first
        const countResult = await pool.query(
            'SELECT COUNT(*) FROM admin_promocode_users($1)',
            [promoCode]
        );
        const totalCount = parseInt(countResult.rows[0].count);

        // Get paginated members
        const result = await pool.query(
            'SELECT * FROM admin_promocode_users($1)',
            [promoCode]
        );

        return NextResponse.json({
            members: result.rows,
            totalCount: totalCount
        });

    } catch (error: any) {
        console.error('Error fetching promo code members:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch promo code members' },
            { status: 500 }
        );
    }
}