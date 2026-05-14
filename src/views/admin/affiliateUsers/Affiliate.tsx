import { useEffect, useState } from 'react'
import { Button, Box, CircularProgress, Backdrop, Grid, Typography, Divider } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'

interface AffiliateData {
  id: number
  aff: string
  refer: string
  os: string
  page: string
  url: string
  profile_id: string
  username: string
  ip: string
  city: string
  region: string
  country_name: string
  created_at: string
}

export default function ResponsivePage() {
  const [affiliates, setAffiliates] = useState<AffiliateData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAffiliates()
  }, [])

  const fetchAffiliates = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/affiliatetracffic', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      const eventsData = await response.json()

      setAffiliates(eventsData.affiliate)
    } catch (error) {
      console.error('Error fetching affiliates:', error)
    } finally {
      setLoading(false)
    }
  }

  const affiliateColumns = [
    {
      field: 'created_at',
      headerName: 'Date',
      flex: 1,
      renderCell: (params: any) => {
        const date = params.row?.created_at
        return (
          <span>
            {date
              ? new Date(date).toLocaleString('en-GB', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit'
                })
              : '-'}
          </span>
        )
      }
    },
    { field: 'os', headerName: 'OS', flex: 1 },
    { field: 'username', headerName: 'Username', flex: 1 },
    { field: 'page', headerName: 'Page', flex: 1 },
    { field: 'url', headerName: 'URL', flex: 1 },
    { field: 'ip', headerName: 'IP', flex: 1 },
    { field: 'city', headerName: 'City', flex: 1 },
    { field: 'region', headerName: 'Region', flex: 1 },
    { field: 'country_name', headerName: 'Country', flex: 1 }
  ]

  return (
    <Box p={2}>
      <Grid container alignItems='center' justifyContent='space-between' mb={2}>
        <Grid item>
          <Typography variant='h4' component='h1'>
            Affiliate List
          </Typography>
        </Grid>

        <Grid item>
          <Button variant='contained' color='primary' onClick={fetchAffiliates}>
            Refresh Data
          </Button>
        </Grid>
      </Grid>

      <Box>
        <DataGrid
          rows={affiliates}
          columns={affiliateColumns}
          loading={loading}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 100
              }
            }
          }}
          pageSizeOptions={[50, 70, 100]}
          getRowId={(row: any) => row.id}
          checkboxSelection={false}
          disableRowSelectionOnClick
          rowHeight={60}
        />
      </Box>
    </Box>
  )
}
