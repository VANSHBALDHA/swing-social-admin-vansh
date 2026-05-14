import FormData from 'form-data' // form-data v4.0.1
import Mailgun from 'mailgun.js'

import { NextResponse } from 'next/server'
import { Pool } from 'pg'

const pool = new Pool({
  user: 'clark',
  host: '199.244.49.83',
  database: 'swingsocialdb',
  password: 'Bmw740il#$',
  port: 5432
})

export async function POST(req: any) {
  try {
    const result = await pool.query('SELECT * FROM "Configuration" WHERE "ConfigName" = $1', ['EmailApi'])

    const mailgunKey = result.rows[0].ConfigValue
    if (!mailgunKey) {
      throw new Error('MAILGUN_KEY environment variable is not defined')
    }

    const { subject, htmlBody, email } = await req.json()
    const mailgun = new Mailgun(FormData)
    const mg = mailgun.client({
      username: 'api',
      key: mailgunKey
    })

    const membershipUrl = `https://swing-social-user.vercel.app/membership-check?email=${encodeURIComponent(email)}`

    const personalizedHtml = (htmlBody || '')
      .replace(/{{\s*membership_link\s*}}/gi, membershipUrl)
      .replace(/{{\s*name\s*}}/gi, email ?? '')

    const emailData: any = {
      from: 'info@swingsocial.co',
      to: email,
      subject: subject,
      text: '',
      html: personalizedHtml
    }

    const data = await mg.messages.create('swingsocial.co', emailData)
    return NextResponse.json({
      message: 'Email is sent successfully'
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
