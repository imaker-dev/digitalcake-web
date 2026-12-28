import React from 'react'
import HeroSection from './sections/hero/hero-sections'
import IndustriesSection from './sections/industries/industries-section'
import CakeWheelSection from './sections/services/cake-wheel-section'
import AboutReveal from './sections/about/about-reveal'
import ClientLogos from './sections/client/client-logos'
import CaseStudy from './sections/client/case-study'
import ContactExpand from './sections/contact/contact-expand'
import HowWeWorkSection from './sections/how-we-work-section'

const HomePage = () => {
  return (
    <>
      <HeroSection />
      <IndustriesSection />
      <CakeWheelSection />
      <ClientLogos />
      <AboutReveal />
      <HowWeWorkSection />
      <CaseStudy />
      <ContactExpand />
    </>
  )
}

export default HomePage
