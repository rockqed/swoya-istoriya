"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { ToastProvider } from "./ToastProvider";
import { DataProvider } from "./DataProvider";

/** Провайдеры публичного сайта: без авторизации админки. */
export function SiteProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <DataProvider>{children}</DataProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
