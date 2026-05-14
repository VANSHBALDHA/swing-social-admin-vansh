import Grid from '@mui/material/Grid'
import ReportedUsers from './ReportedUserList'

const ReportedUserList = () => {
  return (
    <Grid container spacing={6}>
      <Grid item xs={12} md={12}>
        <ReportedUsers />
      </Grid>
    </Grid>
  )
}

export default ReportedUserList
