'use client'

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'

import { useRouter, useSearchParams } from 'next/navigation'

import Card from '@mui/material/Card'

import { rankItem, type RankingInfo } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFacetedMinMaxValues,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type FilterFn
} from '@tanstack/react-table'
import { CardHeader, Skeleton, TablePagination, Typography, TextField, Box, Button } from '@mui/material'
import classNames from 'classnames'

import { toast } from 'react-toastify'

import tableStyles from '@core/styles/table.module.css'
import OptionMenu from '@/@core/components/option-menu'
import EditEventDialogue, { type EditEventHandle } from '../edit'
import DetailView, { type DetailViewHandle } from '../view'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

interface ScrapedEventType {
  id: number
  seo_title: string
  seo_description: string
  event_date: string
  producer: string
  location_name: string
  original_title: string
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)
  addMeta({ itemRank })
  return itemRank.passed
}

export interface RefreshHandle {
  refresh: () => void
}

const columnHelper = createColumnHelper<ScrapedEventType>()

const UndoToastContent = ({ onUndo }: { onUndo: () => void }) => {
  const [timeLeft, setTimeLeft] = useState(60)

  useEffect(() => {
    if (timeLeft <= 0) return
    const timerId = setInterval(() => {
      setTimeLeft(prev => prev - 1)
    }, 1000)
    return () => clearInterval(timerId)
  }, [timeLeft])

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
      <Typography variant="body2" sx={{ color: '#fff', mr: 2 }}>Event deleted. ({timeLeft}s)</Typography>
      <Button 
        size="small" 
        variant="contained"
        color="primary"
        sx={{ whiteSpace: 'nowrap', px: 2, py: 0.5 }}
        onClick={onUndo}
      >
        Undo
      </Button>
    </Box>
  )
}

