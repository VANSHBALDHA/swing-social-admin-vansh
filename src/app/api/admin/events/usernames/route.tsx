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

async function searchProfiles(search: string) {
  try {
    let query = `SELECT * FROM public.admin_getalldata()`
    const values: any[] = []

    if (search) {
      query += ` WHERE "Email" ILIKE $1 OR "Username" ILIKE $1`
      values.push(`%${search.trim()}%`)
    }

    const profilesResult = await pool.query(query, values)

    return {
      totalCount: profilesResult.rowCount,
      profiles: profilesResult.rows
    }
  } catch (error) {
    console.error('Database search failed:', error)
    throw new Error('Internal Server Error')
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''

    const result = await searchProfiles(search)

    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
