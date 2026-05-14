import React, { forwardRef, useImperativeHandle, useState } from 'react'
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Backdrop
} from '@mui/material'
import axios from 'axios'

export interface SendBlastEmailHandle {
  open: () => void
  close: () => void
}

interface RefreshProps {
  refresh: () => void
  id: string
  templateDetail?: {
    Name?: string
    Subject?: string
    JsonBody?: string
    HtmlBody: any
    Alias?: string
    AssociatedServerId: any
    TemplateId: any
  }
}

const SendBlastEmailModal = forwardRef<SendBlastEmailHandle, RefreshProps>((props, ref) => {
  const [open, setOpen] = useState<boolean>(false)
  const [targetSegment, setTargetSegment] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)

  useImperativeHandle(ref, () => ({
    open: () => {
      setOpen(true)
    },
    close: () => {
      setOpen(false)
    }
  }))

  const handleClose = (): void => {
    setOpen(false)
  }

  const handleSend = async (): Promise<void> => {
    setOpen(false)

    setLoading(true)
    try {
      const response = await axios.post('/api/admin/email', {
        targetSegment,
        subject: props.templateDetail?.Subject,
        htmlBody: props.templateDetail?.HtmlBody
      })
      alert('Emails sent successfully!')
    } catch (error: any) {
      console.error('Error sending bulk email:', error)
      alert('Failed to send emails.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Dialog Component */}
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth='sm'>
        <DialogTitle>Send Blast Email</DialogTitle>
        <DialogContent>
          <FormControl fullWidth margin='normal'>
            <InputLabel id='target-segment-label'>Target Segment</InputLabel>
            <Select
              labelId='target-segment-label'
              value={targetSegment}
              onChange={e => setTargetSegment(e.target.value as string)}
            >
              <MenuItem value='All'>All</MenuItem>
              <MenuItem value='Paid Members'>Paid Members</MenuItem>
              <MenuItem value='Free Members'>Free Members</MenuItem>
              <MenuItem value='New Platform Members'>Webnew Members</MenuItem>
              <MenuItem value='Test Members'>Test Members</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color='secondary' disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            color='primary'
            variant='contained'
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            Send
          </Button>
        </DialogActions>
      </Dialog>

      <Backdrop open={loading} style={{ zIndex: 1300, color: '#fff' }}>
        <CircularProgress color='inherit' />
      </Backdrop>
    </div>
  )
})

export default SendBlastEmailModal
