import React from "react";
import AllInOne from "./sections/all-in-one";
import HowWeThink from "./sections/how-we-think";
import Founders from "./founders";
import AboutHero from "./about-hero";
import AboutReveal from "../home/sections/about/about-reveal";

const AboutPage = () => {
  return (
    <>
      <AboutHero />
      <AboutReveal />
      <AllInOne />
      <HowWeThink />
      <Founders />
    </>
  );
};

export default AboutPage;
