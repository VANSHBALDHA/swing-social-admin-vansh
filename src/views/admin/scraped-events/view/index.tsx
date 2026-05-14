'use client'

import { forwardRef, useImperativeHandle, useState } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Typography,
  IconButton,
  Divider,
  Box
} from '@mui/material'

export interface DetailViewHandle {
  open: (event: any) => void
  close: () => void
}

const decodeHtml = (html: string) => {
  if (!html) return "";
  return html.replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#39;/g, "'");
};

const DetailView = forwardRef<DetailViewHandle>((props, ref) => {
  const [open, setOpen] = useState(false)
  const [eventData, setEventData] = useState<any>(null)

  useImperativeHandle(ref, () => ({
    open: (event) => {
      setEventData(event)
      setOpen(true)
    },
    close: () => setOpen(false)
  }))

  const renderField = (label: string, value: string | null | undefined) => (
    <Grid item xs={12} sm={6}>
      <Typography variant="subtitle2" color="textSecondary">{label}</Typography>
      <Typography variant="body1" sx={{ wordBreak: 'break-word' }}>{value || 'N/A'}</Typography>
    </Grid>
  )

  const renderFullField = (label: string, value: string | null | undefined, isHtml = false) => (
    <Grid item xs={12}>
      <Typography variant="subtitle2" color="textSecondary">{label}</Typography>
      {isHtml && value ? (
        <Box 
          sx={{ mt: 1, p: 2, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1 }}
          dangerouslySetInnerHTML={{ __html: decodeHtml(value) }} 
        />
      ) : (
        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{value || 'N/A'}</Typography>
      )}
    </Grid>
  )

  const getParsedPopupData = (popupData: any) => {
    try {
      return typeof popupData === 'string' ? JSON.parse(popupData) : popupData || {}
    } catch {
      return {}
    }
  }

  const popup = eventData ? getParsedPopupData(eventData.popup_data) : {}

  return (
    <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        Scraped Event Details
        <IconButton onClick={() => setOpen(false)}>
          <i className="ri-close-line" />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {eventData ? (
          <Grid container spacing={4}>
            {/* Display Images First */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" color="textSecondary" sx={{ mb: 1 }}>Event Image</Typography>
              {popup.image && popup.image !== 'N/A' ? (
                <Box 
                  component="img"
                  src={popup.image}
                  alt="Event Cover"
                  sx={{ width: '100%', maxHeight: 400, objectFit: 'contain', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}
                />
              ) : (
                <Typography variant="body2" color="textSecondary">No image available</Typography>
              )}
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" color="textSecondary" sx={{ mb: 1 }}>Host Picture</Typography>
              {popup.hostPic && popup.hostPic !== 'N/A' ? (
                <Box 
                  component="img"
                  src={popup.hostPic}
                  alt="Host Cover"
                  sx={{ width: '100%', maxHeight: 400, objectFit: 'contain', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}
                />
              ) : (
                <Typography variant="body2" color="textSecondary">No image available</Typography>
              )}
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ mb: 1 }} />
            </Grid>

            {renderField('ID', eventData.id)}
            {renderField('Source ID', eventData.source_id)}
            
            {renderField('SEO Title', eventData.seo_title)}
            {renderField('Original Title', eventData.original_title)}
            
            {renderField('Event Date', eventData.event_date)}
            {renderField('Producer', eventData.producer)}
            
            {renderField('Location', eventData.location_name)}
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Detail URL</Typography>
              {eventData.detail_url ? (
                <a href={eventData.detail_url} target="_blank" rel="noreferrer" style={{ wordBreak: 'break-all', color: '#1976d2' }}>
                  {eventData.detail_url}
                </a>
              ) : (
                <Typography variant="body1">N/A</Typography>
              )}
            </Grid>

            {renderFullField('SEO Description', eventData.seo_description, true)}
            {renderFullField('Original Description', eventData.original_description, true)}
            
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" sx={{ mb: 2 }}>Popup Data</Typography>
            </Grid>

            {renderField('Price', popup.price)}
            {renderField('Theme', popup.theme)}
            {renderField('Contact', popup.contact)}
            
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" color="textSecondary">Buy Link</Typography>
              {popup.buyLink && popup.buyLink !== 'N/A' ? (
                <a href={popup.buyLink} target="_blank" rel="noreferrer" style={{ wordBreak: 'break-all', color: '#1976d2' }}>
                  {popup.buyLink}
                </a>
              ) : (
                <Typography variant="body1">N/A</Typography>
              )}
            </Grid>

            {renderFullField('Raw HTML Block', popup.rawHtmlBlock, true)}
          </Grid>
        ) : (
          <Typography>No data available</Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpen(false)} color="secondary" variant="outlined">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
})

export default DetailView
