'use client'

import { useEffect, useState } from 'react'
import {
  useMediaQuery,
  Input,
  Button,
  Typography,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle
} from '@mui/material'

export default function ResponsivePage() {
  const isMobile = useMediaQuery('(max-width: 480px)')
  const [id, setId] = useState<string>('')
  const [data, setData] = useState<any[]>([])
  const [editStatus, setEditStatus] = useState<string>('')
  const [price, setPrice] = useState<string>('')
  const [title, setTitle] = useState<string>('')
  const [description, setDescription] = useState<string>('')
  const [link, setLink] = useState<string>('')
  const [categories, setCategories] = useState<any[]>([])
  const [category, setCategory] = useState<string>('')
  const [openModal, setOpenModal] = useState(false)
  const [openEdit, setOpenEdit] = useState(false)
  const [refresh, setRefresh] = useState(false)
  const [openImageModal, setOpenImageModal] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [active, setActive] = useState<boolean>(false)

  // New state for delete confirmation modal
  const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState<string>('')

  // Fetch product data and categories
  const getIdFromParam = async () => {
    const dataResponse = await fetch('/api/admin/marketplace/user', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    }).then(res => res.json())

    const categoriesResponse = await fetch('/api/admin/marketplace/category', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    }).then(res => res.json())
    console.log(dataResponse)

    setData(dataResponse.error ? [] : dataResponse.products)
    setCategories(categoriesResponse.products)
    console.log(categoriesResponse.products)
  }

  // Fetch data when component mounts
  useEffect(() => {
    getIdFromParam()
  }, [refresh])

  // Handlers for form input changes
  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => setPrice(e.target.value)
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)
  const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => setDescription(e.target.value)
  const handleLinkChange = (e: React.ChangeEvent<HTMLInputElement>) => setLink(e.target.value)
  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCategory(e.target.value) // Update the category state with the selected value
  }

  // Edit product details
  const onEdit = (product: any) => {
    setEditStatus(product.Id)
    setPrice(product.Price)
    setTitle(product.Title)
    setDescription(product.Description)
    setCategory(product.Category)
    setLink(product.ExternalURL)
    setActive(product.Active)
  }

  // Save updated product details
  const onSave = async (productId: string) => {
    const result = await fetch('/api/admin/marketplace/edit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId,
        price,
        title,
        description,
        link,
        category,
        active
      })
    })

    if (result.ok) {
      setRefresh(!refresh)
    }
  }

  // Open delete confirmation modal
  const openDeleteConfirmation = (productId: string) => {
    setProductToDelete(productId)
    setDeleteConfirmationOpen(true)
  }

  // Close delete confirmation modal
  const closeDeleteConfirmation = () => {
    setProductToDelete('')
    setDeleteConfirmationOpen(false)
  }

  // Delete product after confirmation
  const onDelete = async () => {
    // const result = await fetch('/api/admin/marketplace/delete', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ productId: productToDelete })
    // })
    // if (result.ok) {
    //   setRefresh(!refresh)
    //   closeDeleteConfirmation()
    // }
  }

  // Open image modal
  const openChangeImageModal = (product: any) => {
    setSelectedProduct(product)
    setOpenImageModal(true)
  }

  return (
    <>
      <Card sx={{ mt: 8, p: 3 }}>
        {data.length > 0 ? (
          data.map((item: any, index: number) => (
            <Card key={index} sx={{ mb: 3, p: 2, display: 'flex', alignItems: 'center', gap: 3 }}>
              <div onClick={() => openChangeImageModal(item)} style={{ cursor: 'pointer' }}>
                <img src={item.CoverImageUrl} alt='Product' style={{ width: '100px', borderRadius: '8px' }} />
              </div>

              <CardContent sx={{ flex: 1 }}>
                <Typography variant='body1'>
                  <strong>Price:</strong>{' '}
                  {editStatus === item.Id && openEdit ? (
                    <Input
                      value={price}
                      onChange={handlePriceChange}
                      style={{ backgroundColor: 'white', color: '#312d4b', width: '100%' }}
                    />
                  ) : (
                    `$${item.Price}`
                  )}
                </Typography>
                <Typography variant='body1'>
                  <strong>Title:</strong>{' '}
                  {editStatus === item.Id && openEdit ? (
                    <Input
                      value={title}
                      onChange={handleTitleChange}
                      style={{ backgroundColor: 'white', color: '#312d4b', width: '100%' }}
                    />
                  ) : (
                    item.Title
                  )}
                </Typography>
                <Typography variant='body1'>
                  <strong>Description:</strong>{' '}
                  {editStatus === item.Id && openEdit ? (
                    <Input
                      value={description}
                      onChange={handleDescriptionChange}
                      style={{ backgroundColor: 'white', color: '#312d4b', width: '100%' }}
                    />
                  ) : (
                    item.Description
                  )}
                </Typography>
                <Typography variant='body1'>
                  <strong>Category:</strong>{' '}
                  {editStatus === item.Id && openEdit ? (
                    <select
                      value={category}
                      onChange={e => setCategory(e.target.value)}
                      style={{
                        backgroundColor: 'white',
                        color: '#312d4b',
                        width: '100%',
                        padding: '8px',
                        borderRadius: '4px',
                        border: '1px solid #ccc'
                      }}
                    >
                      {categories.length > 0 ? (
                        categories.map((cat: any, idx: number) => (
                          <option key={idx} value={cat.id}>
                            {cat.Category}
                          </option>
                        ))
                      ) : (
                        <option disabled>No Categories Available</option>
                      )}
                    </select>
                  ) : (
                    item.Category || 'Unknown'
                  )}
                </Typography>
                <Typography variant='body1'>
                  <strong>Creator:</strong>{' '}
                  {/* {editStatus === item.Id && openEdit ? (
                    <Input
                      value={description}
                      onChange={handleDescriptionChange}
                      style={{ backgroundColor: 'white', color: '#312d4b', width: '100%' }}
                    />
                  ) : ( */}
                  {item.Username}
                  {/* )} */}
                </Typography>
              </CardContent>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {editStatus === item.Id && openEdit ? (
                  <Button variant='contained' onClick={() => onSave(item.Id)}>
                    Save
                  </Button>
                ) : null}
                <Button
                  variant='outlined'
                  onClick={() => {
                    onEdit(item)
                    setOpenEdit(!openEdit)
                  }}
                >
                  {editStatus === item.Id && openEdit ? 'Close' : 'Edit'}
                </Button>
                <Button variant='contained' color='error' onClick={() => openDeleteConfirmation(item.Id)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))
        ) : (
          <Typography variant='body1' color='text.secondary'>
            No Products Found
          </Typography>
        )}
      </Card>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteConfirmationOpen} onClose={closeDeleteConfirmation}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>Are you sure you want to delete this product?</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteConfirmation} color='primary'>
            Cancel
          </Button>
          <Button onClick={onDelete} color='error'>
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
