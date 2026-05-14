/**
 * ! We haven't used this file in our template. We've used the server actions in the
 * ! `src/app/server/actions.ts` file to fetch the static data from the fake-db.
 * ! This file has been created to help you understand how you can create your own API routes.
 * ! Only consider making API routes if you're planing to share your project data with other applications.
 * ! else you can use the server actions or third-party APIs to fetch the data from your database.
 */

// Next Imports
import { responsiveFontSizes } from '@mui/material'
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

// Upgrade User Function
export async function POST(req: Request) {
  try {
    // Extract profileId from the request body
    const { profileId, price } = await req.json()

    if (!profileId) {
      return NextResponse.json({ error: 'Profile ID is required to upgrade the user.' }, { status: 400 })
    }

    console.log(`Upgrading user with Profile ID: ${profileId}`)

    // Call the database function to upgrade the user
    const upgradeQuery = `SELECT * FROM admin_upgrade_to_paid2($1, $2)`
    await pool.query(upgradeQuery, [profileId, price])

    // Clear any scheduled downgrade date (CancelledAt)
    const clearDowngradeQuery = `
      UPDATE "TenantProducts" 
      SET "CancelledAt" = NULL 
      WHERE "TenantId" = (
        SELECT tu."TenantId" 
        FROM "TenantUsers" tu 
        JOIN "UserProfiles" up ON up."UserId" = tu."UserId" 
        WHERE up."Id" = $1
        LIMIT 1
      )
    `
    await pool.query(clearDowngradeQuery, [profileId])

    console.log(`User with Profile ID ${profileId} upgraded successfully and scheduled downgrades cleared.`)

    return NextResponse.json({ message: `User with Profile ID ${profileId} upgraded successfully.` }, { status: 200 })
  } catch (error) {
    console.error('Failed to upgrade user:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
