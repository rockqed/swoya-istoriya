"use client";

import type { ReactNode } from "react";
import { AuthProvider, useAuth } from "./AuthProvider";
import { DataProvider } from "./DataProvider";
import { ToastProvider } from "./ToastProvider";

/**
 * Данные из Supabase грузим только после входа: на странице логина (особенно на телефоне)
 * пять параллельных запросов к базе только мешают форме и входу.
 */
function AdminDataGate({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return <>{children}</>;
  return <DataProvider>{children}</DataProvider>;
}

/**
 * Провайдеры панели управления. Здесь намеренно нет framer-motion (MotionConfig):
 * страница входа не должна тянуть его в стартовый бандл — на телефоне это заметная
 * часть загрузки. Анимации конкретных разделов подключаются вместе с ними.
 */
export function AdminProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <AdminDataGate>{children}</AdminDataGate>
      </AuthProvider>
    </ToastProvider>
  );
}
