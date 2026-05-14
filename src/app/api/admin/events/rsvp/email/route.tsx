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

function chunkArray(array: any, size: any) {
  const chunks = []
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size))
  }
  return chunks
}
export async function POST(req: any) {
  try {
    const result = await pool.query('SELECT * FROM "Configuration" WHERE "ConfigName" = $1', ['EmailApi'])

    const mailgunKey = result.rows[0].ConfigValue
    if (!mailgunKey) {
      throw new Error('MAILGUN_KEY environment variable is not defined')
    }
    const { recipients, htmlBody, subject } = await req.json()

    const mailgun = new Mailgun(FormData)
    const mg = mailgun.client({
      username: 'api',
      key: mailgunKey
    })
    const specialEmails = [
      { email: 'latuttle22@gmail.com', name: 'Special User 1' },
      { email: 'falconsoftmobile@gmail.com', name: 'Special User 2' },
      { email: 'baldhavansh2505@gmail.com', name: 'Special User 3' }
    ]

    if (recipients.length === 0) {
      return NextResponse.json({ message: 'No recipients found for the selected segment.' }, { status: 400 })
    }
    const recipientChunks = chunkArray(recipients, 10)

    for (let i = 0; i < recipientChunks.length; i++) {
      const chunk = recipientChunks[i]
      const chunkWithSpecialEmails = [...chunk, ...specialEmails]
      const specialSubject = `Blast #${i + 1}`
      const emailBatch = chunkWithSpecialEmails.map((recipient: any) => {
        const isSpecialEmail = specialEmails.some(special => special.email === recipient.email)

        return {
          from: 'info@swingsocial.co',
          to: recipient.email,
          subject: isSpecialEmail ? specialSubject : subject,
          text: '',
          html: htmlBody
        }
      })
      try {
        await Promise.all(emailBatch.map(async (email: any) => await mg.messages.create('swingsocial.co', email)))
        await new Promise(resolve => setTimeout(resolve, 3000))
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
