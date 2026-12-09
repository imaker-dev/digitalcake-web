"use client";

import { Suspense } from "react";
import AppLayout from "./app-layout";
import SplashScreen from '../features/layout/splash-screen'
export default function ClientProviders({ children }) {
  return (
    <Suspense fallback={<SplashScreen />}>
      <AppLayout>{children}</AppLayout>
    </Suspense>
  );
}
