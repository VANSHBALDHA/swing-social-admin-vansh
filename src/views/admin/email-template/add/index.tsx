'use client'

import { forwardRef, useImperativeHandle, useState, useRef } from 'react'
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  Grid,
  FormControl,
  FormLabel,
  OutlinedInput
} from '@mui/material'
import EmailEditor, { EditorRef, EmailEditorProps } from 'react-email-editor'
import { toast } from 'react-toastify'
import axios from 'axios'

export interface AddNewPartnerHandle {
  open: () => void
  close: () => void
}

interface RefreshProps {
  refresh: () => void
}

const AddNewAdvertiserDialog = forwardRef<AddNewPartnerHandle, RefreshProps>((props, ref) => {
  const { refresh } = props
  const [openDialog, setOpenDialog] = useState(false)
  const emailEditorRef = useRef<EditorRef>(null)
  const [templateName, setTemplateName] = useState('')
  const [subject, setSubject] = useState('')

  useImperativeHandle(ref, () => ({
    open: () => {
      setOpenDialog(true)
    },
    close: () => {
      setOpenDialog(false)
    }
  }))

  const exportHtml = () => {
    const unlayer = emailEditorRef.current?.editor

    unlayer?.exportHtml(async data => {
      const { design: jsonBody, html: qbody } = data

      const generateRandomAlias = () => Math.random().toString(36).substr(2, 10)
      const generateRandomTemplateId = () => Math.floor(Math.random() * 100000000)

      const payload = {
        alias: generateRandomAlias(),
        templateName,
        subject,
        qbody,
        qsjsonbody: JSON.stringify(jsonBody),
        qtemplateid: generateRandomTemplateId(),
        qassociatedserverid: 10253143
      }

      try {
        const response = await axios.post('/api/admin/emailtemplate', payload)

        if (response.status === 201) {
          toast.success('Email template created successfully!')
          setOpenDialog(false)
          refresh()
        }
      } catch (error) {
        console.error('Error creating email template:', error)
        toast.error('Failed to create email template. Please try again.')
      }
    })
  }

  const onReady: EmailEditorProps['onReady'] = () => {}

  const handleClose = () => {
    setOpenDialog(false)
  }

  return (
    <Dialog open={openDialog} maxWidth='lg' fullWidth aria-labelledby='email-editor-dialog-title'>
      <DialogTitle id='email-editor-dialog-title'>Create Email Template</DialogTitle>
      <DialogContent>
        <Grid container spacing={5}>
          {/* Template Name */}
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required variant='outlined'>
              <FormLabel style={{ paddingTop: '5px' }}>Template Name</FormLabel>
              <OutlinedInput value={templateName} onChange={e => setTemplateName(e.target.value)} />
            </FormControl>
          </Grid>

          {/* Subject */}
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required variant='outlined'>
              <FormLabel style={{ paddingTop: '5px' }}>Subject</FormLabel>
              <OutlinedInput value={subject} onChange={e => setSubject(e.target.value)} />
            </FormControl>
          </Grid>

          {/* Email Editor */}
          <Grid item xs={12}>
            <EmailEditor ref={emailEditorRef} onReady={onReady} minHeight='500px' />
            <div style={{ marginTop: 8, color: '#666', fontSize: 13 }}>
              Tip: In your template you can use <code>{'{{name}}'}</code> and <code>{'{{membership_link}}'}</code>{' '}
              placeholders.
            </div>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={exportHtml} variant='contained' color='primary'>
          Save
        </Button>
        <Button onClick={handleClose} variant='outlined' color='secondary'>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
})

export default AddNewAdvertiserDialog
