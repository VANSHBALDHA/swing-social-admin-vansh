'use client'

import { forwardRef, useImperativeHandle, useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
  Card,
  CardContent,
  Divider,
  Avatar,
  Pagination,
  Box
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
  const {refresh, promocodeDetail} = props;
  const [open, setOpen] = useState<boolean>(false)
  const [members, setMembers] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 8 // Show 8 members per page
  

  // Handle open/close
  useImperativeHandle(ref, () => ({
    open: () => {
      setOpen(true)
    }
  }))

  const handleClose = () => {
    setOpen(false)
  }

  // Fetch members data
  const fetchMembers = async () => {
    try {
      console.log(promocodeDetail)
      const response = await fetch(`/api/admin/promocode/members?id=${promocodeDetail?.PromoCodeText}`)
      const data = await response.json()
      
      if (response.ok) {
        console.log(data)
        setMembers(data.members)
        setTotalPages(Math.ceil(data.totalCount / itemsPerPage))
      } else {
        console.error('Failed to fetch members:', data.error)
      }
    } catch (error) {
      console.error('Error fetching members:', error)
    }
  }

  // Handle pagination
  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value)
  }

  // Fetch members when page changes
  useEffect(() => {
    if (promocodeDetail) {
      console.log(promocodeDetail)
      fetchMembers()
    }
  }, [promocodeDetail])

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle className="flex justify-between items-center pb-2">
        <div>
          <Typography variant="h5" className="mb-1">
            Members Using Promocode
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {props.promocodeDetail?.PromoCodeText}
          </Typography>
        </div>
        <IconButton onClick={handleClose} size="small">
          <Close />
        </IconButton>
      </DialogTitle>
      <Divider />

      <DialogContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {members.map((member) => (
            <Card key={member.id} className="shadow-sm">
              <CardContent className="flex items-center gap-4 p-4">
                <Avatar 
                  src={member.Avatar || '/images/avatars/default-avatar.png'} 
                  alt={member.Username}
                  sx={{ width: 56, height: 56 }}
                />
                <div className="flex-grow">
                  <Typography variant="subtitle1" className="font-medium">
                    {member.Username}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" className="mb-1">
                    {member.Email}
                  </Typography>
                </div>
              </CardContent>
            </Card>
          ))}

          {members.length === 0 && (
            <Box className="col-span-2 text-center py-8">
              <Typography color="text.secondary">
                No members found
              </Typography>
            </Box>
          )}
        </div>

        {totalPages > 1 && (
          <Box className="flex justify-center mt-4">
            <Pagination 
              count={totalPages} 
              page={page} 
              onChange={handlePageChange}
              color="primary"
              shape="rounded"
            />
          </Box>
        )}
      </DialogContent>
    </Dialog>
  )
})

MembersView.displayName = 'MembersView'

export default MembersView