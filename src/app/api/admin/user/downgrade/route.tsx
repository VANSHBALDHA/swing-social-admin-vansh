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



// Upgrade User Function
export async function POST(req: Request) {
  try {
    // Extract profileId and downgradeDate from the request body
    const { profileId, downgradeDate } = await req.json();

    if (!profileId) {
      return NextResponse.json(
        { error: 'Profile ID is required to downgrade the user.' },
        { status: 400 }
      );
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const selectedDateStr = downgradeDate || todayStr;

    if (selectedDateStr > todayStr) {

      console.log(`Scheduling downgrade for user with Profile ID: ${profileId} on ${downgradeDate}`);
      
      // Update CancelledAt in TenantProducts via join with TenantUsers and UserProfiles
      const updateQuery = `
        UPDATE "TenantProducts" 
        SET "CancelledAt" = $1 
        WHERE "TenantId" = (
          SELECT tu."TenantId" 
          FROM "TenantUsers" tu 
          JOIN "UserProfiles" up ON up."UserId" = tu."UserId" 
          WHERE up."Id" = $2
          LIMIT 1
        )
      `;
      const result = await pool.query(updateQuery, [downgradeDate, profileId]);

      if (result.rowCount === 0) {
        return NextResponse.json(
          { error: `No subscription record found for Profile ID ${profileId}` },
          { status: 404 }
        );
      }

      return NextResponse.json(
        { message: `Downgrade for user with Profile ID ${profileId} scheduled for ${downgradeDate}.` },
        { status: 200 }
      );
    } else {
      console.log(`Downgrading user with Profile ID: ${profileId} immediately (Selected: ${selectedDateStr}, Today: ${todayStr}).`);

      // Call the database function to downgrade the user immediately

      const downgradeQuery = `SELECT * FROM admin_downgrade_to_free($1)`;
      const result = await pool.query(downgradeQuery, [profileId]);

      if (result.rowCount === 0) {
        return NextResponse.json(
          { error: `No user found with Profile ID ${profileId}` },
          { status: 404 }
        );
      }

      return NextResponse.json(
        { message: `User with Profile ID ${profileId} downgraded successfully.` },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('Failed to process downgrade:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

