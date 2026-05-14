'use client'

import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { format } from 'date-fns'
import { useRouter, useSearchParams } from 'next/navigation'
import Card from '@mui/material/Card'
import { useTheme } from '@mui/material/styles'
import { rankItem, type RankingInfo } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFacetedMinMaxValues,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type FilterFn
} from '@tanstack/react-table'
import {
  CardHeader,
  Skeleton,
  TablePagination,
  Typography,
  Button,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  CircularProgress,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  InputAdornment,
  SelectChangeEvent,
  Box
} from '@mui/material'
import classNames from 'classnames'
import { jwtDecode } from 'jwt-decode'
import { toast } from 'react-toastify'
import tableStyles from '@core/styles/table.module.css'
import type { EditDialogHandle } from '../edit'
import EditDialog from '../edit'
import HistoryViewHandle from '../view/history'
import DetailView from '../view/detail'
import CustomAvatar from '@/@core/components/mui/Avatar'
import OptionMenu from '@/@core/components/option-menu'
import Swal from 'sweetalert2'
import { DoubleArrow, FirstPage, KeyboardArrowLeft, KeyboardArrowRight, LastPage } from '@mui/icons-material'
import dynamic from 'next/dynamic'
import crypto from 'crypto'

import axios from 'axios'
const ENCRYPTION_SECRET = 'abcdefghijklmnopqrstuvwxyz012345'
const ENCRYPTION_KEY = crypto.createHash('sha256').update(ENCRYPTION_SECRET).digest()
const ReactQuill = dynamic(() => import('react-quill'), { ssr: false })
import 'react-quill/dist/quill.snow.css'
import { GridCloseIcon } from '@mui/x-data-grid'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

interface UserType {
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
  CancelledAt: string
  city: string
  state: string
  password: string
  birthdate: string
  age: string
  partnerName: string
  name: string
}

type CityType = {
  City: string
}

type TableAction = UserType & {
  action?: string
  Id: string
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({
    itemRank
  })

  return itemRank.passed
}

interface CustomPaginationActionsProps {
  count: number
  page: number
  rowsPerPage: number
  onPageChange: (event: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => void
}

export interface RefreshHandle {
  refresh: () => void
}

export function encryptPassword(password: string): string {
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, iv)

  let encrypted = cipher.update(password, 'utf8', 'base64')
  encrypted += cipher.final('base64')

  return `${iv.toString('base64')}:${encrypted}`
}

const columnHelper = createColumnHelper<TableAction>()

