'use client'
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react'

import {
  Box,
  CardContent,
  Card,
  Chip,
  Dialog,
  Divider,
  Grid,
  Typography,
  Button,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  Autocomplete,
  CircularProgress,
  Avatar,
  Tooltip,
  SelectChangeEvent,
  Checkbox,
  FormControlLabel
} from '@mui/material'
import { DataGrid, GridCloseIcon } from '@mui/x-data-grid'
import { Email, Delete, FileDownload, DeleteForever, EmailSharp, MoreVert } from '@mui/icons-material'
import { IconButton } from '@mui/material'
import * as Papa from 'papaparse'
import { jsPDF } from 'jspdf'
import 'jspdf-autotable'
import { useTheme } from '@mui/material/styles'
import dynamic from 'next/dynamic'

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false })
import 'react-quill/dist/quill.snow.css'
import axios from 'axios'
import Swal from 'sweetalert2'
import { toast } from 'react-toastify'
import OptionMenu from '@/@core/components/option-menu'
import HistoryViewHandle from '../../advertiser/view/history'
import DetailViewUser from '../../advertiser/view/detail'
import { jwtDecode } from 'jwt-decode'
import DeleteIcon from '@mui/icons-material/Delete'

export interface DetailViewHandle {
  open: (id: string) => void
}

interface RefreshAction {
  refresh: () => void
}

interface Attendee {
  Avatar: string
  Email: string
  Name: string
  Phone: string
  Price: number | string
  ProfileId: string
  TicketType: string
  Username: string
  TicketId: string
}

interface CompanyType {
  company_name: string
  company_address: string
  company_phone: string
  company_url: string
}

interface AdvertiserType {
  first_name: string
  last_name: string
  email: string
  phone: string
  status: string
  companies: CompanyType
  Images: any
  EndTime: string
  StartTime: string
  EmailDescription: string
  Description: string
  Category: string
  Venue: string
  Name: string
  CoverImageUrl: string
}

