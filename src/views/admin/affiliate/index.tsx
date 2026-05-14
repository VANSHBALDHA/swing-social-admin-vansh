// MUI Imports
import { useRef } from 'react'

import Grid from '@mui/material/Grid'

import { Divider } from '@mui/material'

// import type { RefreshHandle } from './MarketPlaceTable'
import ResponsivePage from './Affiliate'

const AffiliateList = () => {
  // const refreshRef = useRef<RefreshHandle>(null)

  // const refresh = () => {
  //   refreshRef.current?.refresh()
  // }

  return (
    <Grid container spacing={6}>
      <Divider />
      <Grid item xs={12} md={12}>
        <ResponsivePage />
      </Grid>
    </Grid>
  )
}

export default AffiliateList
