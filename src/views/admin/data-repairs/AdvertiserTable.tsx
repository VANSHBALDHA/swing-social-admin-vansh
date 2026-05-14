'use client'

import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import Card from '@mui/material/Card'
import {
  CardHeader,
  Skeleton,
  Typography,
  Box,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Select,
  InputLabel,
  FormControl,
  TablePagination
} from '@mui/material'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues,
  useReactTable,
  type ColumnDef,
  type FilterFn
} from '@tanstack/react-table'
import tableStyles from '@core/styles/table.module.css'
import classNames from 'classnames'
import { format } from 'date-fns'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import { useRouter, useSearchParams } from 'next/navigation'
import { rankItem, type RankingInfo } from '@tanstack/match-sorter-utils'
import { DoubleArrow, FirstPage, KeyboardArrowLeft, KeyboardArrowRight, LastPage } from '@mui/icons-material'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

export interface RefreshHandle {
  refresh: () => void
}

interface CustomPaginationActionsProps {
  count: number
  page: number
  rowsPerPage: number
  onPageChange: (event: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => void
}

interface BadAccountType {
  Id: string
  Avatar?: string
  ProfileBanner?: string | null
  Username?: string
  Gender?: string | null
  PartnerGender?: string | null
  PartnerAge?: number | null
  AccountType?: string
  Location?: string
  PartnerDateOfBirth?: string
  [k: string]: any
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)
  addMeta({ itemRank })
  return itemRank.passed
}

type RowAction = BadAccountType & { action?: string }
const columnHelper = createColumnHelper<RowAction>()

function calculateBirthdayFromAge(age?: number | null) {
  if (age === undefined || age === null) return null
  const now = new Date()
  const year = now.getFullYear() - age
  return new Date(year, 0, 1)
}

