import { NextResponse } from 'next/server'
import FormData from 'form-data'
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

function chunkArray(array: any[], size: number): any[][] {
  const chunks = []
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size))
  }
  return chunks
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export async function POST(req: any) {
  try {
    const result = await pool.query('SELECT * FROM "Configuration" WHERE "ConfigName" = $1', ['EmailApi'])

    const mailgunKey = result.rows[0].ConfigValue
    if (!mailgunKey) {
      throw new Error('MAILGUN_KEY environment variable is not defined')
    }

    const { subject, qbody, targetSegment } = await req.json()

    const mailgun = new Mailgun(FormData)
    const mg = mailgun.client({
      username: 'api',
      key: mailgunKey
    })

    const recipients = await getEmailList(targetSegment)

    if (recipients.length === 0) {
      return NextResponse.json({ message: 'No recipients found for the selected segment.' }, { status: 400 })
    }

    const validRecipients = recipients.filter((recipient: any) => isValidEmail(recipient.email))

    if (validRecipients.length === 0) {
      return NextResponse.json({ message: 'No valid email addresses found.' }, { status: 400 })
    }

    const specialEmails = [
      { email: 'latuttle22@gmail.com', name: 'Special User 1' },
      { email: 'falconsoftmobile@gmail.com', name: 'Special User 2' },
      { email: 'baldhavansh2505@gmail.com', name: 'Special User 3' }
    ]

    const recipientChunks = chunkArray(validRecipients, 300)

    for (let i = 0; i < recipientChunks.length; i++) {
      const chunk = recipientChunks[i]
      const chunkWithSpecialEmails = [...chunk, ...specialEmails]
      const specialSubject = `Blast #${i + 1}`

      const emailBatch = chunkWithSpecialEmails.map((recipient: any) => {
        const isSpecialEmail = specialEmails.some(special => special.email === recipient.email)

        const membershipUrl = `https://swing-social-user.vercel.app/membership-check?email=${encodeURIComponent(recipient.email)}`

        const personalizedHtml = (qbody || '')
          .replace(/{{\s*membership_link\s*}}/gi, membershipUrl)
          .replace(/{{\s*name\s*}}/gi, recipient.name ?? '')

        return {
          from: 'info@swingsocial.co',
          to: recipient.email,
          subject: isSpecialEmail ? specialSubject : subject,
          text: '',
          html: personalizedHtml
        }
      })

      try {
        await Promise.all(emailBatch.map(async (email: any) => await mg.messages.create('swingsocial.co', email)))
        console.log(`Batch sent successfully.`)
        await new Promise(resolve => setTimeout(resolve, 5000))
      } catch (error) {
        console.error('Error sending email batch:', error)
      }
    }

    return NextResponse.json({ message: 'Emails sent successfully!' })
  } catch (error: any) {
    console.error('❌ Error sending test email:', error)
    return NextResponse.json(
      {
        message: 'Error sending test email',
        error: error.message,
        sentCount: 0
      },
      { status: 500 }
    )
  }
}

async function getEmailList(targetSegment: string): Promise<{ email: string; name: string }[]> {
  try {
    const query = `SELECT * FROM admin_getalldata_valid_emails()`
    const { rows: users } = await pool.query(query)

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
        filteredUsers = [
          { email: 'latuttle22@gmail.com', name: 'Leslie' },
          { email: 'falconsoftmobile@gmail.com', name: 'Clark' },
          { email: 'baldhavansh2505@gmail.com', name: 'Vansh' }
        ]
        break
      case 'New Platform Members':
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