const UserTable = forwardRef<RefreshHandle>(({}, ref) => {
  const isMounted = useRef(false)
  const searchParams = useSearchParams()
  const [rowSelection, setRowSelection] = useState({})
  const [searchData, setSearchData] = useState<UserType[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [size, setSize] = useState(Number(searchParams.get('size') ?? 10))
  const [totalCount, setTotalCount] = useState(0)
  const [pageIndex, setPageIndex] = useState(Number(searchParams.get('page') ?? 0))
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const [type, setType] = useState(searchParams.get('type') ?? '')
  const router = useRouter()
  const editRef = useRef<EditDialogHandle>(null)
  const [openHistory, setOpenHistory] = useState(false)
  const [openDialog, setOpenDialog] = useState(false)
  const [profileId, setProfileId] = useState('')
  const [emailSubject, setEmailSubject] = useState('')
  const [emailBody, setEmailBody] = useState('')
  const [openPopOver, setOpenPopOver] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [popData, setPopData] = useState<any>(null)
  const theme = useTheme()

  const isDarkMode = theme.palette.mode === 'dark'

  const [openCity, setOpenCity] = useState(false)
  const [cityInput, setCityInput] = useState('')
  const [cityOption, setCityOption] = useState<CityType[]>([])
  const [cityLoading, setCityLoading] = useState(false)

  const [openEmailDialog, setOpenEmailDialog] = useState(false)
  const [selectedEmail, setSelectedEmail] = useState('')
  const [userEmailSubject, setUserEmailSubject] = useState('')
  const [userEmailBody, setUserEmailBody] = useState('')
  const [sending, setSending] = useState(false)

  const [openEditDialog, setOpenEditDialog] = useState(false)
  const [editingUser, setEditingUser] = useState<UserType | null>(null)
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
  const [user_id, setUser_id] = useState<string | null>(null)
  const [userView, setUserView] = useState(false)
  const [imageLoader, setImageLoader] = useState(false)

  useEffect(() => {
    if (cityInput === '') {
      setCityOption([])
      return
    }

    const fetchCityData = async () => {
      setCityLoading(true)

      try {
        console.log(`Fetching cities for: ${cityInput}`)
        const response = await fetch(`/api/admin/user/city?city=${cityInput}`)
        if (!response.ok) {
          console.error('Failed to fetch city data:', response.statusText)
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const { cities }: { cities: CityType[] } = await response.json()

        const uniqueCities = cities.filter((city, index, self) => index === self.findIndex(t => t.City === city.City))

        setCityOption(uniqueCities)
      } catch (error) {
        console.error('Error fetching city data:', error)
      } finally {
        setCityLoading(false)
      }
    }

    const delayDebounceFn = setTimeout(() => {
      fetchCityData()
    }, 500)

    return () => clearTimeout(delayDebounceFn)
  }, [cityInput])

  const deleteImage = async (data: any) => {
    await fetch(`/api/admin/deleteImage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ data: data, userId: popData?.Id })
    })
    setOpenPopOver(false)
    setLoading(true)
    fetchData()
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setEmailSubject('')
    setEmailBody('')
  }

  const editUser = (userId: string, username: string) => {
    const userToEdit = searchData.find(user => user?.Id === userId)

    if (userToEdit) {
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
        partnerName: userToEdit.PartnerName == 'none' ? '' : userToEdit.PartnerName || '',
        name: userToEdit.FirstName || ''
      })
      setCityInput(userToEdit.Location || '')
      setOpenEditDialog(true)
    } else {
      toast.error('User not found for editing.', { autoClose: 3000, type: 'error' })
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

  const handleAccountTypeChange = (event: SelectChangeEvent<string>) => {
    setEditFormData(prev => ({
      ...prev,
      AccountType: event.target.value as string
    }))
  }

  const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target
    // Allow only numbers
    if (/^\d*$/.test(value)) {
      setEditFormData(prev => ({
        ...prev,
        age: value
      }))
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
          Id: editingUser.Id,
          Email: editFormData.email || editingUser?.Email,
          Phone: editFormData.phoneNumber || editingUser?.Phone,
          Username: editFormData.username || editingUser?.Username,
          Location: editFormData.location || editingUser?.Location,
          Age: editFormData.age || editingUser?.Age,
          userName: editFormData.name || editingUser?.FirstName,
          Password: editFormData.password || editingUser?.Password,
          AccountType: editFormData.AccountType || editingUser?.AccountType,
          DateOfBirth: editFormData.birthdate || editingUser?.DateOfBirth,
          PartnerName: editFormData.partnerName === '' ? 'none' : editFormData.partnerName
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update user.')
      }

      toast.success('User updated successfully!', { autoClose: 3000, type: 'success' })
      handleEditDialogClose()
      fetchData()
    } catch (error: any) {
      toast.error(`Error updating user: ${error.message}`, { autoClose: 3000, type: 'error' })
      console.error('Error updating user:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  useImperativeHandle(ref, () => ({
    refresh: () => {
      fetchData()
    }
  }))

  const handleSendEmail = () => {
    console.log('Email Subject:', emailSubject)
    console.log('Email Body:', emailBody)
    handleCloseDialog()
  }

  const handleProfileClick = async (profile: any) => {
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
    }
  }

  const changeParam = () => {
    const searchParams = new URLSearchParams()

    if (type) searchParams.set('type', type)
    if (search) searchParams.set('search', search)

    searchParams.set('size', String(size))
    searchParams.set('page', String(pageIndex))
    const queryString = searchParams.toString()

    router.push(`/admin/sp/advertiser-manage/${queryString ? `?${queryString}` : ''}`)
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
        const apiUrl = `/api/admin/user?id=${userId}`

        const response = await fetch(apiUrl, {
          method: 'DELETE'
        })

        if (!response.ok) {
          throw new Error(`Failed to delete user with ID ${userId}`)
        }

        const responseData = await response.json()
        console.log(responseData)

        Swal.fire('Deleted!', `${userId} has been deleted.`, 'success')

        fetchData()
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
        fetchData()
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
        fetchData()
      }
    } catch (error: any) {
      console.error('Error downgrading user:', error.message)
      await Swal.fire('Error!', `An error occurred: ${error.message}`, 'error')
    }
  }


  const fetchData = useCallback(async () => {
    setLoading(true)
    const sType = searchParams.get('type') ?? ''
    const sSearch = searchParams.get('search') ?? ''
    let sPage = Number(searchParams.get('page') ?? 0)
    const sSize = Number(searchParams.get('size') ?? 10)
    const checked = searchParams.get('checked') ?? false
    const promoCodeChecked = searchParams.get('promoChecked') ?? false

    try {
      let query = '/api/admin/user?'
      const params = new URLSearchParams()

      if (sType) params.append('type', sType)
      if (sSearch) params.append('search', sSearch)
      params.append('page', sPage.toString())
      params.append('size', sSize.toString())
      params.append('checked', checked.toString())
      params.append('promoChecked', promoCodeChecked.toString())
      const apiUrl = `${query}${params}`
      const response = await fetch(apiUrl)

      if (!response.ok) {
        throw new Error('Failed to fetch user data')
      }

      const data = await response.json()
      setSearchData(data?.profiles)
      setTotalCount(Number(data.totalCount))
    } catch (error: any) {
      console.error('Error fetching data:', error.message)
    } finally {
      setLoading(false)
    }
  }, [searchParams])

  useEffect(() => {
    changeParam()
  }, [size, pageIndex, type, search])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setType(params.get('type') ?? '')
    setSearch(params.get('search') ?? '')
    setPageIndex(Number(params.get('page') ?? 0))
    setSize(Number(params.get('size') ?? 10))

    if (isMounted.current) {
      const debouncedFetch = setTimeout(() => {
        fetchData()
      }, 300)

      return () => clearTimeout(debouncedFetch)
    } else {
      isMounted.current = true
    }
  }, [searchParams])

  const columns = useMemo<ColumnDef<TableAction, any>[]>(
    () => [
      {
        id: 'no',
        header: ({ table }) => <>No</>,
        cell: ({ row }) => <>{size * pageIndex + row.index + 1}</>
      },
      columnHelper.accessor('Avatar', {
        header: 'Avatar',
        cell: ({ row }) => {
          return (
            <>
              <div
                onClick={() => {
                  openImageBox(row)
                }}
                style={{ cursor: 'pointer' }}
              >
                <CustomAvatar skin='light-static' src={row.original.Avatar} />
              </div>
            </>
          )
        }
      }),
      columnHelper.accessor('Username', {
        header: 'Username',
        cell: ({ row }) => row.original.Username && <Typography>{row.original.Username}</Typography>
      }),
      columnHelper.accessor('Email', {
        header: 'Email',
        cell: ({ row }) => row.original.Email && <Typography>{row.original.Email}</Typography>
      }),
      columnHelper.accessor('Location', {
        header: 'Address',
        cell: ({ row }) => row.original.Location && <Typography>{row.original.Location}</Typography>
      }),
      columnHelper.accessor('AccountType', {
        header: 'Type',
        cell: ({ row }) => <Typography>{row.original.AccountType}</Typography>
      }),
      // columnHelper.accessor('Promocode', {
      //   header: 'Promocode',
      //   cell: ({ row }) => <Typography>{row.original.Promocode == null ? 'NULL' : row.original.Promocode}</Typography>
      // }),
      // columnHelper.accessor('AppOrWeb', {
      //   header: 'AppOrWeb',
      //   cell: ({ row }) => <Typography>{row.original.AppOrWeb}</Typography>
      // }),
      columnHelper.accessor('Title', {
        header: 'Subscription Status',
        cell: ({ row }) =>
          row.original.Title === 'Free Member' ? (
            <div>
              <Chip label={`${row.original.Title} $${row.original.Price}`} color='primary' variant='outlined' />
            </div>
          ) : (
            <div>
              <Chip label={`${row.original.Title} $${row.original.Price}`} color='success' variant='outlined'></Chip>
            </div>
          )
      }),
      columnHelper.accessor('CancelledAt', {
        header: 'Downgrade Date',
        cell: ({ row }) => <Typography>{row.original.CancelledAt ? format(new Date(row.original.CancelledAt), 'MM/dd/yyyy') : '-'}</Typography>
      }),
      columnHelper.accessor('CreatedAt', {
        header: 'Created Date',
        cell: ({ row }) => <Typography>{format(new Date(row.original.CreatedAt), 'MM/dd/yyyy')}</Typography>
      }),
      columnHelper.accessor('action', {
        header: 'Action',
        cell: ({ row }) => (
          <OptionMenu
            iconButtonProps={{ size: 'medium' }}
            iconClassName='text-textSecondary text-[22px]'
            leftAlignMenu
            options={[
              {
                text: 'Email User',
                menuItemProps: {
                  onClick: () => handleOpenImageEmail(row?.original?.Email),
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Edit',
                menuItemProps: {
                  onClick: () => editUser(row?.original?.Id, row?.original?.Username),
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Delete',
                menuItemProps: {
                  onClick: () => deleteUser(row?.original?.Id, row?.original?.Username),
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Upgrade',
                menuItemProps: {
                  onClick: () => {
                    upgradeUser(row?.original?.Id, row?.original?.Username)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Downgrade',
                menuItemProps: {
                  onClick: () => downgradeUser(row?.original?.Id, row?.original?.Username),
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'View',
                menuItemProps: {
                  onClick: () => {
                    handleViewUser(row.original.Id)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'History',
                menuItemProps: {
                  onClick: () => {
                    setOpenHistory(true)
                    setProfileId(row?.original?.Id)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Impersonate',
                menuItemProps: {
                  onClick: () => {
                    handleProfileClick(row.original.Email)
                  },
                  className: 'flex items-center gap-2'
                }
              }
            ]}
          />
        ),
        enableSorting: false,
        enablePinning: true,
        enableColumnFilter: false,
        enableGlobalFilter: false,
        enableHiding: false,
        enableResizing: false
      })
    ],

    // eslint-disable-next-line react-hooks/exhaustive-deps
    [searchData]
  )

  const table = useReactTable({
    data: searchData as any,
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      rowSelection,
      globalFilter,
      columnPinning: { right: ['action'] }
    },
    initialState: {
      pagination: {
        pageSize: size
      },
      columnPinning: {
        right: ['action']
      }
    },
    enableColumnPinning: true,
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  const columnCount = table.getVisibleFlatColumns().length
  const skeletonTableRow = []
  const skeletonTableRows = []

  for (let i = 0; i < columnCount; i++) {
    skeletonTableRow.push(
      <td key={`td-${i}`}>
        <Skeleton />
      </td>
    )
  }

  for (let i = 0; i < size; i++) {
    skeletonTableRows.push(<tr key={`tr-${i}`}>{skeletonTableRow}</tr>)
  }

  const CustomPaginationActions: React.FC<CustomPaginationActionsProps> = ({
    count,
    page,
    rowsPerPage,
    onPageChange
  }) => {
    const lastPage = Math.max(0, Math.ceil(count / rowsPerPage) - 1)

    const handleNextJump = () => {
      const next = Math.min(page + 3, lastPage)
      onPageChange(null, next)
    }

    const handlePrevJump = () => {
      const prev = Math.max(page - 3, 0)
      onPageChange(null, prev)
    }

    return (
      <div style={{ flexShrink: 0, marginLeft: '2.5em', display: 'flex', gap: 4 }}>
        <IconButton onClick={e => onPageChange(e, 0)} disabled={page === 0} title='First Page'>
          <FirstPage />
        </IconButton>

        <IconButton onClick={handlePrevJump} disabled={page <= 2} title='Jump Back 3'>
          <DoubleArrow sx={{ transform: 'rotate(180deg)' }} />
        </IconButton>

        <IconButton onClick={e => onPageChange(e, page - 1)} disabled={page === 0} title='Previous Page'>
          <KeyboardArrowLeft />
        </IconButton>

        <IconButton onClick={e => onPageChange(e, page + 1)} disabled={page >= lastPage} title='Next Page'>
          <KeyboardArrowRight />
        </IconButton>

        <IconButton onClick={handleNextJump} disabled={page >= lastPage - 2} title='Jump Forward 3'>
          <DoubleArrow />
        </IconButton>

        <IconButton onClick={e => onPageChange(e, lastPage)} disabled={page >= lastPage} title='Last Page'>
          <LastPage />
        </IconButton>
      </div>
    )
  }

  const openImageBox = (row: any) => {
    setOpenPopOver(!openPopOver)
    setPopData(row?.original)
  }

  const closeImageBox = () => {
    setOpenPopOver(!openPopOver)
    setPopData('')
  }

  const handleViewUser = (id: any) => {
    if (id) {
      setUser_id(id)
      setUserView(true)
    }
  }

  const uploadProfileImage = async (type: 'avatar' | 'banner') => {
    setImageLoader(true)
    try {
      const body: any = {
        ProfileId: popData?.Id
      }

      if (type === 'avatar') {
        body.Avatar = popData?.ProfileBanner
      } else {
        body.ProfileBanner = popData?.Avatar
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
        fetchData()
      }
    } catch (error) {
      console.error(`Error saving ${type}:`, error)
      toast.error(`Failed to update ${type}. Please try again.`)
    } finally {
      setImageLoader(false)
    }
  }

  return (
    <>
      <Card>
        <CardHeader title='User Management Panel' />
        <div className='scrollbar-custom overflow-x-auto '>
          <table className={tableStyles.table}>
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id}>
                      {header.isPlaceholder ? null : (
                        <>
                          <div
                            className={classNames({
                              'flex items-center': header.column.getIsSorted(),
                              'cursor-pointer select-none': header.column.getCanSort()
                            })}
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {{
                              asc: <i className='ri-arrow-up-s-line text-xl' />,
                              desc: <i className='ri-arrow-down-s-line text-xl' />
                            }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                          </div>
                        </>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            {loading ? (
              <>
                <tbody>{skeletonTableRows}</tbody>
              </>
            ) : table.getFilteredRowModel().rows.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                    No data available
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody className='scrollbar-custom overflow-y-scroll '>
                {table.getRowModel().rows.map(row => {
                  return (
                    <tr key={row.id} className={classNames({ selected: row.getIsSelected() })}>
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            )}
          </table>
        </div>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50, 100, 200, 300]}
          component='div'
          className='border-bs'
          count={totalCount}
          rowsPerPage={size}
          page={pageIndex}
          SelectProps={{
            inputProps: { 'aria-label': 'rows per page' }
          }}
          onPageChange={(_, page) => {
            setPageIndex(page)
          }}
          onRowsPerPageChange={e => {
            const newSize = Number(e.target.value)
            setSize(newSize)
            table.setPageSize(newSize)
            setPageIndex(0)
          }}
          ActionsComponent={CustomPaginationActions}
        />
      </Card>

      <EditDialog refresh={fetchData} ref={editRef} />
      {userView && <DetailView userID={user_id!} onClose={() => setUserView(false)} />}

      <HistoryViewHandle open={openHistory} setOpen={setOpenHistory} profileId={profileId} />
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
          <ReactQuill theme='snow' value={emailBody} onChange={setEmailBody} placeholder='Write your email here...' />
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
                    setCityInput(city.City) // Also update cityInput for consistency
                    setOpenCity(false) // Close suggestions after selection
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
            User Images - {popData?.Username}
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
            {['Avatar', 'ProfileBanner'].map(type => (
              <Box
                key={type}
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
                  {type === 'Avatar' ? 'Avatar' : 'Profile Banner'}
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
                    src={type === 'Avatar' ? popData?.Avatar : popData?.ProfileBanner}
                    alt={type.toLowerCase()}
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                </Box>
                <Button
                  onClick={() => deleteImage(type.toLowerCase())}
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
                  Delete {type === 'Avatar' ? 'Avatar' : 'Banner'}
                </Button>
              </Box>
            ))}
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
      </Dialog>
    </>
  )
})

export default UserTable
