"use client";

import { Suspense } from "react";
import AppLayout from "./app-layout";
import SplashScreen from '../features/layout/splash-screen'
import SmoothScroll from '@/features/layout/smooth-scroll'
export default function ClientProviders({ children }) {
  return (
    <Suspense fallback={<SplashScreen />}>
      <SmoothScroll />
      <AppLayout>{children}</AppLayout>
    </Suspense>
  );
}
