'use client'

import { forwardRef, useImperativeHandle, useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper
} from '@mui/material'
import { Close } from '@mui/icons-material'

interface MembersViewProps {
  promocodeDetail: any
  refresh: () => void
}

export interface MembersViewHandle {
  open: () => void
}

const MembersView = forwardRef<MembersViewHandle, MembersViewProps>((props, ref) => {
  // States
  const [open, setOpen] = useState<boolean>(false)
  const [members, setMembers] = useState<any[]>([])
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [totalCount, setTotalCount] = useState(0)

  // Handle open/close
  useImperativeHandle(ref, () => ({
    open: () => {
      setOpen(true)
      fetchMembers()
    }
  }))

  const handleClose = () => {
    setOpen(false)
  }

  // Fetch members data
  const fetchMembers = async () => {
    try {
      const response = await fetch(`/api/admin/promocode/members?id=${props.promocodeDetail?.Id}&page=${page}&size=${rowsPerPage}`)
      const data = await response.json()
      
      if (response.ok) {
        setMembers(data.members)
        setTotalCount(data.totalCount)
      } else {
        console.error('Failed to fetch members:', data.error)
      }
    } catch (error) {
      console.error('Error fetching members:', error)
    }
  }

  // Handle pagination
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  // Fetch members when page or rowsPerPage changes
  useEffect(() => {
    if (open) {
      fetchMembers()
    }
  }, [page, rowsPerPage])

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle className="flex justify-between items-center">
        <Typography variant="h5">
          Members Using Promocode: {props.promocodeDetail?.PromoCodeText}
        </Typography>
        <IconButton onClick={handleClose} size="small">
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>No</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Used Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {members.map((member, index) => (
                <TableRow key={member.id}>
                  <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                  <TableCell>{member.name}</TableCell>
                  <TableCell>{member.email}</TableCell>
                  <TableCell>{member.phone}</TableCell>
                  <TableCell>
                    {new Date(member.used_date).toLocaleDateString('en-US')}
                  </TableCell>
                </TableRow>
              ))}
              {members.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    No members found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={totalCount}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[10, 25, 50]}
        />
      </DialogContent>
    </Dialog>
  )
})

MembersView.displayName = 'MembersView'

export default MembersView