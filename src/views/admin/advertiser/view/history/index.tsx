'use client'

import { Fragment, useEffect, useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import CardContent from '@mui/material/CardContent'
import { styled } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import CloseIcon from '@mui/icons-material/Close'
import TimelineDot from '@mui/lab/TimelineDot'
import TimelineItem from '@mui/lab/TimelineItem'
import TimelineContent from '@mui/lab/TimelineContent'
import TimelineSeparator from '@mui/lab/TimelineSeparator'
import TimelineConnector from '@mui/lab/TimelineConnector'
import MuiTimeline from '@mui/lab/Timeline'
import type { TimelineProps } from '@mui/lab/Timeline'

const Timeline = styled(MuiTimeline)<TimelineProps>({
  paddingLeft: 0,
  paddingRight: 0,
  '& .MuiTimelineItem-root': {
    width: '100%',
    '&:before': {
      display: 'none'
    }
  },
  '& .MuiTimelineDot-root': {
    border: 0,
    padding: 0
  }
})

const HistoryViewHandle = (props: any) => {
  const [historyData, setHistoryData] = useState([])
  const [loading, setLoading] = useState(false)

  const handleClose = () => {
    props.setOpen(false)
  }

  const fetchData = async (userId: string) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (userId) params.append('id', userId)
      const apiUrl = `/api/admin/user/history?${params}`
      const response = await fetch(apiUrl)

      if (!response.ok) {
        console.error('Failed to get the history data:', response.statusText)
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      setHistoryData(data.history || [])
    } catch (error: any) {
      console.error('Error fetching data:', error.message)
      setHistoryData([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (props.open) {
      setHistoryData([])
      fetchData(props.profileId)
    }
  }, [props.open])

  return (
    <Dialog open={props.open} onClose={handleClose} maxWidth='sm' fullWidth>
      <DialogTitle
        variant='h4'
        className='flex flex-col gap-2 text-center relative sm:pbs-16 sm:pbe-6 sm:pli-16'
        sx={{ paddingRight: 4 }}
      >
        Profile History
        <Typography component='span' className='flex flex-col text-center'>
          Subscription History for the Profile
        </Typography>
        <IconButton
          aria-label='close'
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: theme => theme.palette.grey[500]
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <CardContent>
        {loading ? (
          <Box display='flex' justifyContent='center' alignItems='center' py={5}>
            <CircularProgress />
          </Box>
        ) : historyData.length > 0 ? (
          historyData.map((item: any, index: number) => (
            <Fragment key={index}>
              <Timeline>
                <TimelineItem>
                  <TimelineSeparator>
                    <TimelineDot variant='outlined' className='mlb-0'>
                      <i className='ri-checkbox-circle-line text-xl text-success' />
                    </TimelineDot>
                    {index < historyData.length - 1 && <TimelineConnector />}
                  </TimelineSeparator>
                  <TimelineContent className='flex flex-col gap-0.5 pbs-0 pis-5 pbe-5'>
                    <Typography variant='caption' className='uppercase' color='success.main'>
                      {new Date(item.CreatedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit'
                      })}
                    </Typography>
                    <Typography color='text.primary' className='font-medium'>
                      {item.Username}
                    </Typography>
                    <Typography variant='body2' className='line-clamp-1'>
                      {item.Modification}
                    </Typography>
                  </TimelineContent>
                </TimelineItem>
              </Timeline>
            </Fragment>
          ))
        ) : (
          <Box py={5}>
            <Typography variant='body1' className='text-center' color='text.secondary'>
              No history data available.
            </Typography>
          </Box>
        )}
      </CardContent>
    </Dialog>
  )
}

export default HistoryViewHandle