const ScrapedEventsTable = forwardRef<RefreshHandle>((props, ref) => {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [rowSelection, setRowSelection] = useState({})
  const [searchData, setSearchData] = useState<ScrapedEventType[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [size, setSize] = useState(Number(searchParams.get('size') ?? 10))
  const [totalCount, setTotalCount] = useState(0)
  const [pageIndex, setPageIndex] = useState(Number(searchParams.get('page') ?? 0))
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const [eventDetail, setEventDetail] = useState<ScrapedEventType | null>(null)

  const pendingDeletes = useRef<Map<number, NodeJS.Timeout>>(new Map())

  const editEventRef = useRef<EditEventHandle>(null)
  const detailViewRef = useRef<DetailViewHandle>(null)

  useImperativeHandle(ref, () => ({
    refresh: () => fetchData()
  }))

  const changeParam = () => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    params.set('size', String(size))
    params.set('page', String(pageIndex))
    const queryString = params.toString()
    
    // We update the URL without refreshing the page
    window.history.replaceState(null, '', `?${queryString}`)
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      const queryParams = new URLSearchParams()
      if (search) queryParams.append('search', search)
      queryParams.append('page', pageIndex.toString())
      queryParams.append('size', size.toString())

      const apiUrl = `/api/admin/scraped-events?${queryParams.toString()}`

      const response = await fetch(apiUrl)
      if (!response.ok) {
        throw new Error('Failed to fetch event data')
      }

      const result = await response.json()
      if (result.error) throw new Error(result.error)

      const filteredEvents = result.events.filter((e: any) => !pendingDeletes.current.has(e.id))
      let activeDeletes = 0
      pendingDeletes.current.forEach(() => activeDeletes++)

      setSearchData(filteredEvents)
      setTotalCount(result.totalCount - activeDeletes)
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    changeParam()
    const debouncedFetch = setTimeout(() => {
      fetchData()
    }, 500)

    return () => clearTimeout(debouncedFetch)
  }, [size, pageIndex, search])

  const deleteAction = (id: number) => {
    // Optimistically remove from view
    setSearchData(prev => prev.filter(e => e.id !== id))
    setTotalCount(prev => prev - 1)

    // The actual API call
    const performDelete = async () => {
      try {
        await fetch(`/api/admin/scraped-events?id=${id}`, { method: 'DELETE' })
        pendingDeletes.current.delete(id)
      } catch (error) {
        console.error('Delayed delete failed:', error)
      }
    }

    // Set 60-second timeout
    const timeoutId = setTimeout(performDelete, 60000)
    pendingDeletes.current.set(id, timeoutId)

    // Show toast with Undo button and countdown
    toast.info(
      <UndoToastContent 
        onUndo={() => {
          clearTimeout(pendingDeletes.current.get(id))
          pendingDeletes.current.delete(id)
          fetchData() // Restore from DB
          toast.dismiss(`delete-${id}`)
          toast.success('Delete undone!')
        }}
      />, 
      {
        toastId: `delete-${id}`,
        autoClose: 60000,
        closeOnClick: false,
        pauseOnHover: true,
      }
    )
  }

  const columns = useMemo<ColumnDef<ScrapedEventType, any>[]>(
    () => [
      {
        id: 'no',
        header: 'No',
        cell: ({ row }) => <Typography>{size * pageIndex + row.index + 1}</Typography>
      },
      columnHelper.accessor('seo_title', {
        header: 'Title',
        cell: ({ row }) => <Typography>{row.original.seo_title || row.original.original_title}</Typography>
      }),
      columnHelper.accessor('event_date', {
        header: 'Start Date',
        cell: ({ row }) => {
          let formatted = row.original.event_date;
          try {
            if (formatted) {
              const d = new Date(formatted);
              if (!isNaN(d.getTime())) {
                formatted = new Intl.DateTimeFormat('en-US', {
                  month: 'short', 
                  day: 'numeric', 
                  year: 'numeric',
                  hour: 'numeric', 
                  minute: '2-digit', 
                  hour12: true
                }).format(d);
              }
            }
          } catch(e) {}
          return <Typography>{formatted}</Typography>;
        }
      }),
      columnHelper.accessor('location_name', {
        header: 'Location',
        cell: ({ row }) => <Typography>{row.original.location_name}</Typography>
      }),
      columnHelper.accessor('id', {
        id: 'action',
        header: 'Action',
        cell: ({ row }) => (
          <OptionMenu
            leftAlignMenu
            iconButtonProps={{ size: 'medium' }}
            iconClassName='text-textSecondary text-[22px]'
            options={[
              {
                text: 'View',
                menuItemProps: {
                  onClick: () => {
                    detailViewRef.current?.open(row.original)
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Edit',
                menuItemProps: {
                  onClick: () => {
                    setEventDetail(row.original)
                    editEventRef.current?.open()
                  },
                  className: 'flex items-center gap-2'
                }
              },
              {
                text: 'Delete',
                menuItemProps: {
                  onClick: () => deleteAction(row.original.id),
                  className: 'flex items-center gap-2 text-error'
                }
              }
            ]}
          />
        ),
        enablePinning: true,
        enableSorting: false,
      })
    ],
    [size, pageIndex, searchData]
  )

  const table = useReactTable({
    data: searchData,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: {
      rowSelection,
      globalFilter,
      columnPinning: { right: ['action'] }
    },
    enableColumnPinning: true,
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  const columnCount = table.getVisibleFlatColumns().length
  const skeletonTableRow = []
  const skeletonTableRows = []

  for (let i = 0; i < columnCount; i++) {
    skeletonTableRow.push(<td key={`td-${i}`}><Skeleton /></td>)
  }
  for (let i = 0; i < size; i++) {
    skeletonTableRows.push(<tr key={`tr-${i}`}>{skeletonTableRow}</tr>)
  }

  return (
    <>
      <Card>
        <CardHeader 
          title='Scraped Events' 
          action={
            <Box sx={{ display: 'flex', gap: 4 }}>
              <TextField
                size='small'
                value={search}
                onChange={e => {
                  setSearch(e.target.value)
                  setPageIndex(0)
                }}
                placeholder='Search events...'
              />
            </Box>
          }
        />
        <div className='scrollbar-custom overflow-x-auto'>
          <table className={tableStyles.table}>
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th key={header.id}>
                      {header.isPlaceholder ? null : (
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
                  <td colSpan={columnCount} className='text-center'>No events found</td>
                </tr>
              </tbody>
            ) : (
              <tbody className='scrollbar-custom'>
                {table.getRowModel().rows.map(row => (
                  <tr key={row.id} className={classNames({ selected: row.getIsSelected() })}>
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component='div'
          className='border-bs'
          count={totalCount}
          rowsPerPage={size}
          page={pageIndex}
          onPageChange={(_, page) => setPageIndex(page)}
          onRowsPerPageChange={e => {
            setSize(Number(e.target.value))
            setPageIndex(0)
          }}
        />
      </Card>
      
      <DetailView ref={detailViewRef} />
      <EditEventDialogue ref={editEventRef} eventDetail={eventDetail} refresh={fetchData} />
    </>
  )
})

export default ScrapedEventsTable
