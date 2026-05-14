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


export async function POST(req: Request) {
    try {
      const { ticketId, price, quantity } = await req.json();

      // Validate the required fields
      if (!ticketId || !price || quantity === undefined || quantity === null) {
        return NextResponse.json(
          { error: 'Missing required fields: ticketid, price, quantity' },
          { status: 400 }
        );
      }

      const insertQuery = `SELECT * FROM public.event_ticket_update($1,$2,$3)`;
      const insertValues = [ticketId, price, quantity];

      const result = await pool.query(insertQuery, insertValues);

      // Check for successful insert
      if (result.rows.length === 0) {
        return NextResponse.json(
          { error: 'Failed to create ticket' },
          { status: 500 }
        );
      }

      const newTicket = result.rows[0];
      console.log('Ticket created:', newTicket);

      return NextResponse.json(
        { message: 'Ticket created successfully', ticket: newTicket },
        { status: 201 }
      );
    } catch (error) {
      console.error('Database query failed:', error);
      return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
  }
