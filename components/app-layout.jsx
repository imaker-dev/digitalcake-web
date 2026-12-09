import React from 'react'
import Navbar from '../features/layout/navbar';
import Footer from '../features/layout/footer';

const AppLayout = ({ children }) => {
  return (
    <>
      <Navbar />
      <main>
        {children}
      </main>
      {/* <Footer /> */}
      {/* <WhatsAppChat /> */}
    </>
  )
}

export default AppLayout
