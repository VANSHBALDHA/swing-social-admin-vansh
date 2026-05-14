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

export async function POST(req: Request) {
  try {
    const result = await pool.query('SELECT * FROM "Configuration" WHERE "ConfigName" = $1', ['EmailApi'])

    const mailgunKey = result.rows[0].ConfigValue
    if (!mailgunKey) {
      throw new Error('MAILGUN_KEY environment variable is not defined')
    }

    const { selectedEmail, subject, htmlBody } = await req.json()

    if (!selectedEmail || !subject || !htmlBody) {
      return NextResponse.json({ message: 'Missing required fields.' }, { status: 400 })
    }

    const mailgun = new Mailgun(FormData)
    const mg = mailgun.client({
      username: 'api',
      key: mailgunKey
    })

    const data = {
      from: 'info@swingsocial.co',
      to: selectedEmail,
      subject,
      html: htmlBody
    }

    const response = await mg.messages.create('swingsocial.co', data)

    return NextResponse.json({
      message: 'Email sent successfully!',
    })
  } catch (error: any) {
    console.error('Error sending email:', error)
    return NextResponse.json(
      {
        message: 'Error sending email',
        error: error.message
      },
      { status: 500 }
    )
  }
}
