"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Navbar from "../features/layout/navbar";
import Footer from "../features/layout/footer";

const AppLayout = ({ children }) => {
  const pathname = usePathname();

  return (
    <>
      <div>
        <Navbar />
      </div>
      <main>
        <div key={pathname}>{children}</div>
      </main>
      <div>
        <Footer />
      </div>
      {/* <WhatsAppChat /> */}
    </>
  );
};

export default AppLayout;