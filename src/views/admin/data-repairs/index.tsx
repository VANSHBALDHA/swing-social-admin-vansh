import Grid from '@mui/material/Grid'
import AdvertiserTable from './AdvertiserTable'

const index = () => {
  return (
    <>
      <Grid container spacing={6}>
        <Grid item xs={12} md={12}>
          <AdvertiserTable />
        </Grid>
      </Grid>
    </>
  )
}

export default index
