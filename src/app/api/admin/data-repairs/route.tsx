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
    const { searchParams } = new URL(req.url)
    var page = parseInt(searchParams.get('page') || '1', 10)
    const size = Number(searchParams.get('size') ?? 10)

    const originalPage = page + 1

    const offset = (originalPage - 1) * size

    let query = `SELECT * FROM public.admin_get_bad_accountypes()`
    const conditions: string[] = []
    const values: any[] = []

    query += ` OFFSET $${values.length + 1} LIMIT $${values.length + 2}`
    values.push(offset, size)

    const profilesResult = await pool.query(query, values)

    let countQuery = `SELECT COUNT(*) AS total FROM public.admin_get_bad_accountypes()`
    if (conditions.length > 0) {
      countQuery += ` WHERE ` + conditions.join(' AND ')
    }

    const countResult = await pool.query(countQuery, values.slice(0, -2)) // Use same conditions but exclude OFFSET and LIMIT
    const totalCount = parseInt(countResult.rows[0]?.total, 10) || 0

    // Calculate total pages
    const totalPages = Math.ceil(totalCount / size)

    // const query = `SELECT * FROM admin_get_bad_accountypes()`

    // const result = await pool.query(query)

    // if (!result.rows?.length) {
    //   throw new Error('No bad account types found')
    // }

    // return NextResponse.json({
    //   message: 'Fetched bad account types successfully',
    //   badAccountTypes: result.rows
    // })

    return NextResponse.json({
      message: 'Fetched bad account types successfully',
      totalCount,
      currentPage: originalPage,
      totalPages,
      profiles: profilesResult.rows
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}
