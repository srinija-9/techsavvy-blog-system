'use client'

import { usePathname } from 'next/navigation';

import React from 'react'
import Navbar from '../components/navbar';


const ClientLayout = ({ children }) => {
  const pathname = usePathname()
  
  return (
    <body>
      {pathname != '/login' && <Navbar />}
      <div className={pathname != '/login' ? 'top-[56px] relative' : ''}>{children}</div>
    </body>
  )
}

export default ClientLayout