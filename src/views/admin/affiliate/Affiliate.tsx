import { useEffect, useState } from 'react'
import {
  useMediaQuery,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Backdrop,
  CircularProgress,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  ButtonGroup,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  SelectChangeEvent
} from '@mui/material'

interface ReportData {
  yr?: number
  Month?: string
  hits?: string
  total_hits?: string
  aff?: string
  Hits?: string
  free?: number
  paid?: number
  totalsubs?: string

  // OS report specific
  operating_system?: string
  os_count?: string
  os?: string

  // Region report specific
  region?: string
  country?: string
  region_count?: string
}

type ReportType = 'affiliate' | 'os' | 'region'

export default function ResponsivePage() {
  const isMobile = useMediaQuery('(max-width: 480px)')
  const [reportData, setReportData] = useState<ReportData[]>([])
  const [loading, setLoading] = useState(true)
  const [reportType, setReportType] = useState<ReportType>('affiliate')
  const [selectedMonth, setSelectedMonth] = useState<string>((new Date().getMonth() + 1).toString())
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString())
  const [summaryData, setSummaryData] = useState<{
    totalHits: number
    totalFreeSignups: number
    totalPaidSignups: number
    totalSignups: number
  }>({
    totalHits: 0,
    totalFreeSignups: 0,
    totalPaidSignups: 0,
    totalSignups: 0
  })

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ]

  const years = Array.from({ length: 6 }, (_, i) => (new Date().getFullYear() - 5 + i).toString())

  useEffect(() => {
    fetchReportData()
  }, [reportType, selectedMonth, selectedYear])

  const fetchReportData = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams({
        month: selectedMonth,
        year: selectedYear,
        reportType: reportType
      })

      const response = await fetch(`/api/admin/affiliate?${params.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      const result = await response.json()
      setReportData(result.data || [])

      if (reportType === 'affiliate' && result.data && result.data.length > 0) {
        const totals = result.data.reduce(
          (acc: any, curr: ReportData) => {
            acc.totalHits += parseInt(curr.Hits || '0') || 0
            acc.totalFreeSignups += parseInt(curr.free?.toString() || '0') || 0
            acc.totalPaidSignups += parseInt(curr.paid?.toString() || '0') || 0
            acc.totalSignups += parseInt(curr.totalsubs || '0') || 0
            return acc
          },
          {
            totalHits: 0,
            totalFreeSignups: 0,
            totalPaidSignups: 0,
            totalSignups: 0
          }
        )
        setSummaryData(totals)
      } else if (reportType === 'os' && result.data && result.data.length > 0) {
        const totalHits = result.data.reduce(
          (acc: any, curr: ReportData) => {
            acc.totalHits += parseInt(curr.Hits || '0') || 0
            acc.totalFreeSignups += parseInt(curr.free?.toString() || '0') || 0
            acc.totalPaidSignups += parseInt(curr.paid?.toString() || '0') || 0
            acc.totalSignups += parseInt(curr.totalsubs || '0') || 0
            return acc
          },
          {
            totalHits: 0,
            totalFreeSignups: 0,
            totalPaidSignups: 0,
            totalSignups: 0
          }
        )
        setSummaryData(prev => ({ ...prev, totalHits }))
      } else if (reportType === 'region' && result.data && result.data.length > 0) {
        const totalHits = result.data.reduce(
          (acc: any, curr: ReportData) => {
            acc.totalHits += parseInt(curr.Hits || '0') || 0
            acc.totalFreeSignups += parseInt(curr.free?.toString() || '0') || 0
            acc.totalPaidSignups += parseInt(curr.paid?.toString() || '0') || 0
            acc.totalSignups += parseInt(curr.totalsubs || '0') || 0
            return acc
          },
          {
            totalHits: 0,
            totalFreeSignups: 0,
            totalPaidSignups: 0,
            totalSignups: 0
          }
        )
        setSummaryData(prev => ({ ...prev, totalHits }))
      }
    } catch (error) {
      console.error('Error fetching report data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReportTypeChange = (type: ReportType) => {
    setReportType(type)
  }

  const handleMonthChange = (event: SelectChangeEvent) => {
    setSelectedMonth(event.target.value)
  }

  const handleYearChange = (event: SelectChangeEvent) => {
    setSelectedYear(event.target.value)
  }

  if (loading) {
    return (
      <Backdrop
        sx={{
          color: '#fff',
          zIndex: theme => theme.zIndex.drawer + 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)'
        }}
        open={loading}
      >
        <CircularProgress color='inherit' />
      </Backdrop>
    )
  }
  const currentMonthName = monthNames[parseInt(selectedMonth) - 1] || ''

  const renderTable = () => {
    switch (reportType) {
      case 'os':
        return (
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#0f172a' }}>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }}>Operating System</TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }}>Year</TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }}>Month</TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Hits
                </TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Free Signups
                </TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Paid Signups
                </TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Total Signups
                </TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Conversion Rate
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reportData.map((row, index) => {
                const hits = parseInt(row.Hits || '0') || 0
                const free = row.free || 0
                const paid = row.paid || 0
                const totalSignups = parseInt(row.totalsubs || '0') || 0
                const conversionRate = hits > 0 ? ((totalSignups / hits) * 100).toFixed(1) : '0.0'

                return (
                  <TableRow
                    key={index}
                    sx={{
                      '&:hover': { backgroundColor: '#0f172a' },
                      '&:nth-of-type(even)': { backgroundColor: '#1e293b' }
                    }}
                  >
                    <TableCell>
                      <Box
                        sx={{
                          color: '#fff',
                          px: 2,
                          py: 0.5,
                          borderRadius: 1,
                          display: 'inline-block',
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          minWidth: 80,
                          textAlign: 'center'
                        }}
                      >
                        {row.os}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight='500' color='#fff'>
                        {row.yr || selectedYear}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight='500' color='#fff'>
                        {row.Month || currentMonthName.slice(0, 3)}
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Typography fontWeight='600' color='#60a5fa'>
                        {hits.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Typography fontWeight='500' color='#34d399'>
                        {free.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Typography fontWeight='500' color='#fbbf24'>
                        {paid.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Box
                        sx={{
                          backgroundColor: '#1e3a8a',
                          px: 2,
                          py: 0.5,
                          borderRadius: 1,
                          display: 'inline-block'
                        }}
                      >
                        <Typography fontWeight='700' color='#93c5fd'>
                          {totalSignups.toLocaleString()}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align='right'>
                      <Box
                        sx={{
                          backgroundColor: conversionRate > '5.0' ? '#064e3b' : '#7c2d12',
                          color: conversionRate > '5.0' ? '#34d399' : '#fbbf24',
                          px: 2,
                          py: 0.5,
                          borderRadius: 1,
                          display: 'inline-block',
                          fontWeight: 600
                        }}
                      >
                        {conversionRate}%
                      </Box>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )

      case 'region':
        return (
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#0f172a' }}>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }}>Region</TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }}>country</TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }}>Year</TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }}>Month</TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Hits
                </TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Free Signups
                </TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Paid Signups
                </TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Total Signups
                </TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Conversion Rate
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reportData.map((row, index) => {
                const hits = parseInt(row.Hits || '0') || 0
                const free = row.free || 0
                const paid = row.paid || 0
                const totalSignups = parseInt(row.totalsubs || '0') || 0
                const conversionRate = hits > 0 ? ((totalSignups / hits) * 100).toFixed(1) : '0.0'
                const country_name = row.country
                const region_name = row.region

                return (
                  <TableRow
                    key={index}
                    sx={{
                      '&:hover': { backgroundColor: '#0f172a' },
                      '&:nth-of-type(even)': { backgroundColor: '#1e293b' }
                    }}
                  >
                    <TableCell>
                      <Typography fontWeight='500' color='#fff'>
                        {country_name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box
                        sx={{
                          color: '#c4b5fd',
                          px: 2,
                          py: 0.5,
                          borderRadius: 1,
                          display: 'inline-block',
                          fontSize: '0.875rem',
                          fontWeight: 600
                        }}
                      >
                        {region_name}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight='500' color='#fff'>
                        {row.yr || selectedYear}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight='500' color='#fff'>
                        {row.Month || currentMonthName.slice(0, 3)}
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Typography fontWeight='600' color='#60a5fa'>
                        {hits.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Typography fontWeight='500' color='#34d399'>
                        {free.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Typography fontWeight='500' color='#fbbf24'>
                        {paid.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Box
                        sx={{
                          backgroundColor: '#1e3a8a',
                          px: 2,
                          py: 0.5,
                          borderRadius: 1,
                          display: 'inline-block'
                        }}
                      >
                        <Typography fontWeight='700' color='#93c5fd'>
                          {totalSignups.toLocaleString()}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align='right'>
                      <Box
                        sx={{
                          backgroundColor: conversionRate > '5.0' ? '#064e3b' : '#7c2d12',
                          color: conversionRate > '5.0' ? '#34d399' : '#fbbf24',
                          px: 2,
                          py: 0.5,
                          borderRadius: 1,
                          display: 'inline-block',
                          fontWeight: 600
                        }}
                      >
                        {conversionRate}%
                      </Box>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )

      default: // affiliate
        return (
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#0f172a' }}>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }}>Affiliate Code</TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }}>Year</TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }}>Month</TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Hits
                </TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Free Signups
                </TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Paid Signups
                </TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Total Signups
                </TableCell>
                <TableCell sx={{ color: '#cbd5e1', fontWeight: 600 }} align='right'>
                  Conversion Rate
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reportData.map((row, index) => {
                const hits = parseInt(row.Hits || '0') || 0
                const free = row.free || 0
                const paid = row.paid || 0
                const totalSignups = parseInt(row.totalsubs || '0') || 0
                const conversionRate = hits > 0 ? ((totalSignups / hits) * 100).toFixed(1) : '0.0'
                const affiliateCode = row.aff || '(none)'
                const isNone = affiliateCode === '(none)'

                return (
                  <TableRow
                    key={index}
                    sx={{
                      '&:hover': { backgroundColor: '#0f172a' },
                      '&:nth-of-type(even)': { backgroundColor: '#1e293b' }
                    }}
                  >
                    <TableCell>
                      <Box
                        sx={{
                          backgroundColor: isNone ? '#475569' : '#1d4ed8',
                          color: isNone ? '#cbd5e1' : '#fcfcfc',
                          px: 2,
                          py: 0.5,
                          borderRadius: 1,
                          display: 'inline-block',
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          minWidth: 80,
                          textAlign: 'center'
                        }}
                      >
                        {affiliateCode}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight='500' color='#fff'>
                        {row.yr || selectedYear}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight='500' color='#fff'>
                        {row.Month || currentMonthName.slice(0, 3)}
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Typography fontWeight='600' color='#60a5fa'>
                        {hits.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Typography fontWeight='500' color='#34d399'>
                        {free.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Typography fontWeight='500' color='#fbbf24'>
                        {paid.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align='right'>
                      <Box
                        sx={{
                          backgroundColor: '#1e3a8a',
                          px: 2,
                          py: 0.5,
                          borderRadius: 1,
                          display: 'inline-block'
                        }}
                      >
                        <Typography fontWeight='700' color='#93c5fd'>
                          {totalSignups.toLocaleString()}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align='right'>
                      <Box
                        sx={{
                          backgroundColor: conversionRate > '5.0' ? '#064e3b' : '#7c2d12',
                          color: conversionRate > '5.0' ? '#34d399' : '#fbbf24',
                          px: 2,
                          py: 0.5,
                          borderRadius: 1,
                          display: 'inline-block',
                          fontWeight: 600
                        }}
                      >
                        {conversionRate}%
                      </Box>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )
    }
  }

  const displayTotals = {
    hits: reportData.reduce((sum, row) => sum + (parseInt(row.Hits || '0') || 0), 0),
    free: reportData.reduce((sum, row) => sum + (row.free || 0), 0),
    paid: reportData.reduce((sum, row) => sum + (row.paid || 0), 0),
    total: reportData.reduce((sum, row) => sum + (parseInt(row.totalsubs || '0') || 0), 0)
  }

  return (
    <Box
      sx={{
        p: isMobile ? 1 : 3,
        minHeight: '100vh',
        backgroundColor: '#0f172a'
      }}
    >
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box>
            <Typography variant='h4' fontWeight='700' color='#fff' gutterBottom>
              {currentMonthName} {selectedYear} Traffic Dashboard
            </Typography>
            <Typography variant='body1' color='#94a3b8'>
              {reportType === 'affiliate' && 'Affiliate performance tracking'}
              {reportType === 'os' && 'Operating system distribution analysis'}
              {reportType === 'region' && 'Geographic traffic analysis'}
            </Typography>
          </Box>
          <Box
            sx={{
              backgroundColor: '#1e293b',
              px: 3,
              py: 1.5,
              borderRadius: 2,
              border: '1px solid #334155'
            }}
          >
            <Typography variant='caption' color='#cbd5e1' display='block'>
              Report Period
            </Typography>
            <Typography variant='h6' fontWeight='600' color='#fff'>
              {currentMonthName} {selectedYear}
            </Typography>
          </Box>
        </Box>

        <Card sx={{ mb: 3, backgroundColor: '#1e293b', border: '1px solid #334155' }}>
          <CardContent>
            <Grid container spacing={2} alignItems='center'>
              <Grid item xs={12} md={6}>
                <Typography variant='h6' color='#fff' gutterBottom>
                  Report Type
                </Typography>
                <ButtonGroup variant='contained' sx={{ mb: { xs: 2, md: 0 } }}>
                  <Button
                    onClick={() => handleReportTypeChange('affiliate')}
                    sx={{
                      backgroundColor: reportType === 'affiliate' ? '#3b82f6' : '#475569',
                      '&:hover': {
                        backgroundColor: reportType === 'affiliate' ? '#2563eb' : '#4b5563'
                      }
                    }}
                  >
                    Affiliate Report
                  </Button>
                  <Button
                    onClick={() => handleReportTypeChange('os')}
                    sx={{
                      backgroundColor: reportType === 'os' ? '#3b82f6' : '#475569',
                      '&:hover': {
                        backgroundColor: reportType === 'os' ? '#2563eb' : '#4b5563'
                      }
                    }}
                  >
                    OS Report
                  </Button>
                  <Button
                    onClick={() => handleReportTypeChange('region')}
                    sx={{
                      backgroundColor: reportType === 'region' ? '#3b82f6' : '#475569',
                      '&:hover': {
                        backgroundColor: reportType === 'region' ? '#2563eb' : '#4b5563'
                      }
                    }}
                  >
                    Region Report
                  </Button>
                </ButtonGroup>
              </Grid>

              <Grid item xs={12} md={6}>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <FormControl fullWidth size='small'>
                      <InputLabel sx={{ color: '#94a3b8' }}>Month</InputLabel>
                      <Select
                        value={selectedMonth}
                        label='Month'
                        onChange={handleMonthChange}
                        sx={{
                          color: '#fff',
                          backgroundColor: '#0f172a',
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#334155'
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#475569'
                          }
                        }}
                      >
                        {monthNames.map((month, index) => (
                          <MenuItem key={index} value={(index + 1).toString()}>
                            {month}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <FormControl fullWidth size='small'>
                      <InputLabel sx={{ color: '#94a3b8' }}>Year</InputLabel>
                      <Select
                        value={selectedYear}
                        label='Year'
                        onChange={handleYearChange}
                        sx={{
                          color: '#fff',
                          backgroundColor: '#0f172a',
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#334155'
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#475569'
                          }
                        }}
                      >
                        {years.map(year => (
                          <MenuItem key={year} value={year}>
                            {year}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {reportType === 'affiliate' && (
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card
                sx={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderLeft: '4px solid #3b82f6'
                }}
              >
                <CardContent>
                  <Typography variant='subtitle2' color='#94a3b8' gutterBottom>
                    Total Hits
                  </Typography>
                  <Typography variant='h4' fontWeight='700' color='#fff'>
                    {displayTotals.hits.toLocaleString()}
                  </Typography>
                  <Typography variant='caption' color='#64748b'>
                    Across all affiliates
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card
                sx={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderLeft: '4px solid #10b981'
                }}
              >
                <CardContent>
                  <Typography variant='subtitle2' color='#94a3b8' gutterBottom>
                    Free Signups
                  </Typography>
                  <Typography variant='h4' fontWeight='700' color='#fff'>
                    {displayTotals.free.toLocaleString()}
                  </Typography>
                  <Typography variant='caption' color='#64748b'>
                    No-cost registrations
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card
                sx={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderLeft: '4px solid #f59e0b'
                }}
              >
                <CardContent>
                  <Typography variant='subtitle2' color='#94a3b8' gutterBottom>
                    Paid Signups
                  </Typography>
                  <Typography variant='h4' fontWeight='700' color='#fff'>
                    {displayTotals.paid.toLocaleString()}
                  </Typography>
                  <Typography variant='caption' color='#64748b'>
                    Premium conversions
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card
                sx={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderLeft: '4px solid #8b5cf6'
                }}
              >
                <CardContent>
                  <Typography variant='subtitle2' color='#94a3b8' gutterBottom>
                    Total Signups
                  </Typography>
                  <Typography variant='h4' fontWeight='700' color='#fff'>
                    {displayTotals.total.toLocaleString()}
                  </Typography>
                  <Typography variant='caption' color='#64748b'>
                    Combined conversions
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>

      <Card
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
          backgroundColor: '#1e293b',
          border: '1px solid #334155'
        }}
      >
        <CardContent sx={{ p: 0 }}>
          <Box
            sx={{
              p: 3,
              pb: 2,
              borderBottom: '1px solid #334155',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <Box>
              <Typography variant='h6' fontWeight='600' color='#fff' gutterBottom>
                {reportType === 'affiliate' && `${currentMonthName} ${selectedYear} Affiliate Report`}
                {reportType === 'os' && `${currentMonthName} ${selectedYear} Operating System Report`}
                {reportType === 'region' && `${currentMonthName} ${selectedYear} Regional Report`}
              </Typography>
              <Typography variant='body2' color='#94a3b8'>
                Showing {reportData.length} records
                {reportType === 'affiliate' && ` • ${displayTotals.hits.toLocaleString()} total hits`}
              </Typography>
            </Box>
            <Button
              variant='outlined'
              onClick={fetchReportData}
              sx={{
                color: '#3b82f6',
                borderColor: '#3b82f6',
                '&:hover': {
                  borderColor: '#60a5fa',
                  backgroundColor: 'rgba(59, 130, 246, 0.1)'
                }
              }}
            >
              Refresh Data
            </Button>
          </Box>

          <TableContainer>
            {reportData.length === 0 ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant='body1' color='#94a3b8'>
                  No data available for {currentMonthName} {selectedYear}
                </Typography>
              </Box>
            ) : (
              renderTable()
            )}
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  )
}
