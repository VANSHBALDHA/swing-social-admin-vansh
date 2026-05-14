'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/utils/supabase'
import ScrapedEventsList from '@/views/admin/scraped-events/list'

const ScrapedEventsPage = () => {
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

  return <ScrapedEventsList />
}

export default ScrapedEventsPage
