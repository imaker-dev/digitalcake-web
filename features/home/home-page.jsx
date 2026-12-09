import React from 'react'
import Navbar from '../layout/navbar'
import HeroSection from './sections/hero/hero-sections'
import ServicesSection from './sections/services/services-section'
import CakeWheelSection from './sections/services/cake-wheel-section'
import AboutReveal from './sections/about/about-reveal'
import ClientLogos from './sections/client/client-logos'
import CaseStudy from './sections/client/case-study'
import ContactExpand from './sections/contact/contact-expand'

const HomePage = () => {
  return (
    <>
      {/* <Navbar /> */}
      <HeroSection />
      <ServicesSection />
      <CakeWheelSection />
      <ClientLogos />
      <AboutReveal />
      <CaseStudy />
      <ContactExpand />
    </>
  )
}

export default HomePage
