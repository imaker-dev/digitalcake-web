import React from 'react'
import ContactExpand from '../home/sections/contact/contact-expand'
import SayHelloHero from './sections/say-hello-hero'

const SayHelloPage = () => {
  return (
    <>
    <SayHelloHero />
      <ContactExpand alwaysOpen />
    </>
  )
}

export default SayHelloPage
