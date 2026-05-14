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
    const { ProfileId, Avatar, ProfileBanner } = await req.json()

    if (!ProfileId) {
      return NextResponse.json({
        message: 'ProfileId is required.',
        status: 400
      })
    }

    let updatedAvatar = null
    let updatedBanner = null

    if (Avatar) {
      const avatarQuery = 'SELECT public.update_user_avatar($1, $2)'
      const { rows } = await pool.query(avatarQuery, [ProfileId, Avatar])
      updatedAvatar = rows?.[0]?.update_user_avatar
    }

    if (ProfileBanner) {
      const bannerQuery = 'SELECT public.update_user_banner($1, $2)'
      const { rows } = await pool.query(bannerQuery, [ProfileId, ProfileBanner])
      updatedBanner = rows?.[0]?.update_user_banner
    }

    return NextResponse.json({
      message: 'Profile updated successfully.',
      avatar: updatedAvatar,
      banner: updatedBanner,
      status: 200
    })
  } catch (error: any) {
    console.error('Error updating profile:', error.message)

    return NextResponse.json({
      message: 'Profile update failed.',
      status: 500
    })
  }
}
