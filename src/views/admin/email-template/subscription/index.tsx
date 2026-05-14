'use client'

import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  Grid,
  FormControl,
  FormLabel,
  OutlinedInput,
  Select,
  InputLabel,
  MenuItem,
  FormHelperText
} from '@mui/material'
import EmailEditor, { EditorRef, EmailEditorProps } from 'react-email-editor'
import { toast } from 'react-toastify'
import axios from 'axios'

export interface EmailEditorModalHandle {
  open: () => void
  close: () => void
}

const EmailEditorModal = forwardRef<EmailEditorModalHandle>((props, ref) => {
  const [openDialog, setOpenDialog] = useState(false)
  const emailEditorRef = useRef<EditorRef | null>(null)
  const [subject, setSubject] = useState('')
  const [sending, setSending] = useState(false)
  const [targetSegment, setTargetSegment] = useState<string>('')

  const [subjectError, setSubjectError] = useState<string | null>(null)
  const [targetError, setTargetError] = useState<string | null>(null)
  const [editorError, setEditorError] = useState<string | null>(null)

  useImperativeHandle(ref, () => ({
    open: () => setOpenDialog(true),
    close: () => setOpenDialog(false)
  }))

  const onReady: EmailEditorProps['onReady'] = () => {}

  const validateBasic = (): boolean => {
    let ok = true
    setSubjectError(null)
    setTargetError(null)
    setEditorError(null)

    if (!subject || subject.trim() === '') {
      setSubjectError('Subject is required')
      ok = false
    }

    if (!targetSegment || targetSegment.trim() === '') {
      setTargetError('Please select a target segment')
      ok = false
    }

    return ok
  }

  const exportHtml = async () => {
    if (!validateBasic()) return

    const unlayer = emailEditorRef.current?.editor

    if (!unlayer) {
      setEditorError('Email editor is not ready yet')
      return
    }

    setSending(true)
    unlayer.exportHtml(async data => {
      try {
        const { html: qbody } = data

        const textOnly = qbody
          ? qbody
              .replace(/<[^>]*>/g, '')
              .replace(/&nbsp;/g, ' ')
              .trim()
          : ''

        if (!qbody || textOnly.length < 20) {
          setEditorError('Email body appears to be empty — please add content to the template.')
          setSending(false)
          return
        }

        setEditorError(null)

        const payload = {
          subject: subject.trim(),
          qbody,
          targetSegment
        }

        const res = await axios.post('/api/admin/send-subscription-emails', payload, {
          headers: { 'Content-Type': 'application/json' }
        })

        if (res.status === 200) {
          const sentCount = res.data?.sentCount ?? 0
          toast.success(`Emails processed. Sent: ${sentCount}`)
          setOpenDialog(false)
          setSubject('')
          setTargetSegment('')
        } else {
          toast.error(res.data?.message || 'Unexpected response from server')
        }
      } catch (err: any) {
        console.error('Send email error:', err)
        const msg = err?.response?.data?.message ?? err.message ?? 'Failed to send emails'
        toast.error(msg)
      } finally {
        setSending(false)
      }
    })
  }

  const handleClose = () => {
    if (!sending) setOpenDialog(false)
  }

  return (
    <Dialog open={openDialog} onClose={handleClose} maxWidth='lg' fullWidth aria-labelledby='email-editor-dialog-title'>
      <DialogTitle id='email-editor-dialog-title'>Create & Send Email</DialogTitle>

      <DialogContent>
        <Grid container spacing={4}>
          {/* Subject */}
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required variant='outlined' error={Boolean(subjectError)}>
              <FormLabel sx={{ pt: 0.5 }}>Subject</FormLabel>
              <OutlinedInput
                value={subject}
                onChange={e => {
                  setSubject(e.target.value)
                  if (subjectError) setSubjectError(null)
                }}
                placeholder='Enter email subject'
                aria-describedby='subject-helper-text'
              />
              {subjectError ? <FormHelperText id='subject-helper-text'>{subjectError}</FormHelperText> : null}
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormControl fullWidth margin='normal' error={Boolean(targetError)}>
              <InputLabel id='target-segment-label'>Target Segment</InputLabel>
              <Select
                labelId='target-segment-label'
                value={targetSegment}
                label='Target Segment'
                onChange={e => {
                  setTargetSegment(e.target.value as string)
                  if (targetError) setTargetError(null)
                }}
                aria-describedby='target-helper-text'
              >
                <MenuItem value='All'>All</MenuItem>
                <MenuItem value='Paid Members'>Paid Members</MenuItem>
                <MenuItem value='Free Members'>Free Members</MenuItem>
                <MenuItem value='New Platform Members'>Webnew Members</MenuItem>
                <MenuItem value='Test Members'>Test Members</MenuItem>
              </Select>
              {targetError ? <FormHelperText id='target-helper-text'>{targetError}</FormHelperText> : null}
            </FormControl>
          </Grid>

          {/* Editor */}
          <Grid item xs={12}>
            <EmailEditor ref={emailEditorRef} onReady={onReady} minHeight='500px' />
            <div style={{ marginTop: 8, color: '#666', fontSize: 13 }}>
              Tip: In your template you can use <code>{'{{name}}'}</code> and <code>{'{{membership_link}}'}</code>{' '}
              placeholders.
            </div>
            {editorError ? <div style={{ marginTop: 8, color: '#d32f2f', fontSize: 13 }}>{editorError}</div> : null}
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} variant='outlined' color='secondary' disabled={sending}>
          Close
        </Button>
        <Button onClick={exportHtml} variant='contained' color='primary' disabled={sending}>
          {sending ? 'Sending…' : 'Send Email'}
        </Button>
      </DialogActions>
    </Dialog>
  )
})

export default EmailEditorModal
