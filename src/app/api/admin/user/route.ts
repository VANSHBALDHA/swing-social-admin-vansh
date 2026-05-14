/**
 * ! We haven't used this file in our template. We've used the server actions in the
 * ! `src/app/server/actions.ts` file to fetch the static data from the fake-db.
 * ! This file has been created to help you understand how you can create your own API routes.
 * ! Only consider making API routes if you're planing to share your project data with other applications.
 * ! else you can use the server actions or third-party APIs to fetch the data from your database.
 */

// Next Imports
import { responsiveFontSizes } from '@mui/material';
import { NextResponse } from 'next/server'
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
    const userId = searchParams.get('id');
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || 'Email';
    var page = parseInt(searchParams.get('page') || '1', 10);
    const size = (Number(searchParams.get('size') ?? 10));
    const checked = searchParams.get('checked');
    const promoChecked = searchParams.get('promoChecked');

    if (userId) {
      const query = `SELECT * FROM public.web_one_profile($1)`;
      const values = [userId];
      const result = await pool.query(query, values);

      if (result.rows.length === 0) {
        return NextResponse.json(
          { error: `No user found with ID ${userId}` },
          { status: 404 }
        );
      }

      return NextResponse.json({ user: result.rows[0] });
    }

    const originalPage = page + 1;
    if (originalPage < 1 || size < 1) {
      return NextResponse.json(
        { error: 'Invalid pagination parameters. Page and size must be greater than 0.' },
        { status: 400 }
      );
    }

    const offset = (originalPage - 1) * size;

    let query = `SELECT * FROM public.admin_getalldata()`;
    const conditions: string[] = [];
    const values: any[] = [];

    if (checked === "true") {
      conditions.push(`"Questionable" = 1`);
    }
    if (promoChecked === "true") {
      conditions.push(`"Promocode" IS NOT NULL`);
    }

    if (search) {
      if (type === 'Email') {
        conditions.push(`"Email" ILIKE $${values.length + 1}`);
        values.push(`%${search}%`);
      } else if (type === 'Username') {
        const trimmedSearch = search.trim();
        conditions.push(`"Username" ILIKE $${values.length + 1}`);
        values.push(`%${trimmedSearch}%`);
      }
    }

    if (conditions.length > 0) {
      query += ` WHERE ` + conditions.join(' AND ');
    }

    // Add pagination (OFFSET and LIMIT)
    query += ` OFFSET $${values.length + 1} LIMIT $${values.length + 2}`;
    values.push(offset, size);

    const profilesResult = await pool.query(query, values);

    // Build the count query using the same conditions
    let countQuery = `SELECT COUNT(*) AS total FROM public.admin_getalldata()`;
    if (conditions.length > 0) {
      countQuery += ` WHERE ` + conditions.join(' AND ');
    }

    const countResult = await pool.query(countQuery, values.slice(0, -2)); // Use same conditions but exclude OFFSET and LIMIT
    const totalCount = parseInt(countResult.rows[0]?.total, 10) || 0;

    // Calculate total pages
    const totalPages = Math.ceil(totalCount / size);

    return NextResponse.json({
      totalCount,
      currentPage: originalPage,
      totalPages,
      profiles: profilesResult.rows,
    });
  } catch (error) {
    console.error('Database query failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}



export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('id');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required for deletion.' },
        { status: 400 }
      );
    }

    const deleteQuery = `SELECT * FROM public.admin_delete_profile($1)`;
    const result = await pool.query(deleteQuery, [userId]);

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: `No user found with ID ${userId}` },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { message: `User with ID ${userId} deleted successfully.` },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to delete user:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

