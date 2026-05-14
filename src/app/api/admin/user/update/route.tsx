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

function extractName(userName: string): { first_name: string; last_name: string } {
  const nameParts = userName.split(' ')
  if (nameParts.length === 2) {
    return {
      first_name: nameParts[0],
      last_name: nameParts[1]
    }
  } else {
    return {
      first_name: userName,
      last_name: ''
    }
  }
}
export async function POST(req: Request) {
  try {
    const { Id, Email, Phone, Username, Location, Age, userName, Password, AccountType, DateOfBirth, PartnerName } =
      await req.json()

    const ageInt = parseInt(Age, 10)
    const today = new Date()
    const currentYear = today.getFullYear()
    const currentMonth = today.getMonth()
    const currentDate = today.getDate()

    const birthYear = currentYear - ageInt
    const birthDay = DateOfBirth ? new Date(DateOfBirth) : new Date(birthYear, currentMonth, currentDate)

    const { first_name, last_name } = extractName(userName)

    const userProfileRes = await pool.query(`SELECT "UserId" FROM "UserProfiles" WHERE "Id" = $1`, [Id])

    if (userProfileRes.rowCount === 0) {
      return NextResponse.json({ error: 'UserProfile not found for given Id' }, { status: 404 })
    }

    const userId = userProfileRes.rows[0].UserId

    let userQuery = `UPDATE "Users" SET "Email" = $1, "FirstName" = $2, "LastName" = $3, "Password" = $4`
    let userValues: any[] = [Email, first_name, last_name, Password]

    if (Phone !== undefined && Phone !== null && Phone !== '') {
      userQuery += `, "Phone" = $5 WHERE "Id" = $6`
      userValues.push(Phone, userId)
    } else {
      userQuery += ` WHERE "Id" = $5`
      userValues.push(userId)
    }

    const userResult = await pool.query(userQuery, userValues)
    if (userResult.rowCount !== 1) {
      return NextResponse.json({ error: 'User update failed or not found (Users)' }, { status: 404 })
    }

    const profileResult = await pool.query(
      `UPDATE "UserProfiles"
       SET "Username" = $1, "Location" = $2, "Age" = $3, "AccountType" = $4, "DateOfBirth" = $5, "PartnerName" = $6 
       WHERE "Id" = $7`,
      [Username, Location, Age == 0 ? null : Age, AccountType, birthDay, PartnerName, Id]
    )

    if (profileResult.rowCount !== 1) {
      return NextResponse.json({ error: 'UserProfile update failed or not found (UserProfiles)' }, { status: 404 })
    }

    return NextResponse.json(
      {
        message: 'User and Profile updated successfully',
        userId
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error('Failed to update user:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