const AdvertiserTable = forwardRef<RefreshHandle>((props, ref) => {
  const isMounted = useRef(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  const [badAccountTypes, setBadAccountTypes] = useState<BadAccountType[]>([])
  const [pageIndex, setPageIndex] = useState(Number(searchParams.get('page') ?? 0))
  const [size, setSize] = useState(Number(searchParams.get('size') ?? 10))
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [globalFilter, setGlobalFilter] = useState('')

  const [rowSelection, setRowSelection] = useState({})
  const [hoverAnchor, setHoverAnchor] = useState<HTMLElement | null>(null)
  const [hoverImageUrl, setHoverImageUrl] = useState<string | null>(null)
  const [hoverRowId, setHoverRowId] = useState<string | null>(null)

  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [menuRowId, setMenuRowId] = useState<string | null>(null)

  const [profileAnchor, setProfileAnchor] = useState<HTMLElement | null>(null)
  const [profileRowId, setProfileRowId] = useState<string | null>(null)

  const [openEditDialog, setOpenEditDialog] = useState(false)
  const [editingRow, setEditingRow] = useState<BadAccountType | null>(null)
  const [partnerAgeInput, setPartnerAgeInput] = useState<number | ''>('')
  const [partnerGenderInput, setPartnerGenderInput] = useState<string | ''>('')

  useImperativeHandle(ref, () => ({
    refresh: () => {
      fetchData()
    }
  }))

  const changeParam = () => {
    const params = new URLSearchParams()
    params.set('page', String(pageIndex))
    params.set('size', String(size))
    router.push(`/admin/sp/data-repairs/?${params.toString()}`)
  }

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('page', String(pageIndex))
      params.append('size', String(size))
      const apiUrl = `/api/admin/data-repairs?${params.toString()}`
      const response = await fetch(apiUrl)

      if (!response.ok) throw new Error('Failed to fetch user data')

      const data = await response.json()
      setBadAccountTypes(data?.profiles || [])
      setTotalCount(Number(data?.totalCount ?? 0))
    } catch (err: any) {
      console.error('Error fetching bad account types:', err)
      setBadAccountTypes([])
      setTotalCount(0)
    } finally {
      setLoading(false)
    }
  }, [searchParams])

  useEffect(() => {
    changeParam()
  }, [size, pageIndex])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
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

  const updateRowLocally = (id: string, patch: Partial<BadAccountType>) => {
    setBadAccountTypes(prev => prev.map(r => (r.Id === id ? { ...r, ...patch } : r)))
  }
  const persistUpdate = async (id: string, patch: Partial<BadAccountType>) => {
    console.log('Persist patch', id, patch)
    // TODO: call your API to persist changes
  }
  const setPartnerFemaleAge35 = async (row: BadAccountType) => {
    updateRowLocally(row.Id, { PartnerGender: 'Female', PartnerAge: 35 })
    await persistUpdate(row.Id, { PartnerGender: 'Female', PartnerAge: 35 })
  }
  const setAccountTypeMale = async (row: BadAccountType) => {
    updateRowLocally(row.Id, { AccountType: 'Male' })
    await persistUpdate(row.Id, { AccountType: 'Male' })
  }

  // Row menu
  const openRowMenu = (e: React.MouseEvent<HTMLElement>, id: string) => {
    e.stopPropagation()
    setMenuAnchor(e.currentTarget)
    setMenuRowId(id)
  }
  const closeRowMenu = () => {
    setMenuAnchor(null)
    setMenuRowId(null)
  }

  // Profile menu (click anywhere on row)
  const openProfileMenu = (e: React.MouseEvent<HTMLElement>, id: string) => {
    setProfileAnchor(e.currentTarget)
    setProfileRowId(id)
  }
  const closeProfileMenu = () => {
    setProfileAnchor(null)
    setProfileRowId(null)
  }

  const openEditPartnerDialog = (row: BadAccountType) => {
    setEditingRow(row)
    setPartnerAgeInput(row.PartnerAge ?? '')
    setPartnerGenderInput(row.PartnerGender ?? '')
    setOpenEditDialog(true)
    closeRowMenu()
    closeProfileMenu()
  }
  const handleSaveEditPartner = async () => {
    if (!editingRow) return
    const patch: Partial<BadAccountType> = {
      PartnerAge: typeof partnerAgeInput === 'number' ? partnerAgeInput : null,
      PartnerGender: partnerGenderInput || null
    }
    updateRowLocally(editingRow.Id, patch)
    await persistUpdate(editingRow.Id, patch)
    setOpenEditDialog(false)
    setEditingRow(null)
    setPartnerAgeInput('')
    setPartnerGenderInput('')
  }

  const handleAvatarMouseEnter = (e: React.MouseEvent<HTMLElement>, url?: string, rowId?: string) => {
    if (!url) return
    setHoverAnchor(e.currentTarget)
    setHoverImageUrl(url)
    setHoverRowId(rowId ?? null)
  }
  const handleAvatarMouseLeave = () => {
    setHoverAnchor(null)
    setHoverImageUrl(null)
    setHoverRowId(null)
  }

  const deleteAvatar = async (row: BadAccountType) => {
    // updateRowLocally(row.Id, { Avatar: null })
    // await persistUpdate(row.Id, { Avatar: null })
    // closeProfileMenu()
    // closeRowMenu()
  }

  const columns = useMemo<ColumnDef<RowAction, any>[]>(() => {
    return [
      {
        id: 'avatar',
        header: 'Avatar',
        cell: ({ row }) => {
          const url = row.original.Avatar
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar
                src={url ?? undefined}
                alt={row.original.Username}
                sx={{ width: 40, height: 40, cursor: 'pointer' }}
                onMouseEnter={e => handleAvatarMouseEnter(e, url ?? '', row.original.Id)}
                onMouseLeave={handleAvatarMouseLeave}
              />
            </div>
          )
        }
      },
      columnHelper.accessor('Username', {
        header: 'Username',
        cell: ({ row }) => <Typography>{row.original.Username ?? '—'}</Typography>
      }),
      columnHelper.accessor('Gender', {
        header: 'Gender',
        cell: ({ row }) => <Typography>{row.original.Gender ?? '—'}</Typography>
      }),
      columnHelper.accessor('PartnerGender', {
        header: 'Partner Gender',
        cell: ({ row }) => <Typography>{row.original.PartnerGender ?? '—'}</Typography>
      }),
      columnHelper.accessor('PartnerAge', {
        header: 'Partner Age',
        cell: ({ row }) => <Typography>{row.original.PartnerAge ?? '—'}</Typography>
      }),
      columnHelper.accessor('PartnerDateOfBirth', {
        header: 'Partner Birth date',
        cell: ({ row }) => <Typography>{row.original.PartnerDateOfBirth ?? '—'}</Typography>
      }),

      columnHelper.accessor('AccountType', {
        header: 'Account Type',
        cell: ({ row }) => <Typography>{row.original.AccountType ?? '—'}</Typography>
      }),
      columnHelper.accessor('Location', {
        header: 'Location',
        cell: ({ row }) => <Typography>{row.original.Location ?? '—'}</Typography>
      }),
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const r = row.original
          return (
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <Button
                size='small'
                variant='contained'
                onClick={e => {
                  e.stopPropagation()
                  setPartnerFemaleAge35(r)
                }}
              >
                Partner → Female, 35
              </Button>

              <Button
                size='small'
                variant='outlined'
                onClick={e => {
                  e.stopPropagation()
                  setAccountTypeMale(r)
                }}
              >
                Account → Male
              </Button>

              <IconButton
                size='small'
                onClick={e => openRowMenu(e, r.Id)}
                aria-label='row actions'
                onMouseDown={e => e.stopPropagation()}
              >
                <MoreVertIcon />
              </IconButton>
            </Box>
          )
        },
        enableSorting: false,
        enablePinning: true,
        enableColumnFilter: false,
        enableGlobalFilter: false,
        enableHiding: false,
        enableResizing: false
      }
    ]
  }, [])

  const table = useReactTable({
    data: badAccountTypes as any,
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

  for (let i = 0; i < columnCount; i++)
    skeletonTableRow.push(
      <td key={`td-${i}`}>
        <Skeleton />
      </td>
    )
  for (let i = 0; i < size; i++) skeletonTableRows.push(<tr key={`tr-${i}`}>{skeletonTableRow}</tr>)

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

  return (
    <>
      <Card>
        <CardHeader title='Data repair panel' />

        <div className='scrollbar-custom overflow-x-auto'>
          <table className={tableStyles.table}>
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id}>
                      {header.isPlaceholder ? null : (
                        <div className={classNames({ 'cursor-pointer select-none': header.column.getCanSort() })}>
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </div>
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>

            {loading ? (
              <tbody>{skeletonTableRows}</tbody>
            ) : table.getFilteredRowModel().rows.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={columnCount} className='text-center'>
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

      {/* Row menu (three dots) */}
      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeRowMenu}>
        <MenuItem
          onClick={() => {
            const row = badAccountTypes.find(r => r.Id === menuRowId)
            if (row) {
              updateRowLocally(row.Id, { AccountType: 'Couple' })
              persistUpdate(row.Id, { AccountType: 'Couple' })
            }
            closeRowMenu()
          }}
        >
          Mark as Couple
        </MenuItem>

        <MenuItem
          onClick={() => {
            const row = badAccountTypes.find(r => r.Id === menuRowId)
            if (row) {
              updateRowLocally(row.Id, { AccountType: 'Male' })
              persistUpdate(row.Id, { AccountType: 'Male' })
            }
            closeRowMenu()
          }}
        >
          Mark as Male
        </MenuItem>

        <MenuItem
          onClick={() => {
            const row = badAccountTypes.find(r => r.Id === menuRowId)
            if (row) openEditPartnerDialog(row)
          }}
        >
          Edit partner age / gender
        </MenuItem>

        <MenuItem
          onClick={() => {
            const row = badAccountTypes.find(r => r.Id === menuRowId)
            if (row) {
              updateRowLocally(row.Id, { PartnerGender: null, PartnerAge: null })
              persistUpdate(row.Id, { PartnerGender: null, PartnerAge: null })
            }
            closeRowMenu()
          }}
        >
          Remove partner (none)
        </MenuItem>
      </Menu>

      {/* Profile menu (click on row) */}
      <Menu anchorEl={profileAnchor} open={Boolean(profileAnchor)} onClose={closeProfileMenu}>
        {(() => {
          const row = badAccountTypes.find(r => r.Id === profileRowId)
          if (!row) return <MenuItem disabled>Loading...</MenuItem>

          return (
            <Box sx={{ p: 1, minWidth: 320 }}>
              {/* Show ProfileBanner if available */}
              {row.ProfileBanner && (
                <Box sx={{ mb: 1 }}>
                  <img
                    src={row.ProfileBanner}
                    alt='ProfileBanner'
                    style={{ width: '100%', height: 90, objectFit: 'cover', borderRadius: 6 }}
                  />
                </Box>
              )}

              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 1 }}>
                <Avatar src={row.Avatar ?? undefined} sx={{ width: 64, height: 64 }} />
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  <Typography sx={{ fontWeight: 600 }}>{row.Username ?? '—'}</Typography>
                  <Typography variant='body2'>Gender: {row.Gender ?? '—'}</Typography>
                  <Typography variant='body2'>
                    Partner: {row.PartnerGender ?? '—'} {row.PartnerAge ? `• ${row.PartnerAge} yrs` : ''}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                <Button
                  size='small'
                  onClick={() => {
                    updateRowLocally(row.Id, { AccountType: 'Couple' })
                    persistUpdate(row.Id, { AccountType: 'Couple' })
                    closeProfileMenu()
                  }}
                >
                  Mark as Couple
                </Button>

                <Button
                  size='small'
                  onClick={() => {
                    updateRowLocally(row.Id, { AccountType: 'Male' })
                    persistUpdate(row.Id, { AccountType: 'Male' })
                    closeProfileMenu()
                  }}
                >
                  Mark as Male
                </Button>

                <Button
                  size='small'
                  onClick={() => {
                    updateRowLocally(row.Id, { AccountType: 'Female' })
                    persistUpdate(row.Id, { AccountType: 'Female' })
                    closeProfileMenu()
                  }}
                >
                  Mark as Female
                </Button>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                <Button
                  size='small'
                  onClick={() => {
                    updateRowLocally(row.Id, { PartnerGender: 'Male' })
                    persistUpdate(row.Id, { PartnerGender: 'Male' })
                    closeProfileMenu()
                  }}
                >
                  Set Partner → Male
                </Button>

                <Button
                  size='small'
                  onClick={() => {
                    updateRowLocally(row.Id, { PartnerGender: 'Female' })
                    persistUpdate(row.Id, { PartnerGender: 'Female' })
                    closeProfileMenu()
                  }}
                >
                  Set Partner → Female
                </Button>

                <Button
                  size='small'
                  onClick={() => {
                    updateRowLocally(row.Id, { PartnerGender: null, PartnerAge: null })
                    persistUpdate(row.Id, { PartnerGender: null, PartnerAge: null })
                    closeProfileMenu()
                  }}
                >
                  Remove Partner
                </Button>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <Button size='small' variant='outlined' onClick={() => openEditPartnerDialog(row)}>
                  Edit partner age / gender
                </Button>

                <Button size='small' color='error' onClick={() => deleteAvatar(row)}>
                  Delete avatar (fake)
                </Button>
              </Box>

              <Typography variant='caption' color='text.secondary'>
                Partner birthday is calculated from partner age (non-editable directly).
              </Typography>
            </Box>
          )
        })()}
      </Menu>

      {hoverAnchor && hoverImageUrl && (
        <div
          style={{
            position: 'fixed',
            top: (hoverAnchor.getBoundingClientRect().top ?? 0) - 10,
            left: (hoverAnchor.getBoundingClientRect().left ?? 0) + 50,
            zIndex: 1300,
            border: '1px solid rgba(0,0,0,0.1)',
            background: '#fff',
            padding: 8,
            borderRadius: 8,
            boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
            maxWidth: 520
          }}
          onMouseLeave={handleAvatarMouseLeave}
        >
          {(() => {
            const row = badAccountTypes.find(r => r.Id === hoverRowId)
            const bannerUrl = row?.ProfileBanner ?? row?.Banner ?? null

            return (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  <Box sx={{ flex: '0 0 140px', textAlign: 'center' }}>
                    <Typography variant='caption' sx={{ display: 'block', mb: 0.5 }}>
                      Avatar
                    </Typography>
                  </Box>

                  <Box sx={{ flex: '1 1 auto', textAlign: 'center' }}>
                    <Typography variant='caption' sx={{ display: 'block', mb: 0.5 }}>
                      Banner
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                  <Box sx={{ flex: '0 0 140px', display: 'flex', justifyContent: 'center' }}>
                    <Avatar
                      src={hoverImageUrl}
                      alt={row?.Username ?? 'avatar'}
                      sx={{ width: 120, height: 120, borderRadius: 1 }}
                    />
                  </Box>

                  <Box sx={{ flex: '1 1 auto' }}>
                    {bannerUrl ? (
                      <img
                        src={bannerUrl}
                        alt='profile banner'
                        style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 6 }}
                      />
                    ) : (
                      <Box
                        sx={{
                          width: '100%',
                          height: 120,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: 1,
                          border: '1px dashed rgba(0,0,0,0.08)'
                        }}
                      >
                        <Typography variant='caption' color='text.secondary'>
                          No profile banner
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
                  <Box>
                    <Typography sx={{ fontWeight: 600 }}>{row?.Username ?? '—'}</Typography>
                    <Typography variant='caption' color='text.secondary'>
                      Avatar preview
                    </Typography>
                  </Box>

                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant='caption' color='text.secondary'>
                      {row?.Gender ? `Gender: ${row.Gender}` : ''}
                    </Typography>
                    <Typography variant='caption' color='text.secondary' display='block'>
                      {row?.PartnerGender || row?.PartnerAge
                        ? `Partner: ${row.PartnerGender ?? '—'} ${row.PartnerAge ? `• ${row.PartnerAge} yrs` : ''}`
                        : ''}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  <Button
                    size='small'
                    variant='contained'
                    onClick={() => {
                      if (!hoverRowId) return
                      const r = badAccountTypes.find(x => x.Id === hoverRowId)
                      if (r) setPartnerFemaleAge35(r)
                    }}
                  >
                    Partner → Female, 35
                  </Button>

                  <Button
                    size='small'
                    variant='outlined'
                    onClick={() => {
                      if (!hoverRowId) return
                      const r = badAccountTypes.find(x => x.Id === hoverRowId)
                      if (r) setAccountTypeMale(r)
                    }}
                  >
                    Account → Male
                  </Button>
                </Box>
              </Box>
            )
          })()}
        </div>
      )}

      {/* Edit partner dialog */}
      <Dialog open={openEditDialog} onClose={() => setOpenEditDialog(false)}>
        <DialogTitle>Edit Partner Details</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', gap: 2, flexDirection: 'column', minWidth: 300 }}>
            <TextField
              label='Partner Age'
              type='number'
              value={partnerAgeInput}
              onChange={e => {
                const v = e.target.value
                setPartnerAgeInput(v === '' ? '' : Number(v))
              }}
            />
            <FormControl>
              <InputLabel id='partner-gender-label'>Partner Gender</InputLabel>
              <Select
                labelId='partner-gender-label'
                value={partnerGenderInput}
                onChange={e => setPartnerGenderInput(e.target.value)}
                native
              >
                <option aria-label='None' value='' />
                <option value='Male'>Male</option>
                <option value='Female'>Female</option>
                <option value='Other'>Other</option>
              </Select>
            </FormControl>

            <Typography variant='body2'>
              Calculated birthday:{' '}
              {typeof partnerAgeInput === 'number'
                ? format(calculateBirthdayFromAge(partnerAgeInput) ?? new Date(), 'MM/dd/yyyy')
                : '—'}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEditDialog(false)} color='secondary'>
            Cancel
          </Button>
          <Button onClick={handleSaveEditPartner} variant='contained' color='primary'>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
})

export default AdvertiserTable
