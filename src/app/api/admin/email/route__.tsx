/**
 * Bulk Email Sender with Mailgun API
 */

// Next Imports
import { NextResponse } from 'next/server'
import FormData from 'form-data' // form-data v4.0.1
import Mailgun from 'mailgun.js'
import { Pool } from 'pg'

export const dynamic = 'force-dynamic'

const pool = new Pool({
  user: 'clark',
  host: '199.244.49.83',
  database: 'swingsocialdb',
  password: 'Bmw740il#$',
  port: 5432
})

// Utility function to chunk an array into smaller arrays
function chunkArray(array: any[], size: number): any[][] {
  const chunks = []
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size))
  }
  return chunks
}

// Utility function to validate email addresses
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Main POST function for sending bulk emails
export async function POST(req: any) {
  const result = await pool.query('SELECT * FROM "Configuration" WHERE "ConfigName" = $1', ['EmailApi'])

  const mailgunKey = result.rows[0].ConfigValue
  if (!mailgunKey) {
    throw new Error('MAILGUN_KEY environment variable is not defined')
  }
  try {
    const { targetSegment, htmlBody, subject } = await req.json()

    const mailgun = new Mailgun(FormData)
    const mg = mailgun.client({
      username: 'api',
      key: mailgunKey
    })

    // Retrieve email list based on the target segment
    const recipients = await getEmailList(targetSegment) // Fetch emails from DB


    if (recipients.length === 0) {
      return NextResponse.json({ message: 'No recipients found for the selected segment.' }, { status: 400 })
    }

    // Validate and filter the email list
    const validRecipients = recipients.filter((recipient: any) => isValidEmail(recipient.email))

    if (validRecipients.length === 0) {
      return NextResponse.json({ message: 'No valid email addresses found.' }, { status: 400 })
    }

    // Split the recipients into chunks of 40
    const recipientChunks = chunkArray(validRecipients, 300)

    // Process each chunk
    for (const chunk of recipientChunks) {
      const emailBatch = chunk.map((recipient: any) => ({
        from: 'info@swingsocial.co',
        to: recipient.email,
        subject: subject,
        text: '',
        html: htmlBody
      }))

      try {
        await Promise.all(emailBatch.map(async (email: any) => await mg.messages.create('swingsocial.co', email)))
        // Introduce a delay between each batch to avoid hitting Mailgun's rate limits
        await new Promise(resolve => setTimeout(resolve, 1000)) // 1-second delay
      } catch (error) {
        console.error('Error sending email batch:', error)
      }
    }

    return NextResponse.json({ message: 'Emails sent successfully!' })
  } catch (error: any) {
    console.error('Error sending bulk emails:', error)
    return NextResponse.json(
      {
        message: 'Error sending bulk emails',
        error: error.message
      },
      { status: 500 }
    )
  }
}

// Function to retrieve email list from the database
async function getEmailList(targetSegment: string): Promise<{ email: string; name: string }[]> {
  try {
    // Fetch all users from the database
    const query = `SELECT * FROM admin_getalldata_valid_emails()`
    const { rows: users } = await pool.query(query)

    // Filter users based on the target segment
    let filteredUsers: { email: string; name: string }[] = []

    switch (targetSegment) {
      case 'All':
        filteredUsers = users.map((user: any) => ({
          email: user.Email,
          name: user.Username
        }))
        break
      case 'Paid Members':
        filteredUsers = users
          .filter((user: any) => parseFloat(user.Price) > 0)
          .map((user: any) => ({
            email: user.Email,
            name: user.Username
          }))
        break
      case 'Free Members':
        filteredUsers = users
          .filter((user: any) => parseFloat(user.Price) === 0)
          .map((user: any) => ({
            email: user.Email,
            name: user.Username
          }))
        break
      case 'Test Members':
        const result = await pool.query('select * from emailtest')
        filteredUsers = []
        for (let i = 0; i < 10; i++) {
          filteredUsers.push(...result.rows) // Spread syntax to push all elements of result.rows into filteredUsers
        }
        break
        // Add filtering logic if Legacy Members have specific criteria
        break
      case 'New Platform Members':
        // Add filtering logic if New Platform Members have specific criteria
        filteredUsers = users
          .filter((user: any) => user.Username === 'Webnew')
          .map((user: any) => ({
            email: user.Email,
            name: user.Username
          }))
        break
      default:
        throw new Error(`Invalid target segment: ${targetSegment}`)
    }

    return filteredUsers
  } catch (error) {
    console.error('Error fetching email list:', error)
    throw new Error('Unable to retrieve email list')
  }
}
