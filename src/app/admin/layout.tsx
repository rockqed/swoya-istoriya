import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminProviders } from "@/components/providers/AdminProviders";

export const metadata: Metadata = {
  title: "Панель управления",
  description: "Панель управления сайтом студии «Своя история».",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminProviders>
      <div className="min-h-dvh bg-bg text-fg">{children}</div>
    </AdminProviders>
  );
}
