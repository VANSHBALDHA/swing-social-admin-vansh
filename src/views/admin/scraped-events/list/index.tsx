// MUI Imports
import { useRef } from 'react'
import Grid from '@mui/material/Grid'
import { Divider } from '@mui/material'

import type { RefreshHandle } from './ScrapedEventsTable';
import ScrapedEventsTable from './ScrapedEventsTable'

const ScrapedEventsList = () => {
  const refreshRef = useRef<RefreshHandle>(null)

  return (
    <Grid container spacing={6}>
      <Grid item xs={12} md={12}>
        <ScrapedEventsTable ref={refreshRef} />
      </Grid>
    </Grid>
  )
}

export default ScrapedEventsList
