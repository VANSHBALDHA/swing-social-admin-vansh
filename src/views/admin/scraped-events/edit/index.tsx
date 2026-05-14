'use client'

import { forwardRef, useImperativeHandle, useState, useEffect } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  IconButton,
  Divider,
  Typography,
  Box
} from '@mui/material'

import { toast } from 'react-toastify'

const decodeHtml = (html: string) => {
  if (!html) return "";
  return html.replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&#39;/g, "'");
};

export interface EditEventHandle {
  open: () => void
  close: () => void
}

interface EditEventDialogueProps {
  eventDetail: any
  refresh: () => void
}

const EditEventDialogue = forwardRef<EditEventHandle, EditEventDialogueProps>(({ eventDetail, refresh }, ref) => {
  const [open, setOpen] = useState(false)
  const [originalPopupData, setOriginalPopupData] = useState<any>({})
  const [formData, setFormData] = useState({
    id: '',
    seo_title: '',
    seo_description: '',
    event_date: '',
    producer: '',
    location_name: '',
    original_title: '',
    original_description: '',
    detail_url: '',
    source_id: '',
    // Popup Data extracted fields
    popup_image: '',
    popup_price: '',
    popup_theme: '',
    popup_buyLink: '',
    popup_contact: '',
    popup_hostPic: '',
    popup_rawHtmlBlock: ''
  })
  const [loading, setLoading] = useState(false)

  useImperativeHandle(ref, () => ({
    open: () => setOpen(true),
    close: () => setOpen(false)
  }))

  useEffect(() => {
    if (eventDetail) {
      let parsedPopup: any = {}
      try {
        parsedPopup = typeof eventDetail.popup_data === 'string' ? JSON.parse(eventDetail.popup_data) : eventDetail.popup_data || {}
      } catch (e) {
        parsedPopup = {}
      }

      setOriginalPopupData(parsedPopup)

      setFormData({
        id: eventDetail.id || '',
        seo_title: eventDetail.seo_title || '',
        seo_description: eventDetail.seo_description || '',
        event_date: eventDetail.event_date || '',
        producer: eventDetail.producer || '',
        location_name: eventDetail.location_name || '',
        original_title: eventDetail.original_title || '',
        original_description: eventDetail.original_description || '',
        detail_url: eventDetail.detail_url || '',
        source_id: eventDetail.source_id || '',
        // Extracting popup properties
        popup_image: parsedPopup.image || '',
        popup_price: parsedPopup.price || '',
        popup_theme: parsedPopup.theme || '',
        popup_buyLink: parsedPopup.buyLink || '',
        popup_contact: parsedPopup.contact || '',
        popup_hostPic: parsedPopup.hostPic || '',
        popup_rawHtmlBlock: parsedPopup.rawHtmlBlock || ''
      })
    }
  }, [eventDetail])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      // Rebuild popup_data by merging the original data with the edited fields
      const popupDataPayload = {
        ...originalPopupData,
        image: formData.popup_image,
        price: formData.popup_price,
        theme: formData.popup_theme,
        buyLink: formData.popup_buyLink,
        contact: formData.popup_contact,
        hostPic: formData.popup_hostPic,
        rawHtmlBlock: formData.popup_rawHtmlBlock
      }

      const payload = {
        id: formData.id,
        seo_title: formData.seo_title,
        seo_description: formData.seo_description,
        event_date: formData.event_date,
        producer: formData.producer,
        location_name: formData.location_name,
        original_title: formData.original_title,
        original_description: formData.original_description,
        detail_url: formData.detail_url,
        source_id: formData.source_id,
        popup_data: popupDataPayload
      };

      const response = await fetch('/api/admin/scraped-events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to update event')
      }

      toast.success(result.message || 'Event updated successfully')
      setOpen(false)
      refresh()
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={() => setOpen(false)} maxWidth="lg" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        Edit Scraped Event
        <IconButton onClick={() => setOpen(false)}>
          <i className="ri-close-line" />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={4}>
          <Grid item xs={12}>
            <Typography variant="h6">General Information</Typography>
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Event Title" name="seo_title" value={formData.seo_title} onChange={handleChange} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth multiline rows={3} label="Event Description" name="seo_description" value={formData.seo_description} onChange={handleChange} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Event Date" name="event_date" value={formData.event_date} onChange={handleChange} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Location" name="location_name" value={formData.location_name} onChange={handleChange} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Detail URL" name="detail_url" value={formData.detail_url} onChange={handleChange} />
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6">Popup Data</Typography>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Price" name="popup_price" value={formData.popup_price} onChange={handleChange} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Theme" name="popup_theme" value={formData.popup_theme} onChange={handleChange} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Contact" name="popup_contact" value={formData.popup_contact} onChange={handleChange} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField fullWidth label="Buy Link" name="popup_buyLink" value={formData.popup_buyLink} onChange={handleChange} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Event Image URL" name="popup_image" value={formData.popup_image} onChange={handleChange} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Host Picture URL" name="popup_hostPic" value={formData.popup_hostPic} onChange={handleChange} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth multiline rows={5} label="Raw HTML Block" name="popup_rawHtmlBlock" value={formData.popup_rawHtmlBlock} onChange={handleChange} />
          </Grid>

        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setOpen(false)} color="secondary" variant="outlined">
          Cancel
        </Button>
        <Button onClick={handleSubmit} color="primary" variant="contained" disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>
  )
})

export default EditEventDialogue
