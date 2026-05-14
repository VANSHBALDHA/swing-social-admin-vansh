import { NextResponse } from 'next/server'
import { Pool } from 'pg'

export const dynamic = 'force-dynamic'

const pool = new Pool({
  user: 'clark',
  host: '199.244.49.83',
  database: 'swingsocialdb',
  password: 'Bmw740il#$',
  port: 5432
})

export async function DELETE(req: Request) {
  try {
    // Extract ticketId from query params
    const url = new URL(req.url)
    const ticketId = url.searchParams.get('ticketId')

    if (!ticketId) {
      return NextResponse.json({ error: 'Missing required field: ticketId' }, { status: 400 })
    }

    const query = `SELECT * FROM public.event_ticket_delete($1)`
    const values = [ticketId]

    const result = await pool.query(query, values)

    if (!result || !result.rows || result.rows.length === 0) {
      return NextResponse.json({ error: 'Unexpected database response' }, { status: 500 })
    }

    const rowsResult = result.rows[0]
    const deletedFlag = rowsResult.Results ?? rowsResult.results ?? Object.values(rowsResult)[0]

    if (Number(deletedFlag) === 1) {
      return NextResponse.json({ message: 'Ticket deleted successfully' }, { status: 200 })
    } else {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
    }
  } catch (err) {
    console.error('Delete ticket failed:', err)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
