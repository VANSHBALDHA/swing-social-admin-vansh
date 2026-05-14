'use client'
import { useState, useEffect } from 'react'

import { supabase } from '@/utils/supabase'
import ReportedUserList from '@/views/admin/reportedUserList'

const Recharts = () => {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { session }
      } = await supabase.auth.getSession()

      setUser(session?.user.user_metadata?.userName || null)
    }

    getUser()
  }, [])

  return <ReportedUserList />
}

export default Recharts
