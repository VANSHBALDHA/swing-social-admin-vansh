import 'react-perfect-scrollbar/dist/css/styles.css'
import type { ChildrenType } from '@core/types'
import '@/app/globals.css'
import '@assets/iconify-icons/generated-icons.css'
import { ToastContainer } from 'react-toastify'

export const metadata = {
  title: 'Swing Social Admin',
  description: 'A modern social platform for open-minded connections and lifestyle sharing.'
}

const RootLayout = ({ children }: ChildrenType) => {
  const direction = 'ltr'

  return (
    <html id='__next' dir={direction}>
      <ToastContainer autoClose={1000} />
      <body className='flex is-full min-bs-full flex-auto flex-col'>{children}</body>
    </html>
  )
}

export default RootLayout
