'use client'

import { useEffect, useState } from 'react'
import {
  Avatar,
  Typography,
  Box,
  CircularProgress,
  Dialog,
  IconButton,
  DialogContent,
  DialogTitle,
  Button,
  TextField,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  Grid
} from '@mui/material'
import { DataGrid, GridCloseIcon } from '@mui/x-data-grid'
import { useTheme } from '@mui/material/styles'
import { toast } from 'react-toastify'
import OptionMenu from '@/@core/components/option-menu'
import { jwtDecode } from 'jwt-decode'
import Swal from 'sweetalert2'
import HistoryViewHandle from '../advertiser/view/history'
import axios from 'axios'
import dynamic from 'next/dynamic'
const ReactQuill = dynamic(() => import('react-quill'), { ssr: false })
import 'react-quill/dist/quill.snow.css'
import DetailView from '../advertiser/view/detail'

interface ReportedUser {
  id: string
  reportedUserId: string
  reportedUserName: string
  reporterId: string
  reporterName: string
  createdAt: string
  image: string
  user_email: string
  PartnerName: string
  Age: string
  Password: string
  DateOfBirth: string
  FirstName: string
  Phone: string
  Id: string
  Avatar: string
  Username: string
  Email: string
  Location: string
  AccountType: string
  Promocode: string
  Title: string
  Price: string
  AppOrWeb: string
  CreatedAt: string
  city: string
  state: string
  password: string
  birthdate: string
  age: string
  partnerName: string
  name: string
  phone: string
  location: string
  accountType: string
}

interface UpdateProfileData {
  ProfileId: string
  Username: string
  Age: number
  PartnerAge: null
  Gender: string
  PartnerGender: string
  Location: string
  Tagline: string
  About: string
  BodyType: string
  PartnerBodyType: string
  HairColor: string
  PartnerHairColor: string
  EyeColor: string
  PartnerEyeColor: string
  AccountType: string
  ProfileBanner?: string
  SwingStyle: any
  Avatar?: string
  Orientation?: string
  PartnerSexualOrientation?: string
  ProfileImages?: (string | null)[]
  PrivateImages?: (string | null)[]
}

type CityType = {
  City: string
}

