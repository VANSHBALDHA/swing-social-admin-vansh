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
    // Basic security check for Vercel Cron Jobs
    const authHeader = req.headers.get('Authorization')
    if (process.env.NODE_ENV === 'production' && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)

    const testDate = searchParams.get('date') // Optional: YYYY-MM-DD
    const effectiveDate = testDate || 'CURRENT_DATE'
    
    console.log(`Processing scheduled downgrades (Effective Date: ${effectiveDate})...`)

    // 1. Find all users whose CancelledAt date is today or in the past, 
    // and who are not already Free Members.
    // We assume 'Free Member' is the account type for downgraded users.
    // We check the Title or AccountType from the Profiles table.
    
    const query = `
      SELECT up."Id", up."Username", tp."CancelledAt"
      FROM "UserProfiles" up
      JOIN "TenantUsers" tu ON tu."UserId" = up."UserId"
      JOIN "TenantProducts" tp ON tp."TenantId" = tu."TenantId"
      WHERE tp."CancelledAt" IS NOT NULL 
        AND tp."CancelledAt" <= ${testDate ? '$1' : 'CURRENT_DATE'}
        AND up."AccountType" != 'Free Member'
    `

    const result = await pool.query(query, testDate ? [testDate] : [])
    const usersToDowngrade = result.rows

    if (usersToDowngrade.length === 0) {
      return NextResponse.json({ message: 'No scheduled downgrades to process.' }, { status: 200 })
    }

    console.log(`Found ${usersToDowngrade.length} users to downgrade.`)

    const results = []

    for (const user of usersToDowngrade) {
      try {
        console.log(`Downgrading user ${user.Username} (ID: ${user.Id})...`)
        
        // Call the immediate downgrade stored procedure
        const downgradeQuery = `SELECT * FROM admin_downgrade_to_free($1)`
        await pool.query(downgradeQuery, [user.Id])
        
        results.push({ id: user.Id, username: user.Username, status: 'success' })
      } catch (err: any) {
        console.error(`Failed to downgrade user ${user.Id}:`, err.message)
        results.push({ id: user.Id, username: user.Username, status: 'error', error: err.message })
      }
    }

    return NextResponse.json({
      message: `Processed ${usersToDowngrade.length} scheduled downgrades.`,
      processed: results
    }, { status: 200 })

  } catch (error: any) {
    console.error('Failed to process scheduled downgrades:', error)
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 })
  }
}
