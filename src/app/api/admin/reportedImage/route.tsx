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

export async function GET(req: Request) {
  try {
    const getQuery = `SELECT * FROM admin_get_image_report()`
    const result = await pool.query(getQuery)

    return NextResponse.json({ message: 'Get the result successfully!', affiliate: result.rows })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('id')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required for deletion.' }, { status: 400 })
    }

    const deleteQuery = `SELECT * FROM public.admin_delete_user_report($1)`
    const result = await pool.query(deleteQuery, [userId])

    if (result.rowCount === 0) {
      return NextResponse.json({ error: `No user found with ID ${userId}` }, { status: 404 })
    }
    return NextResponse.json({ message: `User with ID ${userId} deleted successfully.` }, { status: 200 })
  } catch (error) {
    console.error('Failed to delete user:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
