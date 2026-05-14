import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

export const dynamic = 'force-dynamic'

const pool = new Pool({
  user: 'clark',
  host: '199.244.49.83',
  database: 'swingsocialdb',
  password: 'Bmw740il#$',
  port: 5432
})

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const month = searchParams.get('month')
    const year = searchParams.get('year')
    const reportType = searchParams.get('reportType') || 'affiliate'

    const currentMonth = month || (new Date().getMonth() + 1).toString()
    const currentYear = year || new Date().getFullYear().toString()

    let getQuery = ''

    switch (reportType) {
      case 'os':
        getQuery = `SELECT * FROM admin_hits_by_month_os(${currentMonth}, ${currentYear})`
        break
      case 'region':
        getQuery = `SELECT * FROM admin_hits_by_month_region(${currentMonth}, ${currentYear})`
        break
      case 'affiliate':
      default:
        getQuery = `SELECT * FROM admin_hits_by_month(${currentMonth}, ${currentYear})`
        break
    }

    const result = await pool.query(getQuery)

    if (result.rows[0] == null) {
      throw new Error(`We faced some error while getting the data`)
    }

    return NextResponse.json({
      message: 'Get the result successfully!',
      data: result.rows,
      month: currentMonth,
      year: currentYear,
      reportType: reportType
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}