interface OfferType {
  name: string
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

type CityType = {
  City: string
}

const DetailView = forwardRef<DetailViewHandle, RefreshAction>((props, ref) => {
  const theme = useTheme()
  const isDarkMode = theme.palette.mode === 'dark'
  const { refresh } = props
  const [open, setOpen] = useState(false)
  const [rsvpLoading, setRsvpLoading] = useState(true)
  const [attLoading, setAttLoading] = useState(false)
  const [event, setEvent] = useState<AdvertiserType | undefined>(undefined)
  const [rsvp, setRSVP] = useState<any[]>([])
  const [attendees, setAttendees] = useState<any[]>([])
  const [tickets, setTickets] = useState<Array<any>>([])
  const [eventId, setEventId] = useState('')
  const [attendeeUserProfiles, setAttendeeProfiles] = useState<any[]>([])
  const [rsvpUserProfiles, setRsvpUserProfiles] = useState<any[]>([])
  const [openDialog, setOpenDialog] = useState(false)
  const [emailSubject, setEmailSubject] = useState('')
  const [emailBody, setEmailBody] = useState('')
  const [rsvpSearchTerm, setRsvpSearchTerm] = useState<string>('')
  const [attendeeSearchTerm, setAttendeeSearchTerm] = useState<string>('')
  const [page, setPage] = useState(1)
  const [selectedRsvpProfile, setSelectedRsvpProfile] = useState<any>(null)
  const [selectedAttendeeProfile, setSelectedAttendeeProfile] = useState<any>(null)
  const [selectedEmail, setSelectedEmail] = useState<any>(null)
  const [emailType, setEmailType] = useState<any>(null)
  const [category, setCategory] = useState<any>(null)
  const [ticketSelectModal, setTicketSelectModal] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<any>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [openTicketModal, setTicketModal] = useState(false)
  const [addAttendeeModal, setAddAttendeeModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [openPopOver, setOpenPopOver] = useState(false)
  const [phone, setPhone] = useState('')
  const [advertiser, setAdvertiser] = useState<any>({})
  const [imageLoader, setImageLoader] = useState(false)
  const [popData, setPopData] = useState<any>(null)

  const [openEmailDialog, setOpenEmailDialog] = useState(false)
  const [selectedUserEmail, setSelecteUserdEmail] = useState('')
  const [userEmailSubject, setUserEmailSubject] = useState('')
  const [userEmailBody, setUserEmailBody] = useState('')
  const [sending, setSending] = useState(false)

  const [user_id, setUser_id] = useState<string | null>(null)
  const [userView, setUserView] = useState(false)

  const [profileId, setProfileId] = useState('')
  const [openHistory, setOpenHistory] = useState(false)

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
  const [attendeeLoader, setAttendeeLoader] = useState(false)

  const [options, setOptions] = useState<any[]>([])
  const [inputValue, setInputValue] = useState('')

  const [loadingTicketId, setLoadingTicketId] = useState<string | null>(null)

  const [rsvpOnlyNoAvatar, setRsvpOnlyNoAvatar] = useState(false)
  const [openNoAvatarDialog, setOpenNoAvatarDialog] = useState(false)
  const [noAvatarSending, setNoAvatarSending] = useState(false)
  const [pendingRecipients, setPendingRecipients] = useState<string[] | null>(null)

  useEffect(() => {
    const fetchUsers = async () => {
      if (!inputValue) {
        setOptions([])
        return
      }

      setLoading(true)
      try {
        const res = await fetch(`/api/admin/events/usernames?search=${encodeURIComponent(inputValue)}`)
        const data = await res.json()
        setOptions(data.profiles || [])
      } catch (error) {
        console.error('Error fetching users:', error)
        setOptions([])
      } finally {
        setLoading(false)
      }
    }

    const delayDebounce = setTimeout(fetchUsers, 500)

    return () => clearTimeout(delayDebounce)
  }, [inputValue])

  const handleOpenDialog = (type: any, category: any) => {
    setEmailType(type)
    setOpenDialog(true)
    setCategory(category)
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setEmailSubject('')
    setEmailBody('')
  }

  const handleSendEmail = async () => {
    if (pendingRecipients && pendingRecipients?.length > 0) {
      await handleSend(pendingRecipients)
      setPendingRecipients(null)
      return
    }

    if (emailType == 'single') {
      handleSendSigleUser(selectedEmail)
    } else if (category == 'rsvp') {
      await handleSend(rsvp)
    } else if (category == 'attendee') {
      await handleSend(attendees)
    }
  }

  const handleSendSigleUser = async (email: any): Promise<void> => {
    setLoading(true)
    try {
      const response = await axios.post('/api/admin/email/test', {
        email: email || selectedEmail,
        subject: emailSubject,
        htmlBody: emailBody
      })
      toast.success('Emails sent successfully!')
    } catch (error: any) {
      console.error('Error sending bulk email:', error)
      toast.error('Failed to send emails.')
    } finally {
      setLoading(false)
      setOpenDialog(false)
      setEmailSubject('')
    }
  }

  const handleSend = async (recipients: any): Promise<void> => {
    setLoading(true)
    try {
      const response = await axios.post('/api/admin/events/rsvp/email', {
        recipients,
        subject: emailSubject,
        htmlBody: emailBody
      })
      toast.success('Emails sent successfully!')
    } catch (error: any) {
      console.error('Error sending bulk email:', error)
      toast.success('Failed to send emails.')
    } finally {
      setLoading(false)
      setOpenDialog(false)
      setEmailSubject('')
    }
  }

  useImperativeHandle(ref, () => ({
    open: id => {
      setOpen(true)
      fetchData(id)
      setEventId(id)

      fetchUserProfiles(rsvpSearchTerm, page, 'rsvp')
      fetchUserProfiles(rsvpSearchTerm, page, 'attendee')
    }
  }))

  const fetchData = async (eventId: string) => {
    try {
      const response = await fetch(`/api/admin/events?id=${eventId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      const { event, rsvp, attendees, tickets } = await response.json()

      setEvent(event)
      setRSVP(rsvp || [])
      setAttendees(attendees || [])
      console.log("attendees", attendees)
      setTickets(tickets || [])
      setEmailBody(event?.EmailDescription)
      setRsvpLoading(false)
    } catch (error) {
      console.error('Error fetching attendees:', error)
    } finally {
      setRsvpLoading(false)
      setAttLoading(false)
    }
  }

  const handleRemoveRSVP = async (profileId: string) => {
    try {
      const response = await fetch(`/api/admin/events/rsvp?profileId=${profileId}&id=${eventId}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        console.error('Failed to remove RSVP:', response.statusText)
        return
      }
      setRSVP(prevRSVP => prevRSVP.filter(user => user.ProfileId !== profileId))
      toast.success('RSVP removed successfully')
    } catch (error: any) {
      toast.error('Error removing RSVP:', error.message)
    }
  }

  const handleAddRSVP = async (event: React.MouseEvent<HTMLButtonElement>) => {
    try {
      event.preventDefault()

      const profileId = selectedRsvpProfile.Id
      const response = await fetch(`/api/admin/events/rsvp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ eventId, profileId })
      })

      if (!response.ok) {
        console.error('Failed to add RSVP:', response.statusText)
        return
      }
      setRSVP(prevRSVP => [
        ...prevRSVP,
        {
          ProfileId: selectedRsvpProfile.Id,
          Username: selectedRsvpProfile.Username,
          Email: selectedRsvpProfile.Email
        }
      ])
      toast.success('RSVP added successfully')
      setSelectedRsvpProfile([])
    } catch (error: any) {
      console.error('Error adding RSVP:', error.message)
    }
  }

  const handleAddAttendees = async (event: React.MouseEvent<HTMLButtonElement>) => {
    try {
      if (tickets.length == 0) {
        alert('Please add ticket first')
        return
      } else {
        event.preventDefault()
        setTicketSelectModal(true)
      }
    } catch (error: any) {
      console.error('Error adding attendee:', error.message)
    }
  }

  const handleExportCSV = () => {
    if (rsvp.length === 0) {
      alert('No RSVP data available to export.')
      return
    }

    const csvData = rsvp.map(entry => ({
      ProfileId: entry.ProfileId,
      Name: entry.Name,
      Email: entry.Email,
      RSVPStatus: entry.RSVPStatus
    }))

    const csvContent = Papa.unparse(csvData)
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)

    link.setAttribute('href', url)
    link.setAttribute('download', 'RSVP_List.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleExportPDF = () => {
    if (rsvp.length === 0) {
      alert('No RSVP data available to export.')
      return
    }

    const doc: any = new jsPDF()
    const tableColumnHeaders = ['Profile ID', 'Name', 'Email', 'RSVP Status']
    const tableRows = rsvp.map(entry => [entry.ProfileId, entry.Username, entry.Email, entry.RSVPStatus])

    doc.text('RSVP List', 14, 15)

    // Add table
    // doc.autoTable({
    //   head: [tableColumnHeaders],
    //   body: tableRows,
    //   startY: 20,
    // });

    // Save the PDF
    doc.save('RSVP_List.pdf')
  }

  const handleExportCSVAtten = () => {
    if (attendees.length === 0) {
      alert('No RSVP data available to export.')
      return
    }

    const csvData = attendees.map(entry => ({
      ProfileId: entry.ProfileId,
      Name: entry.Name,
      Email: entry.Email,
      FirstName: entry.FirstName,
      LastName: entry.LastName,
      TicketType: entry.TicketType,
      RSVPStatus: entry.RSVPStatus
    }))

    // Convert to CSV and trigger download
    const csvContent = Papa.unparse(csvData)
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)

    link.setAttribute('href', url)
    link.setAttribute('download', 'Attendees_List.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleExportPDFAtten = () => {
    if (attendees.length === 0) {
      alert('No RSVP data available to export.')
      return
    }

    const doc: any = new jsPDF()
    const tableColumnHeaders = ['Profile ID', 'Name', 'Email', 'Attendees Status']
    const tableRows = attendees.map(entry => [entry.ProfileId, entry.Username, entry.Email, entry.RSVPStatus])

    // Add a title
    doc.text('Attendees List', 14, 15)

    // Add table
    doc.autoTable({
      head: [tableColumnHeaders],
      body: tableRows,
      startY: 20
    })

    // Save the PDF
    doc.save('Attendees_List.pdf')
  }

  const deleteAttendee = async (row: any) => {
    try {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to remove this attendee?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, remove',
        cancelButtonText: 'Cancel'
      })

      if (result.isConfirmed) {
        const response = await fetch(
          `/api/admin/events/attendee?ticketPackageId=${row.TicketId}&profileId=${row.ProfileId}`,
          {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json'
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data?.error || 'Failed to remove attendee')
        }

        Swal.fire('Removed!', 'Attendee has been removed successfully.', 'success')

        if (refresh) refresh()
        if (eventId) fetchData(eventId)
      }
    } catch (error) {
      console.error('Error removing attendee:', error)
      Swal.fire('Error!', 'Failed to remove attendee.', 'error')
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
          body: JSON.stringify({ id: id })
        })
        const data = await phoneResponse.json()
        if (data.status == 200) {
          setPhone(data.phone)
        }

        const response = await fetch(`/api/admin/user?id=${id}`)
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
      }
    } catch (error) {
      console.error(`Error saving ${type}:`, error)
      toast.error(`Failed to update ${type}. Please try again.`)
    } finally {
      setImageLoader(false)
    }
  }

  const handleOpenImageEmail = (email: string) => {
    if (email) {
      setOpenEmailDialog(true)
      setSelecteUserdEmail(email)
    }
  }

  const handleCloseEmail = () => {
    if (sending) return
    setSelecteUserdEmail('')
    setUserEmailSubject('')
    setUserEmailBody('')
    setOpenEmailDialog(false)
  }

  const validateEmailForm = () => {
    if (!selectedUserEmail) {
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
        selectedUserEmail,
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

  const editUser = (userId: string, type: 'attendee' | 'rsvp') => {
    const list = type === 'attendee' ? attendees : rsvp
    const userToEdit = list.find(user => user?.ProfileId === userId)

    if (!userToEdit) {
      toast.error('User not found for editing.', { autoClose: 2000, type: 'error' })
      return
    }

    setEditingUser(userToEdit)
    setEditFormData({
      email: userToEdit.Email,
      username: userToEdit.Username,
      phoneNumber: userToEdit.Phone || '',
      location: userToEdit.Location || '',
      password: userToEdit.Password,
      AccountType: userToEdit.AccountType || '',
      birthdate: userToEdit.DateOfBirth ? new Date(userToEdit.DateOfBirth).toISOString().split('T')[0] : '',
      age: userToEdit.Age || '',
      partnerName: userToEdit.PartnerName === 'none' ? '' : userToEdit.PartnerName || '',
      name: userToEdit.FirstName || ''
    })
    setCityInput(userToEdit.Location || '')
    setOpenEditDialog(true)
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
          Email: editFormData.email || editingUser?.Email,
          Phone: editFormData.phoneNumber || editingUser?.Phone,
          Username: editFormData.username || editingUser?.Username,
          Location: editFormData.location || editingUser?.Location,
          Age: editFormData.age || editingUser?.Age,
          userName: editFormData.name || editingUser?.FirstName,
          Password: editFormData.password || editingUser?.Password,
          AccountType: editFormData.AccountType || editingUser?.AccountType,
          DateOfBirth: editFormData.birthdate || editingUser?.DateOfBirth,
          PartnerName: editFormData.partnerName === '' ? 'none' : editingUser?.PartnerName
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update user.')
      }

      toast.success('User updated successfully!', { autoClose: 3000, type: 'success' })
      handleEditDialogClose()
    } catch (error: any) {
      toast.error(`Error updating user: ${error.message}`, { autoClose: 3000, type: 'error' })
      console.error('Error updating user:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function deleteUser(user: any) {
    try {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: `Do you want to delete ${user?.Username}?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
      })

      if (result.isConfirmed) {
        const response = await fetch(
          `/api/admin/events/attendee?ticketPackageId=${user.TicketId}&profileId=${user?.ProfileId}`,
          {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json'
            }
          }
        )

        const data = await response.json()

        if (data) {
          const apiUrl = `/api/admin/user?id=${user?.ProfileId}`

          const response = await fetch(apiUrl, {
            method: 'DELETE'
          })

          if (!response.ok) {
            throw new Error(`Failed to delete user with ID ${user?.ProfileId}`)
          }

          const responseData = await response.json()

          Swal.fire('Deleted!', `${user?.ProfileId} has been deleted.`, 'success')
        }
      } else {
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
      } else {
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

  const handleDeleteTicket = async (ticket: any) => {
    if (!ticket) {
      toast.error('Ticket id missing. Cannot delete.')
      return
    }

    const confirmDelete = window.confirm('Are you sure you want to delete this ticket?')
    if (!confirmDelete) return

    try {
      setLoadingTicketId(ticket)

      const url = `/api/admin/events/ticket/delete?ticketId=${encodeURIComponent(ticket)}`

      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      const data = await response.json().catch(() => ({}))

      if (response.ok) {
        // setTickets(prev => prev.filter(t => (t.TicketPackageId || t.TicketId) !== ticket))
        toast.success('Ticket deleted successfully!')
        fetchData(eventId)
        setRsvpLoading(true)
      } else {
        toast.error(data?.error || 'Failed to delete ticket.')
        console.error('Delete ticket failed', data)
      }
    } catch (error) {
      console.error('Error deleting ticket:', error)
      toast.error('Something went wrong while deleting.')
    } finally {
      setLoadingTicketId(null)
    }
  }

  const handleEditTicket = async (ticket: any) => {
    const ticketId = ticket?.TicketPackageId || ticket?.TicketId

    if (!ticketId) {
      toast.error('Ticket id missing. Cannot update.')
      return
    }

    if (ticket?.tempPrice == null || ticket?.tempQuantity == null) {
      toast.error('Please enter valid price and quantity.')
      return
    }

    try {
      const response = await fetch('/api/admin/events/ticket/edit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ticketId: ticketId,
          price: Number(ticket.tempPrice),
          quantity: Number(ticket.tempQuantity)
        })
      })

      const data = await response.json().catch(() => ({}))

      if (response.ok) {
        setRsvpLoading(true)
        fetchData(eventId)
        toast.success('Ticket updated successfully!')
      } else {
        toast.error(data?.error || 'Failed to update ticket.')
        console.error('Edit ticket failed', data)
      }
    } catch (error) {
      console.error('Error updating ticket:', error)
      toast.error('Something went wrong while updating.')
    }
  }

  const getNoAvatarUsers = () => {
    return (rsvp || []).filter(u => !u.Avatar || u.Avatar === null || u.Avatar === '')
  }

  const handleOpenNoAvatarDialog = () => {
    setOpenNoAvatarDialog(true)
  }

  const handleSendFromNoAvatarDialog = async () => {
    const users = getNoAvatarUsers()
    const emails = users.map(u => u.Email).filter(Boolean)

    if (emails.length === 0) {
      toast.info('No RSVP users without avatar.')
      return
    }

    setPendingRecipients(emails)
    setCategory('rsvp')
    setEmailType('multiple')
    setOpenNoAvatarDialog(false)
    setOpenDialog(true)
  }

  const rsvpColumns = [
    {
      field: 'Avatar',
      headerName: 'Avatar',
      renderCell: (params: any) => (
        <Tooltip title={params.row.username} arrow>
          <Avatar
            alt={params.row.username}
            src={params.value}
            sx={{ width: 40, height: 40, cursor: 'pointer' }}
            onClick={() => handleViewImageUser(params.row.ProfileId)}
          >
            {params.row.username?.[0]}
          </Avatar>
        </Tooltip>
      )
    },
    { field: 'Username', headerName: 'Name', flex: 1 },
    {
      field: 'Email',
      headerName: 'Email',
      flex: 1.2,
      renderCell: (params: any) => (
        <a href={`mailto:${params.value}`} style={{ color: '#1976d2', textDecoration: 'underline', cursor: 'pointer' }}>
          {params.value}
        </a>
      )
    },
    {
      field: 'Phone',
      headerName: 'Phone',
      flex: 1.2,
      renderCell: (params: any) => (
        <a href={`tel:${params.value}`} style={{ color: '#1976d2', textDecoration: 'underline', cursor: 'pointer' }}>
          {params.value}
        </a>
      )
    },
    {
      field: 'Actions',
      headerName: '',
      flex: 0.6,
      sortable: false,
      renderCell: (params: any) => (
        <div className='flex items-center gap-1'>
          <Tooltip title='Send Email' arrow>
            <IconButton
              color='primary'
              aria-label='send-email'
              onClick={() => {
                handleOpenDialog('single', 'test')
                setSelectedEmail(params?.row?.Email)
              }}
            >
              <Email />
            </IconButton>
          </Tooltip>

          <Tooltip title='Remove Attendee' arrow>
            <IconButton color='error' aria-label='remove-rsvp' onClick={() => handleRemoveRSVP(params.row.ProfileId)}>
              <DeleteForever />
            </IconButton>
          </Tooltip>

          <OptionMenu
            iconButtonProps={{
              size: 'small',
              'aria-label': 'more-options'
            }}
            icon={<MoreVert />}
            options={[
              {
                text: 'Email User',
                menuItemProps: {
                  onClick: () => handleOpenImageEmail(params.row?.Email),
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Edit',
                menuItemProps: {
                  onClick: () => editUser(params.row.ProfileId, 'rsvp'),
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Delete User',
                menuItemProps: {
                  onClick: () => {
                    deleteUser(params.row)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Upgrade',
                menuItemProps: {
                  onClick: () => {
                    upgradeUser(params.row?.ProfileId, params.row?.Username)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Downgrade',
                menuItemProps: {
                  onClick: () => {
                    downgradeUser(params.row?.ProfileId, params.row?.Username)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'View Profile',
                menuItemProps: {
                  onClick: () => handleViewUser(params.row.ProfileId),
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'History',
                menuItemProps: {
                  onClick: () => {
                    setOpenHistory(true)
                    setProfileId(params.row.ProfileId)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Impersonate',
                menuItemProps: {
                  onClick: () => handleImpersonateClick(params.row.Email),
                  className: 'flex items-center gap-2'
                }
              }
            ]}
          />
        </div>
      )
    }
  ]

  const attendeeColumns = [
    {
      field: 'Avatar',
      headerName: 'Avatar',
      renderCell: (params: any) => (
        <Avatar
          alt={params.row.username}
          src={params.value}
          sx={{ width: 40, height: 40 }}
          style={{ cursor: 'pointer' }}
          onClick={() => {
            handleViewImageUser(params.row.ProfileId)
          }}
        >
          {params.row.username?.[0]}
        </Avatar>
      )
    },
    { field: 'Username', headerName: 'Name', flex: 1 },
    {
      field: 'Email',
      headerName: 'Email',
      flex: 1.2,
      renderCell: (params: any) => (
        <a href={`mailto:${params.value}`} style={{ color: '#1976d2', textDecoration: 'underline', cursor: 'pointer' }}>
          {params.value}
        </a>
      )
    },
    {
      field: 'Phone',
      headerName: 'Phone',
      flex: 1.2,
      renderCell: (params: any) => (
        <a href={`tel:${params.value}`} style={{ color: '#1976d2', textDecoration: 'underline', cursor: 'pointer' }}>
          {params.value}
        </a>
      )
    },
    { field: 'TicketType', headerName: 'TicketType', flex: 1 },
    { field: 'Price', headerName: 'Price', flex: 0.5 },

    {
      field: 'Actions',
      headerName: '',
      flex: 0.6,
      sortable: false,
      renderCell: (params: any) => (
        <div className='flex items-center gap-1'>
          <Tooltip title='Send Email' arrow>
            <IconButton
              color='primary'
              onClick={() => {
                handleOpenDialog('single', 'test'), setSelectedEmail(params?.row?.Email)
              }}
            >
              <Email />
            </IconButton>
          </Tooltip>

          <Tooltip title='Remove Attendee' arrow>
            <IconButton color='error' aria-label='remove-attendee' onClick={() => deleteAttendee(params.row)}>
              <DeleteForever />
            </IconButton>
          </Tooltip>

          <OptionMenu
            iconButtonProps={{
              size: 'small',
              'aria-label': 'more-options'
            }}
            icon={<MoreVert />}
            options={[
              {
                text: 'Email User',
                menuItemProps: {
                  onClick: () => handleOpenImageEmail(params.row?.Email),
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Edit',
                menuItemProps: {
                  onClick: () => editUser(params.row.ProfileId, 'attendee'),
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Delete User',
                menuItemProps: {
                  onClick: () => {
                    deleteUser(params.row)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Upgrade',
                menuItemProps: {
                  onClick: () => {
                    upgradeUser(params.row?.ProfileId, params.row?.Username)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Downgrade',
                menuItemProps: {
                  onClick: () => {
                    downgradeUser(params.row?.ProfileId, params.row?.Username)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'View Profile',
                menuItemProps: {
                  onClick: () => handleViewUser(params.row.ProfileId),
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'History',
                menuItemProps: {
                  onClick: () => {
                    setOpenHistory(true)
                    setProfileId(params.row.ProfileId)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Impersonate',
                menuItemProps: {
                  onClick: () => handleImpersonateClick(params.row.Email),
                  className: 'flex items-center gap-2'
                }
              }
            ]}
          />
        </div>
      )
    }
  ]

  const fetchUserProfiles = async (search: string, page: number, flag: string) => {
    try {
      if (flag === 'rsvp') {
        setRsvpLoading(true)
      } else {
        setAttLoading(true)
      }
      const response = await fetch(`/api/admin/user?search=${search}&page=${page}&size=100&type=Username`)
      if (!response.ok) {
        console.error('Failed to fetch user profiles:', response.statusText)
        return
      }
      const data: any = await response.json()

      if (page === 1) {
        if (flag === 'rsvp') {
          setRsvpUserProfiles(data?.profiles || [])
        } else {
          setAttendeeProfiles(data?.profiles || [])
        }
      } else {
        if (flag === 'rsvp') {
          setRsvpUserProfiles((prevProfiles: any) => {
            return [...prevProfiles, ...(data?.profiles || [])]
          })
        } else {
          setAttendeeProfiles((prevProfiles: any) => {
            return [...prevProfiles, ...(data?.profiles || [])]
          })
        }
      }
    } catch (error) {
      console.error('Error fetching user profiles:', error)
    } finally {
      setAttLoading(false)
      setRsvpLoading(false)
    }
  }

  useEffect(() => {
    fetchUserProfiles(rsvpSearchTerm, page, 'rsvp')
  }, [rsvpSearchTerm, page])

  useEffect(() => {
    fetchUserProfiles(attendeeSearchTerm, page, 'attendee')
  }, [attendeeSearchTerm, page])

  const [formData, setFormData] = useState({
    ticketName: '',
    ticketType: '',
    price: '',
    quantity: '',
    eventId: ''
  })

  useEffect(() => {
    if (eventId) {
      setFormData(prevFormData => ({
        ...prevFormData,
        eventId: eventId
      }))
    }
  }, [eventId])

  const handleOpenTicketModal = () => setTicketModal(true)
  const handleTicketModalClose = () => setTicketModal(false)

  // Handle form field changes
  const handleChange = (e: any) => {
    const { name, value } = e.target
    setFormData(prevData => ({ ...prevData, [name]: value }))
  }

  // Handle form submission
  const handleSubmitTicket = async () => {
    try {
      const response = await fetch('/api/admin/events/ticket', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      fetchData(eventId)
      setRsvpLoading(true)

      // Add the new ticket to the tickets array
      const newTicket = {
        Name: formData.ticketName,
        Type: formData.ticketType,
        Price: parseFloat(formData.price),
        Quantity: parseInt(formData.quantity),
        Description: '' // Add description if you have it in formData
      }

      setTickets(prevTickets => [...prevTickets, newTicket])

      // Reset form and close modal
      setFormData({
        ticketName: '',
        ticketType: '',
        price: '',
        quantity: '',
        eventId: eventId || '' // Preserve the eventId
      })
      handleTicketModalClose()
    } catch (error) {
      console.error('Error creating ticket:', error)
      // Optionally show error toast/alert here
    }
  }

  const handleTicketSelect = async () => {
    setAttendeeLoader(true)
    try {
      const response = await fetch(`/api/admin/events/attendee`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          profileId: selectedUser.Id,
          ticketPackageId: selectedTicket.TicketPackageId
        })
      })

      if (!response.ok) {
        console.error('Failed to add attendee:', response.statusText)
        return
      }

      setAttendees(prevAttendees => [
        ...prevAttendees,
        {
          ProfileId: selectedUser.Id,
          Username: selectedUser.Username,
          Email: selectedUser.Email,
          TicketType: selectedTicket.Type,
          Price: selectedTicket.Price,
          TicketId: selectedTicket.TicketPackageId
        }
      ])

      setAddAttendeeModal(false)
      setSelectedUser(null)
      setSelectedTicket(null)
      toast.success('Attendee added successfully')
    } catch (error: any) {
      console.error('Error adding attendee:', error.message)
    } finally {
      setAttendeeLoader(false)
    }
  }

  const displayedRsvp = (rsvp || [])
    .filter(u => {
      if (!rsvpOnlyNoAvatar) return true
      return !u.Avatar || u.Avatar === null || u.Avatar === ''
    })
    .map((attendee, index) => ({
      ...attendee,
      rowId: `${attendee.ProfileId}-${attendee.TicketType || index}`
    }))

  const attendeesWithRowId = (attendees || []).map((attendee, index) => ({
    ...attendee,
    rowId: `${attendee.ProfileId}-${attendee.TicketType || index}`
  }))

  // if (rsvpLoading) {
  //   return (
  //     <>

  //     </>
  //   )
  // }

  return (
    <>
      <Dialog
        open={open}
        scroll='paper'
        onClose={() => {
          setEvent(undefined)
          setOpen(false)
        }}
        maxWidth='xl'
        fullWidth
        aria-labelledby='event-dialog-title'
      >
        {rsvpLoading ? (
          <>
            <div className='flex justify-center items-center py-10'>
              <CircularProgress size={40} />
            </div>
          </>
        ) : (
          <>
            <Grid container className='scrollbar-custom overflow-y-auto p-6'>
              <Grid item lg={12} md={12}>
                {event && (
                  <CardContent className='flex flex-col gap-6'>
                    <Grid container spacing={4}>
                      {/* Left side: Event Image, Title, RSVP, and Attendees */}
                      <Grid item lg={5} md={5} xs={12} className='flex flex-col items-center'>
                        <div className='flex flex-col gap-6 items-center'>
                          <img
                            src={event?.CoverImageUrl || '/images/default-event.png'}
                            alt='event-cover'
                            className='w-full rounded-lg shadow-lg'
                          />
                          <Typography variant='h4' className='font-semibold mt-4'>
                            {event?.Name}
                          </Typography>
                          <Typography variant='body1' color='text.secondary' className='text-center'>
                            {event?.Venue}
                          </Typography>
                          <Chip
                            label={event?.Category}
                            color='primary'
                            size='small'
                            variant='outlined'
                            className='mt-2'
                          />

                          <div className='flex flex-col gap-4'>
                            <Typography variant='h6' className='font-medium'>
                              Images
                            </Typography>
                            <Grid container spacing={2}>
                              {event?.Images?.map((image: any, index: number) => (
                                <Grid item xs={4} key={index}>
                                  <img
                                    src={image}
                                    alt={`event-image-${index}`}
                                    className='w-full h-auto rounded-lg shadow-sm'
                                  />
                                </Grid>
                              ))}
                            </Grid>
                          </div>

                          {/* Ticket Section */}
                          <div className='w-full mt-6'>
                            <Typography variant='h6' className='font-medium mb-4'>
                              Tickets
                            </Typography>
                            {/* Create Ticket Button */}
                            <Button
                              variant='contained'
                              color='primary'
                              onClick={handleOpenTicketModal}
                              className='mb-4'
                            >
                              Create Ticket
                            </Button>

                            <Grid container spacing={3}>
                              {tickets?.length > 0 ? (
                                tickets?.map((ticket, index) => (
                                  <Grid item xs={12} sm={12} md={6} key={index}>
                                    <Card className='shadow-lg hover:shadow-2xl transition-shadow duration-300'>
                                      <CardContent className='flex flex-col gap-4'>
                                        <Box
                                          sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center'
                                          }}
                                        >
                                          <Typography variant='h6' className='font-semibold'>
                                            {ticket?.Name}
                                          </Typography>
                                          <IconButton
                                            color='error'
                                            size='small'
                                            onClick={() => handleDeleteTicket(ticket ? ticket?.TicketPackageId : '')}
                                            disabled={loadingTicketId !== null}
                                            aria-busy={loadingTicketId === ticket?.TicketPackageId}
                                            aria-label='delete ticket'
                                          >
                                            {loadingTicketId === ticket?.TicketPackageId ? (
                                              <CircularProgress size={18} thickness={5} />
                                            ) : (
                                              <DeleteIcon fontSize='small' />
                                            )}
                                          </IconButton>
                                        </Box>
                                        <Typography variant='body2' color='text.secondary'>
                                          Type: {ticket.Type}
                                        </Typography>
                                        <Typography variant='body2' color='text.secondary'>
                                          Description: {ticket.Description || 'No description available'}
                                        </Typography>
                                        {ticket.isEditing ? (
                                          <>
                                            <TextField
                                              label='Price'
                                              type='number'
                                              defaultValue={ticket.Price}
                                              onChange={e => (ticket.tempPrice = parseFloat(e.target.value))}
                                              fullWidth
                                              size='small'
                                            />
                                            <TextField
                                              label='Quantity'
                                              type='number'
                                              defaultValue={ticket.Quantity}
                                              onChange={e => (ticket.tempQuantity = parseInt(e.target.value))}
                                              fullWidth
                                              size='small'
                                            />
                                          </>
                                        ) : (
                                          <>
                                            <Typography variant='body1' color='primary' className='font-medium'>
                                              Price: ${ticket.Price}
                                            </Typography>
                                            <Typography
                                              variant='body2'
                                              color={ticket.Quantity > 0 ? 'success.main' : 'error.main'}
                                            >
                                              Quantity:{' '}
                                              {ticket.Quantity > 0 ? `${ticket.Quantity} Available` : 'Sold Out'}
                                            </Typography>
                                          </>
                                        )}
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                          {ticket.isEditing ? (
                                            <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2 }}>
                                              <Button
                                                variant='contained'
                                                color='primary'
                                                onClick={() => handleEditTicket(ticket)}
                                                size='small'
                                              >
                                                Save
                                              </Button>
                                              <Button
                                                variant='outlined'
                                                onClick={() => {
                                                  ticket.isEditing = false
                                                  setTickets([...tickets])
                                                }}
                                                size='small'
                                              >
                                                Cancel
                                              </Button>
                                            </Box>
                                          ) : (
                                            <Button
                                              variant='contained'
                                              onClick={() => {
                                                ticket.isEditing = true
                                                ticket.tempPrice = ticket.Price
                                                ticket.tempQuantity = ticket.Quantity
                                                setTickets([...tickets])
                                              }}
                                              size='small'
                                            >
                                              Edit
                                            </Button>
                                          )}
                                        </Box>
                                      </CardContent>
                                    </Card>
                                  </Grid>
                                ))
                              ) : (
                                <Typography variant='body2' color='text.secondary'>
                                  No tickets available for this event
                                </Typography>
                              )}
                            </Grid>
                          </div>
                        </div>
                      </Grid>

                      {/* Right side: Event Details and Tickets */}
                      <Grid item lg={7} md={7} xs={12}>
                        <div className='flex flex-col gap-6'>
                          <Typography variant='h5' className='font-semibold'>
                            Event Details
                          </Typography>
                          <Divider className='mb-4' />

                          <div className='flex flex-col gap-4'>
                            <Typography variant='h6' className='font-medium'>
                              Description
                            </Typography>
                            <div className='text-sm' dangerouslySetInnerHTML={{ __html: event?.Description }} />
                          </div>

                          <div className='flex flex-col gap-4'>
                            <Typography variant='h6' className='font-medium'>
                              Email Description
                            </Typography>
                            <div className='text-sm' dangerouslySetInnerHTML={{ __html: event?.EmailDescription }} />
                          </div>

                          <div className='flex items-center gap-4'>
                            <Typography className='font-medium' color='text.primary'>
                              Start Time:
                            </Typography>
                            <Typography>{new Date(event?.StartTime).toLocaleString()}</Typography>
                          </div>

                          <div className='flex items-center gap-4'>
                            <Typography className='font-medium' color='text.primary'>
                              End Time:
                            </Typography>
                            <Typography>{new Date(event?.EndTime).toLocaleString()}</Typography>
                          </div>
                        </div>
                      </Grid>
                    </Grid>

                    {/* RSVP & Attendees List */}
                    <Grid container spacing={4}>
                      <Grid item lg={12} md={12} xs={12}>
                        {/* RSVP Section */}
                        <div className='w-full mt-6'>
                          <Typography variant='h6' className='font-medium mb-2'>
                            RSVP List
                          </Typography>

                          <div className='flex gap-2 mb-3'>
                            <Button variant='outlined' startIcon={<FileDownload />} onClick={handleExportCSV}>
                              Export CSV
                            </Button>

                            <Button
                              variant='outlined'
                              startIcon={<Email />}
                              onClick={() => handleOpenDialog('multiple', 'rsvp')}
                            >
                              Send Email
                            </Button>

                            <Button
                              variant='contained'
                              color='secondary'
                              startIcon={<Email />}
                              onClick={handleOpenNoAvatarDialog}
                            >
                              Only Without Avatar
                            </Button>

                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={rsvpOnlyNoAvatar}
                                  onChange={e => setRsvpOnlyNoAvatar(e.target.checked)}
                                />
                              }
                              label='Only without avatar'
                            />
                          </div>

                          <div className='flex gap-3 mb-4'>
                            <FormControl fullWidth>
                              <Autocomplete
                                options={options}
                                getOptionLabel={(option: any) => option.Username || ''}
                                value={selectedRsvpProfile}
                                onChange={(event, newValue) => {
                                  setSelectedRsvpProfile(newValue)
                                }}
                                onInputChange={(event, newInputValue) => setInputValue(newInputValue)}
                                loading={loading}
                                renderOption={(props, option: any) => (
                                  <Box component='li' {...props} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Avatar src={option.Avatar} alt={option.Username} sx={{ width: 32, height: 32 }} />
                                    <Typography variant='body2'>{option.Username}</Typography>
                                  </Box>
                                )}
                                renderInput={params => (
                                  <TextField
                                    {...params}
                                    label='Select User Profile'
                                    InputProps={{
                                      ...params.InputProps,
                                      endAdornment: (
                                        <>
                                          {loading ? <CircularProgress color='inherit' size={20} /> : null}
                                          {params.InputProps.endAdornment}
                                        </>
                                      )
                                    }}
                                  />
                                )}
                              />
                            </FormControl>
                            <Button variant='contained' color='primary' onClick={e => handleAddRSVP(e)}>
                              Add RSVP
                            </Button>
                          </div>

                          <Box>
                            <DataGrid
                              rows={displayedRsvp}
                              columns={rsvpColumns}
                              loading={loading}
                              initialState={{
                                pagination: {
                                  paginationModel: {
                                    pageSize: 10
                                  }
                                }
                              }}
                              pageSizeOptions={[10, 20, 25]}
                              getRowId={row => row.rowId}
                              checkboxSelection={false}
                              disableRowSelectionOnClick
                            />
                          </Box>
                        </div>

                        {/* Attendees List */}
                        <div className='w-full mt-6'>
                          <div className='flex justify-between items-center mb-3'>
                            <Typography variant='h5' className='font-medium'>
                              Attendees List
                            </Typography>
                            <div className='flex gap-2'>
                              <Button variant='outlined' startIcon={<FileDownload />} onClick={handleExportCSVAtten}>
                                Export CSV
                              </Button>
                              <Button
                                variant='outlined'
                                startIcon={<Email />}
                                onClick={() => handleOpenDialog('multiple', 'attendee')}
                              >
                                Send Email
                              </Button>
                              <Button variant='contained' color='primary' onClick={() => setAddAttendeeModal(true)}>
                                Add Attendees
                              </Button>
                            </div>
                          </div>

                          <Box>
                            <DataGrid
                              rows={attendeesWithRowId}
                              columns={attendeeColumns}
                              loading={loading}
                              initialState={{
                                pagination: {
                                  paginationModel: {
                                    pageSize: 10
                                  }
                                }
                              }}
                              pageSizeOptions={[10, 20, 25]}
                              getRowId={row => row.rowId}
                              checkboxSelection={false}
                              disableRowSelectionOnClick
                            />
                          </Box>
                        </div>
                      </Grid>
                    </Grid>
                  </CardContent>
                )}
              </Grid>

              {/* Create Ticket Dialog */}
              <Dialog open={openTicketModal} onClose={handleTicketModalClose}>
                <DialogTitle>Create Ticket</DialogTitle>
                <DialogContent>
                  <TextField
                    margin='dense'
                    name='ticketName'
                    label='Ticket Name'
                    fullWidth
                    variant='outlined'
                    value={formData.ticketName}
                    onChange={handleChange}
                  />
                  <FormControl fullWidth margin='dense' variant='outlined'>
                    <InputLabel id='ticket-type-label'>Ticket Type</InputLabel>
                    <Select
                      labelId='ticket-type-label'
                      name='ticketType'
                      value={formData.ticketType}
                      onChange={handleChange}
                      label='Ticket Type'
                    >
                      <MenuItem value='Man'>Man</MenuItem>
                      <MenuItem value='Woman'>Woman</MenuItem>
                      <MenuItem value='Couple'>Couple</MenuItem>
                      <MenuItem value='Throuple'>Throuple</MenuItem>
                    </Select>
                  </FormControl>

                  <TextField
                    margin='dense'
                    name='price'
                    label='Price'
                    fullWidth
                    variant='outlined'
                    type='number'
                    value={formData.price}
                    onChange={handleChange}
                  />
                  <TextField
                    margin='dense'
                    name='quantity'
                    label='Quantity'
                    fullWidth
                    variant='outlined'
                    type='number'
                    value={formData.quantity}
                    onChange={handleChange}
                  />
                </DialogContent>
                <DialogActions>
                  <Button onClick={handleTicketModalClose} color='secondary'>
                    Cancel
                  </Button>
                  <Button onClick={handleSubmitTicket} color='primary' variant='contained'>
                    Submit
                  </Button>
                </DialogActions>
              </Dialog>

              <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth='sm'>
                <DialogTitle>Send Email</DialogTitle>
                <DialogContent>
                  <TextField
                    fullWidth
                    label='Subject'
                    variant='outlined'
                    value={emailSubject}
                    onChange={e => setEmailSubject(e.target.value)}
                    margin='normal'
                  />
                  <ReactQuill
                    theme='snow'
                    value={emailBody}
                    onChange={e => setEmailBody(e)}
                    placeholder='Write your email here...'
                  />
                </DialogContent>
                <DialogActions>
                  <Button onClick={handleCloseDialog} color='secondary'>
                    Cancel
                  </Button>
                  <Button onClick={handleSendEmail} variant='contained' color='primary'>
                    Send
                  </Button>
                </DialogActions>
              </Dialog>

              <Dialog open={ticketSelectModal} onClose={() => setTicketSelectModal(false)}>
                <DialogTitle>Select Ticket</DialogTitle>
                <DialogContent>
                  <FormControl fullWidth margin='dense'>
                    <InputLabel id='ticket-select-label'>Select Ticket Type</InputLabel>
                    <Select
                      labelId='ticket-select-label'
                      value={selectedTicket?.TicketPackageId || ''}
                      onChange={e => {
                        const ticket = tickets.find(t => t.TicketPackageId === e.target.value)
                        setSelectedTicket(ticket)
                      }}
                    >
                      {tickets.map(ticket => (
                        <MenuItem key={ticket.TicketPackageId} value={ticket.TicketPackageId}>
                          {ticket.Type} (${ticket.Price})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </DialogContent>
                <DialogActions>
                  <Button onClick={() => setTicketSelectModal(false)}>Cancel</Button>
                  <Button onClick={handleTicketSelect} variant='contained' color='primary'>
                    Add Attendee
                  </Button>
                </DialogActions>
              </Dialog>

              <Dialog
                open={addAttendeeModal}
                onClose={() => {
                  setAddAttendeeModal(false)
                  setSelectedUser(null)
                  setSelectedTicket(null)
                }}
                fullWidth
                maxWidth='sm'
                BackdropProps={{
                  sx: {
                    backdropFilter: 'blur(5px)',
                    backgroundColor: 'rgba(0, 0, 0, 0.2)'
                  }
                }}
              >
                <DialogTitle>Add Attendee</DialogTitle>
                <DialogContent>
                  <FormControl fullWidth margin='dense'>
                    <Autocomplete
                      options={options}
                      getOptionLabel={(option: any) => option.Username || ''}
                      value={selectedUser}
                      onChange={(event, newValue) => setSelectedUser(newValue)}
                      onInputChange={(event, newInputValue) => setInputValue(newInputValue)}
                      loading={loading}
                      renderOption={(props, option: any) => (
                        <Box component='li' {...props} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar src={option.Avatar} alt={option.Username} sx={{ width: 32, height: 32 }} />
                          <Typography variant='body2'>{option.Username}</Typography>
                        </Box>
                      )}
                      renderInput={params => (
                        <TextField
                          {...params}
                          label='Select User Profile'
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {loading ? <CircularProgress color='inherit' size={20} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            )
                          }}
                        />
                      )}
                    />
                  </FormControl>

                  {selectedUser && (
                    <FormControl fullWidth margin='dense' className='mt-4'>
                      <InputLabel id='ticket-select-label'>Select Ticket Type</InputLabel>
                      <Select
                        labelId='ticket-select-label'
                        value={selectedTicket?.TicketPackageId || ''}
                        onChange={e => {
                          const ticket = tickets.find(t => t.TicketPackageId === e.target.value)
                          setSelectedTicket(ticket)
                        }}
                      >
                        {tickets.map(ticket => (
                          <MenuItem key={ticket.TicketPackageId} value={ticket.TicketPackageId}>
                            {ticket.Type} (${ticket.Price})
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                </DialogContent>
                <DialogActions>
                  <Button
                    onClick={() => {
                      setAddAttendeeModal(false)
                      setSelectedUser(null)
                      setSelectedTicket(null)
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant='contained'
                    color='primary'
                    onClick={handleTicketSelect}
                    disabled={!selectedUser || !selectedTicket || attendeeLoader}
                  >
                    {attendeeLoader ? <CircularProgress size={20} color='inherit' /> : 'Add Attendee'}
                  </Button>
                </DialogActions>
              </Dialog>
            </Grid>
          </>
        )}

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
            <TextField fullWidth label='Email' variant='outlined' value={selectedUserEmail} margin='normal' disabled />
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
        {userView && <DetailViewUser userID={user_id!} onClose={() => setUserView(false)} />}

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

        {/* Dialog: List RSVP with no avatar */}
        <Dialog open={openNoAvatarDialog} onClose={() => setOpenNoAvatarDialog(false)} fullWidth maxWidth='sm'>
          <DialogTitle>RSVPs Without Avatar</DialogTitle>

          <DialogContent dividers>
            <Typography variant='body2' sx={{ mb: 2 }}>
              These users do not have an avatar.
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxHeight: 350, overflowY: 'auto' }}>
              {getNoAvatarUsers().length === 0 ? (
                <Typography>No RSVP users without avatar.</Typography>
              ) : (
                getNoAvatarUsers().map((user: any) => (
                  <Box
                    key={user.ProfileId}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      p: 1,
                      borderRadius: 1,
                      border: theme.palette.mode === 'dark' ? '1px solid #333' : '1px solid #eee'
                    }}
                  >
                    {/* Avatar placeholder */}
                    <Avatar
                      sx={{
                        width: 40,
                        height: 40,
                        bgcolor: 'transparent',
                        border: '1px dashed #ccc'
                      }}
                    />

                    <Box sx={{ flex: 1 }}>
                      <Typography variant='subtitle2'>{user.Username}</Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {user.Email}
                      </Typography>
                    </Box>
                  </Box>
                ))
              )}
            </Box>
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setOpenNoAvatarDialog(false)} color='secondary'>
              Close
            </Button>

            <Button
              variant='contained'
              color='primary'
              onClick={handleSendFromNoAvatarDialog}
              disabled={noAvatarSending || getNoAvatarUsers().length === 0}
            >
              {noAvatarSending ? 'Sending...' : `Send Email (${getNoAvatarUsers().length})`}
            </Button>
          </DialogActions>
        </Dialog>
      </Dialog>
    </>
  )
})

export default DetailView
