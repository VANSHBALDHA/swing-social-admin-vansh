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

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { ticketPackageId, profileId } = body

    if (!ticketPackageId || !profileId) {
      return NextResponse.json({ error: 'ticketPackageId and Profile ID are required to add RSVP.' }, { status: 400 })
    }

    // Call the SQL function to insert RSVP
    const insertQuery = `SELECT * FROM event_insert_attendee($1, $2)`
    const result = await pool.query(insertQuery, [profileId, ticketPackageId])

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: `Failed to add RSVP for Event ID ${ticketPackageId} and Profile ID ${profileId}` },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { message: `RSVP successfully added for Event ID ${ticketPackageId} and Profile ID ${profileId}.` },
      { status: 201 }
    )
  } catch (error) {
    console.error('Failed to add RSVP:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}

// Delete attendee user
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const profileId = searchParams.get('profileId')
    const ticketPackageId = searchParams.get('ticketPackageId')

    if (!profileId || !ticketPackageId) {
      return NextResponse.json({ error: 'profileId and ticketPackageId are required for deletion.' }, { status: 400 })
    }
    const deleteQuery = `SELECT * FROM public.event_delete_attendee($1, $2)` // Modify if needed
    const result = await pool.query(deleteQuery, [profileId, ticketPackageId])

    if (result.rowCount === 0) {
      return NextResponse.json(
        { error: `No RSVP found for Event ID ${profileId} and Profile ID ${ticketPackageId}` },
        { status: 404 }
      )
    }
    return NextResponse.json(
      { message: `RSVP removed for Event ID ${profileId} and Profile ID ${ticketPackageId}` },
      { status: 200 }
    )
  } catch (error) {
    console.error('Failed to remove RSVP:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
