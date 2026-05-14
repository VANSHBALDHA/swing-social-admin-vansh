// MUI Imports
import { useRef } from 'react'

import Grid from '@mui/material/Grid'

import { Divider } from '@mui/material'

import TableFilters from './TableFilter'
// import type { RefreshHandle } from './MarketPlaceTable'
import ResponsivePage from './MarketPlaceTable'

const MarketPlaceList = () => {
  // const refreshRef = useRef<RefreshHandle>(null)

  // const refresh = () => {
  //   refreshRef.current?.refresh()
  // }

  return (
    <Grid container spacing={6}>
      {/* <Grid item xs={12} md={12}>
        <TableFilters refresh={refresh} />
      </Grid> */}
      <Grid item xs={12} md={12}>
        <h1>MarketPlace Product Manager</h1>
      </Grid>
      <Divider />
      <Grid item xs={12} md={12}>
        <ResponsivePage />
      </Grid>
    </Grid>
  )
}

export default MarketPlaceList