export default function ReportedUsers() {
  const theme = useTheme()
  const isDarkMode = theme.palette.mode === 'dark'
  const [reportedUsers, setReportedUsers] = useState<ReportedUser[]>([])
  const [loading, setLoading] = useState(true)
  const [openPopOver, setOpenPopOver] = useState(false)
  const [popData, setPopData] = useState<any>(null)
  const [imageLoader, setImageLoader] = useState(false)
  const [user_id, setUser_id] = useState<string | null>(null)
  const [userView, setUserView] = useState(false)
  const [phone, setPhone] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [advertiser, setAdvertiser] = useState<any>({})
  const [profileId, setProfileId] = useState('')
  const [openHistory, setOpenHistory] = useState(false)

  const [openEmailDialog, setOpenEmailDialog] = useState(false)
  const [selectedEmail, setSelectedEmail] = useState('')
  const [userEmailSubject, setUserEmailSubject] = useState('')
  const [userEmailBody, setUserEmailBody] = useState('')
  const [sending, setSending] = useState(false)

  const [openEditDialog, setOpenEditDialog] = useState(false)
  const [editingUser, setEditingUser] = useState<ReportedUser | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editFormData, setEditFormData] = useState({
    email: '',
    username: '',
    phoneNumber: '',
    location: '',
    password: '',
    AccountType: '',
    birthdate: '',
    age: '',
    partnerName: '',
    name: ''
  })
  const [openCity, setOpenCity] = useState(false)
  const [cityInput, setCityInput] = useState('')
  const [cityOption, setCityOption] = useState<CityType[]>([])
  const [cityLoading, setCityLoading] = useState(false)

  useEffect(() => {
    fetchReportedUsers()
  }, [])

  useEffect(() => {
    if (cityInput === '') {
      setCityOption([])
      return
    }
  }, [cityInput])

  const fetchReportedUsers = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/reportedImage', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      const data = await response.json()

      const mapped: ReportedUser[] = data.affiliate.map((item: any) => ({
        id: item.id,
        reportedUserId: item.reported_user_id,
        reportedUserName: item.username,
        reporterId: item.reporter_id,
        reporterName: item.reporter_name,
        createdAt: new Date(item.created_at).toLocaleDateString(),
        image: item.image,
        user_email: item.email,
        phone: item.phone,
        location: item.location,
        password: item.password,
        accountType: item.accounttype,
        birthdate: item.birthdate,
        age: item.age,
        partnerName: item.partnername,
        name: item.name
      }))

      setReportedUsers(mapped)
    } catch (error) {
      console.error('Error fetching reported users:', error)
    } finally {
      setLoading(false)
    }
  }

  const closeImageBox = () => {
    setOpenPopOver(!openPopOver)
    setPopData('')
  }

  const deleteImage = async (data: any) => {
    await fetch(`/api/admin/deleteImage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ data: data, userId: advertiser?.Id })
    })
    setOpenPopOver(false)
    setLoading(true)
  }

  const uploadProfileImage = async (type: 'avatar' | 'banner') => {
    setImageLoader(true)
    try {
      const body: any = {
        ProfileId: advertiser?.Id
      }

      if (type === 'avatar') {
        body.Avatar = advertiser?.ProfileBanner
      } else {
        body.ProfileBanner = advertiser?.Avatar
      }

      const updateRes = await fetch('/api/admin/user/updateAvatar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      })

      if (!updateRes.ok) {
        throw new Error(`Failed to update ${type}`)
      }

      const result = await updateRes.json()
      if (result) {
        toast.success(`${type === 'avatar' ? 'Avatar' : 'Profile banner'} updated successfully!`)
        setPopData((prev: any) => ({
          ...prev,
          Avatar: result?.avatar || prev.Avatar,
          ProfileBanner: result?.banner || prev.ProfileBanner
        }))
        fetchReportedUsers()
      }
    } catch (error) {
      console.error(`Error saving ${type}:`, error)
      toast.error(`Failed to update ${type}. Please try again.`)
    } finally {
      setImageLoader(false)
    }
  }

  const handleEditFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }))
    if (name === 'location') {
      setCityInput(value)
    }
  }

  const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target
    if (/^\d*$/.test(value)) {
      setEditFormData(prev => ({
        ...prev,
        age: value
      }))
    }
  }

  const handleAccountTypeChange = (event: SelectChangeEvent<string>) => {
    setEditFormData(prev => ({
      ...prev,
      AccountType: event.target.value as string
    }))
  }

  const handleEditDialogClose = () => {
    setOpenEditDialog(false)
    setEditingUser(null)
    setEditFormData({
      email: '',
      username: '',
      phoneNumber: '',
      location: '',
      password: '',
      AccountType: '',
      birthdate: '',
      age: '',
      partnerName: '',
      name: ''
    })
    setCityOption([])
    setCityInput('')
  }

  const editUser = (userId: string) => {
    const userToEdit = reportedUsers.find(user => user?.reportedUserId === userId)
    if (userToEdit) {
      setEditingUser(userToEdit)
      setEditFormData({
        email: userToEdit.user_email,
        username: userToEdit.reportedUserName,
        phoneNumber: userToEdit.phone || '',
        location: userToEdit.location || '',
        password: userToEdit.password,
        AccountType: userToEdit.accountType || '',
        birthdate: userToEdit.birthdate ? new Date(userToEdit.birthdate).toISOString().split('T')[0] : '',
        age: userToEdit.age || '',
        partnerName: userToEdit.partnerName == 'none' ? '' : userToEdit.partnerName || '',
        name: userToEdit.name || ''
      })
      setCityInput(userToEdit.Location || '')
      setOpenEditDialog(true)
    } else {
      toast.error('User not found for editing.', { autoClose: 2000, type: 'error' })
    }
  }

  const handleEditSubmit = async () => {
    if (!editingUser) return

    setIsSubmitting(true)
    const apiUrl = `/api/admin/user/update`
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          Id: editingUser.reportedUserId,
          Email: editFormData.email || editingUser?.user_email,
          Phone: editFormData.phoneNumber || editingUser?.phone,
          Username: editFormData.username || editingUser?.reportedUserName,
          Location: editFormData.location || editingUser?.location,
          Age: editFormData.age || editingUser?.age,
          userName: editFormData.name || editingUser?.name,
          Password: editFormData.password || editingUser?.password,
          AccountType: editFormData.AccountType || editingUser?.accountType,
          DateOfBirth: editFormData.birthdate || editingUser?.birthdate,
          PartnerName: editFormData.partnerName === '' ? 'none' : editFormData.partnerName
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update user.')
      }

      toast.success('User updated successfully!', { autoClose: 3000, type: 'success' })
      handleEditDialogClose()
      fetchReportedUsers()
    } catch (error: any) {
      toast.error(`Error updating user: ${error.message}`, { autoClose: 3000, type: 'error' })
      console.error('Error updating user:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenImageEmail = (email: string) => {
    if (email) {
      setOpenEmailDialog(true)
      setSelectedEmail(email)
    }
  }

  const handleCloseEmail = () => {
    if (sending) return
    setSelectedEmail('')
    setUserEmailSubject('')
    setUserEmailBody('')
    setOpenEmailDialog(false)
  }

  const validateEmailForm = () => {
    if (!selectedEmail) {
      toast.error('Email address is missing.')
      return false
    }
    if (!userEmailSubject.trim()) {
      toast.error('Please enter a subject.')
      return false
    }
    if (!userEmailBody.trim() || userEmailBody === '<p><br></p>') {
      toast.error('Please enter a message body.')
      return false
    }
    return true
  }

  const sendImageEmail = async () => {
    if (!validateEmailForm()) return
    setSending(true)
    try {
      const response = await axios.post('/api/admin/user/imageEmail', {
        selectedEmail,
        subject: userEmailSubject,
        htmlBody: userEmailBody
      })
      toast.success('Email sent successfully!')
      handleCloseEmail()
    } catch (error: any) {
      console.error('Error sending email:', error)
      toast.success('Failed to send email.')
    } finally {
      setSending(false)
    }
  }

  const handleViewImageUser = async (id: any) => {
    setIsLoading(true)
    if (id) {
      setOpenPopOver(true)
      try {
        const phoneResponse = await fetch(`/api/admin/getphone`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: id?.reportedUserId })
        })
        const data = await phoneResponse.json()
        if (data.status == 200) {
          setPhone(data.phone)
        }

        const response = await fetch(`/api/admin/user?id=${id?.reportedUserId}`)
        if (!response.ok) throw new Error(`Failed user fetch: ${response.status}`)
        const { user: advertiserData } = await response.json()
        setAdvertiser(advertiserData || {})
      } catch (error: any) {
        console.error(error)
      } finally {
        setIsLoading(false)
      }
    }
  }

  async function deleteUser(userId: string, userName: string) {
    try {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: `Do you want to delete ${userName}?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
      })

      if (result.isConfirmed) {
        const apiUrl = `/api/admin/reportedImage?id=${userId}`

        const response = await fetch(apiUrl, {
          method: 'DELETE'
        })

        if (!response.ok) {
          throw new Error(`Failed to delete user with ID ${userId}`)
        }

        const responseData = await response.json()

        if (responseData) {
          const apiUrl = `/api/admin/user?id=${userId}`

          const response = await fetch(apiUrl, {
            method: 'DELETE'
          })

          if (!response.ok) {
            throw new Error(`Failed to delete user with ID ${userId}`)
          }

          const responseData = await response.json()

          Swal.fire('Deleted!', `${userId} has been deleted.`, 'success')

          fetchReportedUsers()
        }
      } else {
        console.log('User deletion cancelled.')
      }
    } catch (error: any) {
      console.error('Error deleting user:', error.message)
      Swal.fire('Error!', 'An error occurred while deleting the user.', 'error')
    }
  }

  async function upgradeUser(userId: string, userName: string) {
    try {
      const { value: selectedOption } = await Swal.fire({
        title: 'Upgrade User',
        html: `
            <div class="upgrade-options">
              <div class="option-group">
                <label>
                  <input type="radio" name="upgradeOption" value="17.95" style="margin-right: 5px;" />
                  Monthly($17.95)
                </label>
                <label>
                  <input type="radio" name="upgradeOption" value="39.95" style="margin-right: 5px;" />
                  Quarterly($39.95)
                </label>
              </div>
              <div class="option-group">
                <label>
                  <input type="radio" name="upgradeOption" value="69.95" style="margin-right: 5px;" />
                  Bi-Annually($69.95)
                </label>
                <label>
                  <input type="radio" name="upgradeOption" value="129.95" style="margin-right: 5px;" />
                  Annually($129.95)
                </label>
              </div>
            </div>
            <style>
              /* Default (desktop) styles */
              .upgrade-options {
                display: flex;
                flex-direction: row;
                gap: 20px;
                justify-content: center;
              }
              .option-group {
                display: flex;
                flex-direction: column;
                gap: 10px;
              }
              label {
                display: inline-flex;
                align-items: center;
                gap: 5px; /* Space between radio button and text */
              }
  
              /* Mobile styles */
              @media (max-width: 600px) {
                .upgrade-options {
                  flex-direction: column; /* Stack options vertically */
                  align-items: center;   /* Center items horizontally */
                  gap: 15px;
                }
                .option-group {
                  display: flex;
                  flex-direction: column;
                  align-items: center;   /* Center group items horizontally */
                }
                label {
                  justify-content: center; /* Center the label content */
                }
              }
            </style>
          `,
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: 'Upgrade',
        cancelButtonText: 'Cancel',
        preConfirm: () => {
          const selected = (document.querySelector('input[name="upgradeOption"]:checked') as HTMLInputElement)?.value
          if (!selected) {
            Swal.showValidationMessage('Please select an upgrade option')
          }
          return selected
        }
      })
      if (selectedOption) {
        const apiUrl = `/api/admin/user/upgrade`
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ profileId: userId, price: selectedOption })
        })

        if (!response.ok) {
          const errorResponse = await response.json()
          throw new Error(errorResponse.error || `Failed to upgrade user with ID ${userId}`)
        }

        const responseData = await response.json()
        await Swal.fire(
          'Upgraded!',
          `${userName} has been upgraded successfully to ${selectedOption.toUpperCase()}.`,
          'success'
        )
        fetchReportedUsers()
      } else {
        console.log('User upgrade cancelled.')
      }
    } catch (error: any) {
      console.error('Error upgrading user:', error.message)
      await Swal.fire('Error!', `An error occurred: ${error.message}`, 'error')
    }
  }

  async function downgradeUser(userId: string, userName: string) {
    try {
      const { value: downgradeDate } = await Swal.fire({
        title: 'Schedule Downgrade',
        html: `
          <div style="text-align: left; margin-top: 10px;">
            <p>Select the date when <b>${userName}</b> will be downgraded to the free plan.</p>
            <input type="date" id="downgrade-date" class="swal2-input" value="${new Date().toISOString().split('T')[0]}" min="${new Date().toISOString().split('T')[0]}">
          </div>
        `,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Schedule Downgrade',
        cancelButtonText: 'Cancel',
        preConfirm: () => {
          const date = (document.getElementById('downgrade-date') as HTMLInputElement).value
          if (!date) {
            Swal.showValidationMessage('Please select a date')
          }
          return date
        }
      })

      if (downgradeDate) {
        const apiUrl = `/api/admin/user/downgrade`

        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ profileId: userId, downgradeDate })
        })

        if (!response.ok) {
          const errorResponse = await response.json()
          throw new Error(errorResponse.error || `Failed to downgrade ${userId}`)
        }

        await Swal.fire('Scheduled!', `Downgrade for ${userName} has been scheduled for ${downgradeDate}.`, 'success')
        fetchReportedUsers()
      }
    } catch (error: any) {
      console.error('Error downgrading user:', error.message)
      await Swal.fire('Error!', `An error occurred: ${error.message}`, 'error')
    }
  }


  const handleViewUser = (id: any) => {
    if (id) {
      setUser_id(id)
      setUserView(true)
    }
  }

  const handleImpersonateClick = async (profile: any) => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/goto', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: profile })
      })

      const data = await response.json()
      if (data.currentuserName == 'Webnew') {
        alert('This is Webnew account')
      } else {
        const decoded = jwtDecode(data.jwtToken)
        localStorage.setItem('loginInfo', data.jwtToken)
        localStorage.setItem('logged_in_profile', data.currentProfileId)
        localStorage.setItem('profileUsername', data.currentuserName)
        const targetUrl = data.url || 'https://swing-social-user.vercel.app/login'
        const urlWithToken = `${targetUrl}?token=${data.jwtToken}`
        window.open(urlWithToken, '_blank')
      }
    } catch (error) {
      console.error('Error impersonating profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const reportesUsersColumns = [
    {
      field: 'index',
      headerName: '#',
      width: 60,
      sortable: false,
      renderCell: (params: any) => {
        const index = params.api.getAllRowIds?.().indexOf(params.id)
        return <span>{index + 1}</span>
      }
    },
    {
      field: 'image',
      headerName: 'Avatar',
      flex: 1,
      renderCell: (params: any) => (
        <div>
          <Avatar
            alt={params.image}
            src={params.value}
            sx={{ width: 40, height: 40, cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            onClick={() => handleViewImageUser(params.row)}
          >
            {params.row.username?.[0]}
          </Avatar>
        </div>
      )
    },
    { field: 'reportedUserName', headerName: 'Reported User', flex: 1 },
    { field: 'reporterName', headerName: 'Reported By', flex: 1 },
    {
      field: 'createdAt',
      headerName: 'Reported Date',
      flex: 1,
      renderCell: (params: any) => {
        const date = params.row?.createdAt
        return (
          <span>
            {date
              ? new Date(date).toLocaleString('en-GB', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric'
                })
              : '-'}
          </span>
        )
      }
    },
    {
      field: '#',
      headerName: 'Action',
      flex: 1,
      sortable: false,
      renderCell: (params: any) => (
        <div className='flex items-center gap-1'>
          <OptionMenu
            iconButtonProps={{ size: 'medium' }}
            iconClassName='text-textSecondary text-[22px]'
            leftAlignMenu
            options={[
              {
                text: 'Email User',
                menuItemProps: {
                  onClick: () => handleOpenImageEmail(params.row?.user_email),
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Edit',
                menuItemProps: {
                  onClick: () => editUser(params.row?.reportedUserId),
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Delete',
                menuItemProps: {
                  onClick: () => {
                    deleteUser(params.row?.reportedUserId, params.row?.reportedUserName)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Upgrade',
                menuItemProps: {
                  onClick: () => {
                    upgradeUser(params.row?.reportedUserId, params.row?.reportedUserName)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Downgrade',
                menuItemProps: {
                  onClick: () => {
                    downgradeUser(params.row?.reportedUserId, params.row?.reportedUserName)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'View',
                menuItemProps: {
                  onClick: () => {
                    handleViewUser(params.row?.reportedUserId)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'History',
                menuItemProps: {
                  onClick: () => {
                    setOpenHistory(true)
                    setProfileId(params.row?.reportedUserId)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Impersonate',
                menuItemProps: {
                  onClick: () => {
                    handleImpersonateClick(params.row?.user_email)
                  },
                  className: 'flex items-center gap-2'
                }
              }
            ]}
          />
        </div>
      )
    }
  ]

  return (
    <>
      <Box p={2}>
        <Grid container alignItems='center' justifyContent='space-between' mb={2}>
          <Grid item>
            <Typography variant='h4' component='h1'>
              Reported Users
            </Typography>
          </Grid>
        </Grid>

        <Box>
          <DataGrid
            rows={reportedUsers}
            columns={reportesUsersColumns}
            loading={loading}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 50
                }
              }
            }}
            pageSizeOptions={[10, 20, 25]}
            checkboxSelection={false}
            disableRowSelectionOnClick
            rowHeight={60}
            getRowId={(row: any) => row.id}
          />
        </Box>
      </Box>

      {/* View Avatar and Profile Banner of User */}
      <Dialog
        open={openPopOver}
        onClose={() => setOpenPopOver(false)}
        maxWidth='sm'
        fullWidth
        PaperProps={{
          sx: {
            backdropFilter: 'blur(10px)',
            height: '450px'
          }
        }}
      >
        {isLoading ? (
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
            <DialogTitle
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 3,
                py: 2,
                fontSize: '1.2rem',
                fontWeight: 600,
                borderBottom: isDarkMode ? '1px solid #444' : '1px solid #eee'
              }}
            >
              <Typography variant='h6' sx={{ fontWeight: 600, fontSize: '1.2rem' }}>
                User Images - {advertiser?.Username}
              </Typography>

              <IconButton
                onClick={closeImageBox}
                sx={{
                  color: isDarkMode ? '#fff' : '#333'
                }}
              >
                <GridCloseIcon />
              </IconButton>
            </DialogTitle>

            <DialogContent
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 3,
                py: 3
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  gap: 4,
                  flexWrap: 'wrap',
                  justifyContent: 'center'
                }}
              >
                <Box
                  sx={{
                    width: 260,
                    height: 300,
                    p: 2,
                    borderRadius: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  <Typography variant='subtitle1' sx={{ fontWeight: 600 }}>
                    Avatar
                  </Typography>

                  <Box
                    sx={{
                      width: '100%',
                      flex: 1,
                      borderRadius: 2,
                      overflow: 'hidden',
                      border: isDarkMode ? '1px solid #444' : '1px solid #ddd'
                    }}
                  >
                    <img
                      src={advertiser?.Avatar}
                      alt={advertiser?.Username}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </Box>
                  <Button
                    onClick={() => deleteImage('avatar')}
                    size='small'
                    sx={{
                      mt: 1,
                      px: 4,
                      borderRadius: 4,
                      fontSize: '0.8rem',
                      background: 'rgba(235, 13, 114, 0.7)',
                      color: 'rgb(255, 255, 255)',
                      height: '35px'
                    }}
                  >
                    Delete Avatar
                  </Button>
                </Box>
                <Box
                  sx={{
                    width: 260,
                    height: 300,
                    p: 2,
                    borderRadius: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  <Typography variant='subtitle1' sx={{ fontWeight: 600 }}>
                    Profile Banner
                  </Typography>

                  <Box
                    sx={{
                      width: '100%',
                      flex: 1,
                      borderRadius: 2,
                      overflow: 'hidden',
                      border: isDarkMode ? '1px solid #444' : '1px solid #ddd'
                    }}
                  >
                    <img
                      src={advertiser?.ProfileBanner}
                      alt={advertiser?.Username}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </Box>
                  <Button
                    onClick={() => deleteImage('profilebanner')}
                    size='small'
                    sx={{
                      mt: 1,
                      px: 4,
                      borderRadius: 4,
                      fontSize: '0.8rem',
                      background: 'rgba(235, 13, 114, 0.7)',
                      color: 'rgb(255, 255, 255)',
                      height: '35px'
                    }}
                  >
                    Delete Banner
                  </Button>
                </Box>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  gap: 15,
                  flexWrap: 'wrap',
                  justifyContent: 'center'
                }}
              >
                <Button
                  onClick={() => uploadProfileImage('avatar')}
                  sx={{
                    mt: 1,
                    px: 4,
                    borderRadius: 4,
                    fontSize: '0.8rem',
                    background: 'rgba(235, 13, 114, 0.7)',
                    color: 'rgb(255, 255, 255)',
                    height: '35px',
                    opacity: imageLoader ? 0.6 : 1,
                    pointerEvents: imageLoader ? 'none' : 'auto'
                  }}
                >
                  Copy Banner → Avatar
                </Button>

                <Button
                  onClick={() => uploadProfileImage('banner')}
                  sx={{
                    mt: 1,
                    px: 4,
                    borderRadius: 4,
                    fontSize: '0.8rem',
                    background: 'rgba(235, 13, 114, 0.7)',
                    color: 'rgb(255, 255, 255)',
                    height: '35px',
                    opacity: imageLoader ? 0.6 : 1,
                    pointerEvents: imageLoader ? 'none' : 'auto'
                  }}
                >
                  Copy Avatar → Banner
                </Button>
                {imageLoader && <CircularProgress size={30} sx={{ mt: 1 }} />}
              </Box>
            </DialogContent>
          </>
        )}
      </Dialog>

      {/* Email Sent For User Avatar Bad */}
      <Dialog
        open={openEmailDialog}
        onClose={handleCloseEmail}
        fullWidth
        maxWidth='md'
        PaperProps={{
          sx: {
            height: '600px'
          }
        }}
      >
        <DialogTitle>Send Email</DialogTitle>

        <DialogContent sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <TextField fullWidth label='Email' variant='outlined' value={selectedEmail} margin='normal' disabled />
          <TextField
            fullWidth
            label='Subject'
            variant='outlined'
            value={userEmailSubject}
            onChange={e => setUserEmailSubject(e.target.value)}
            margin='normal'
          />

          <Box sx={{ flex: 1, mt: 2, mb: 2 }}>
            <ReactQuill
              theme='snow'
              value={userEmailBody}
              onChange={setUserEmailBody}
              placeholder='Write your email here...'
              style={{
                height: '230px'
              }}
            />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleCloseEmail} color='secondary' disabled={sending}>
            Cancel
          </Button>
          <Button
            onClick={sendImageEmail}
            variant='contained'
            color='primary'
            disabled={sending || !userEmailSubject.trim() || !userEmailBody.trim() || userEmailBody === '<p><br></p>'}
          >
            {sending ? 'Sending...' : 'Send'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View User Details */}
      {userView && <DetailView userID={user_id!} onClose={() => setUserView(false)} />}

      {/* View History Of User*/}
      <HistoryViewHandle open={openHistory} setOpen={setOpenHistory} profileId={profileId} />

      {/* Edit User Dialog */}
      <Dialog open={openEditDialog} onClose={handleEditDialogClose}>
        <DialogTitle>Edit User</DialogTitle>
        <DialogContent dividers>
          <TextField
            margin='dense'
            name='username'
            label='Username'
            type='text'
            fullWidth
            variant='outlined'
            value={editFormData.username}
            onChange={handleEditFormChange}
            sx={{ mb: 2 }}
          />
          <TextField
            margin='dense'
            name='email'
            label='Email'
            type='email'
            fullWidth
            variant='outlined'
            value={editFormData.email || ''}
            onChange={handleEditFormChange}
            sx={{ mb: 2 }}
          />
          <TextField
            margin='dense'
            name='phoneNumber'
            label='Phone Number'
            type='text'
            fullWidth
            variant='outlined'
            value={editFormData.phoneNumber || ''}
            onChange={handleEditFormChange}
            sx={{ mb: 2 }}
          />
          <TextField
            margin='dense'
            name='name'
            label='Name'
            type='text'
            fullWidth
            variant='outlined'
            value={editFormData.name || ''}
            onChange={handleEditFormChange}
            sx={{ mb: 2 }}
          />
          <TextField
            margin='dense'
            name='partnerName'
            label='Partner Name'
            type='text'
            fullWidth
            variant='outlined'
            value={editFormData.partnerName || ''}
            onChange={handleEditFormChange}
            sx={{ mb: 2 }}
            placeholder='Enter partner name'
          />
          <TextField
            margin='dense'
            name='birthdate'
            label='Birthdate'
            type='date'
            fullWidth
            variant='outlined'
            value={editFormData.birthdate}
            onChange={handleEditFormChange}
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 2 }}
            placeholder='YYYY-MM-DD'
          />
          <TextField
            margin='dense'
            name='age'
            label='Age'
            type='number'
            fullWidth
            variant='outlined'
            value={editFormData.age || ''}
            onChange={handleAgeChange}
            inputProps={{ min: 0 }}
            sx={{ mb: 2 }}
            placeholder='Enter age'
          />
          <FormControl fullWidth margin='dense' sx={{ mb: 2 }}>
            <InputLabel id='account-type-label'>Account Type</InputLabel>
            <Select
              labelId='account-type-label'
              id='AccountType'
              name='AccountType'
              value={editFormData.AccountType}
              label='Account Type'
              onChange={handleAccountTypeChange}
              variant='outlined'
            >
              <MenuItem value='Male'>Male</MenuItem>
              <MenuItem value='Female'>Female</MenuItem>
              <MenuItem value='Couple'>Couple</MenuItem>
              <MenuItem value='Man'>Man</MenuItem>
              <MenuItem value='Women'>Women</MenuItem>
            </Select>
          </FormControl>
          <TextField
            margin='dense'
            name='password'
            label='Password'
            // type={showPassword ? 'text' : 'password'}
            type='password'
            fullWidth
            variant='outlined'
            value={editFormData.password}
            onChange={handleEditFormChange}
            sx={{ mb: 2 }}
            disabled
            // InputProps={{
            //   endAdornment: (
            //     <InputAdornment position='end'>
            //       <IconButton onClick={handleClickShowPassword} onMouseDown={handleMouseDownPassword} edge='end'>
            //         {showPassword ? <VisibilityOff /> : <Visibility />}
            //       </IconButton>
            //     </InputAdornment>
            //   )
            // }}
          />
          <TextField
            margin='dense'
            name='location'
            label='Location'
            type='text'
            fullWidth
            variant='outlined'
            value={editFormData.location}
            onChange={handleEditFormChange}
            onFocus={() => setOpenCity(true)}
            onBlur={() => setTimeout(() => setOpenCity(false), 200)}
            sx={{ mb: 2 }}
          />
          {cityLoading && <Typography variant='body2'>Loading cities...</Typography>}
          {openCity && cityOption.length > 0 && (
            <div style={{ border: '1px solid #ccc', maxHeight: '150px', overflowY: 'auto' }}>
              {cityOption.map((city, index) => (
                <div
                  key={index}
                  style={{ padding: '8px', cursor: 'pointer' }}
                  onClick={() => {
                    setEditFormData(prev => ({ ...prev, location: city.City }))
                    setCityInput(city.City)
                    setOpenCity(false)
                  }}
                >
                  {city.City}
                </div>
              ))}
            </div>
          )}
        </DialogContent>
        <DialogActions style={{ paddingTop: '20px' }}>
          <Button onClick={handleEditDialogClose} color='error'>
            Cancel
          </Button>
          <Button onClick={handleEditSubmit} color='primary' disabled={isSubmitting}>
            {isSubmitting ? <CircularProgress size={24} /> : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
