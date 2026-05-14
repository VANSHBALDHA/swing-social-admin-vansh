'use client'

import { useEffect, useState } from 'react'
import {
  CardContent,
  Chip,
  Dialog,
  Divider,
  Grid,
  IconButton,
  Typography,
  CircularProgress,
  Container
} from '@mui/material'
import { GridCloseIcon } from '@mui/x-data-grid'

export interface DetailViewProps {
  userID: string
  onClose?: () => void
}

const DetailView = ({ userID, onClose }: DetailViewProps) => {
  const [loading, setLoading] = useState(false)
  const [advertiser, setAdvertiser] = useState<any>({})
  const [phone, setPhone] = useState('')

  useEffect(() => {
    const fetchData = async (userId: string) => {
      setLoading(true)
      try {
        const phoneResponse = await fetch(`/api/admin/getphone`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: userId })
        })
        const data = await phoneResponse.json()
        if (data.status == 200) {
          setPhone(data.phone)
        }

        const response = await fetch(`/api/admin/user?id=${userId}`)
        if (!response.ok) throw new Error(`Failed user fetch: ${response.status}`)
        const { user: advertiserData } = await response.json()
        setAdvertiser(advertiserData || {})
      } catch (error: any) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchData(userID)
  }, [userID])

  return (
    <Dialog open scroll='paper' onClose={onClose} maxWidth='lg' fullWidth aria-labelledby='user-profile-dialog'>
      {loading ? (
        <>
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              padding: '2rem',
              height: '450px',
              alignItems: 'center'
            }}
          >
            <CircularProgress />
          </div>
        </>
      ) : (
        <>
          <div style={{ position: 'relative' }}>
            {/* Banner */}
            <div
              style={{
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <img
                src={advertiser?.ProfileBanner || '/images/banners/default-banner.jpg'}
                alt='Profile Banner'
                style={{
                  width: '100%',
                  height: '300px',
                  objectFit: 'cover'
                }}
              />

              {/* Close button */}
              <IconButton
                onClick={onClose}
                sx={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  bgcolor: '#312D4B',
                  '&:hover': { bgcolor: 'rgba(255,255,255,1)' }
                }}
              >
                <GridCloseIcon />
              </IconButton>
            </div>

            {/* Avatar & Name */}
            <Container maxWidth='lg' sx={{ mt: 3 }}>
              <Grid container>
                <Grid item xs={12} md={4}>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'start',
                      paddingLeft: 20,
                      marginBottom: 16,
                      marginTop: 16
                    }}
                  >
                    <div
                      style={{
                        width: 150,
                        height: 150,
                        borderRadius: '50%',
                        overflow: 'hidden',
                        border: '3px solid white',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                        background: '#f9f9f9'
                      }}
                    >
                      <img
                        src={advertiser?.Avatar || '/images/avatars/default-avatar.png'}
                        alt='Avatar'
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>

                    <Typography variant='h5' sx={{ mt: 1, fontWeight: 600 }}>
                      {advertiser?.Username || 'Unknown User'}
                    </Typography>
                    <Typography variant='subtitle2' sx={{ color: 'text.secondary' }}>
                      {advertiser?.Tagline || 'No tagline'}
                    </Typography>
                    <Chip label={advertiser?.AccountType || 'N/A'} color='primary' size='small' sx={{ mt: 1 }} />
                  </div>
                </Grid>
                <Grid item xs={12} md={8}>
                  <div
                    style={{
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      padding: '1rem',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                    }}
                  >
                    <Typography variant='h6' sx={{ fontWeight: 600 }}>
                      Profile Overview
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography>Email: {advertiser?.Email || 'N/A'}</Typography>
                    <Typography sx={{ mt: 1 }}>
                      Subscription:{' '}
                      {advertiser?.Title === 'Free Member' ? (
                        <Chip
                          label={`${advertiser?.Title} $${advertiser?.Price}`}
                          color='primary'
                          variant='outlined'
                          size='small'
                        />
                      ) : (
                        <Chip
                          label={`${advertiser?.Title} $${advertiser?.Price}`}
                          color='success'
                          variant='outlined'
                          size='small'
                        />
                      )}
                    </Typography>
                    <Typography sx={{ mt: 1 }}>Location: {advertiser?.Location || 'N/A'}</Typography>
                    <Typography sx={{ mt: 1 }}>Phone: {phone || 'N/A'}</Typography>
                    <Typography sx={{ mt: 1 }}>Gender: {advertiser?.Gender || 'N/A'}</Typography>
                  </div>
                </Grid>
              </Grid>
            </Container>

            {/* Content */}
            <CardContent>
              <Grid container spacing={3}>
                <Grid item xs={12} md={3}>
                  <div
                    style={{
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      padding: '1rem',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                    }}
                  >
                    <Typography variant='h6' sx={{ fontWeight: 600 }}>
                      Personal Details
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography>Body Type: {advertiser?.BodyType || 'N/A'}</Typography>
                    <Typography sx={{ mt: 1 }}>Hair Color: {advertiser?.HairColor || 'N/A'}</Typography>
                    <Typography sx={{ mt: 1 }}>Eye Color: {advertiser?.EyeColor || 'N/A'}</Typography>
                    <Typography sx={{ mt: 1 }}>Miles: {advertiser?.miles?.toFixed(2) || 'N/A'}</Typography>
                  </div>
                </Grid>
                <Grid item xs={12} md={9}>
                  <div
                    style={{
                      border: '1px solid #ddd',
                      borderRadius: 8,
                      padding: '1rem',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                    }}
                  >
                    <Typography variant='h6' sx={{ fontWeight: 600 }}>
                      Preferences & About
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography>
                      {advertiser?.About
                        ? advertiser.About.replace(/<\/?[^>]+(>|$)/g, '')
                        : 'No additional information provided.'}
                    </Typography>
                    <Typography sx={{ mt: 2 }} variant='body2' color='textSecondary'>
                      Swing Style Tags:
                    </Typography>
                    <Typography>{advertiser?.SwingStyleTags?.join(', ') || 'No preferences listed.'}</Typography>
                  </div>
                </Grid>
              </Grid>
            </CardContent>
          </div>
        </>
      )}
    </Dialog>
  )
}

export default DetailView
