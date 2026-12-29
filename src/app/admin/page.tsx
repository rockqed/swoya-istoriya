"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

/** /admin — просто перенаправляет в портфолио или на страницу входа. */
export default function AdminIndexPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    router.replace(user ? "/admin/portfolio" : "/admin/login");
  }, [loading, user, router]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 px-4 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-primary dark:text-accent" aria-hidden="true" />
      <p className="text-sm text-muted">Открываем панель управления…</p>
    </div>
  );
}
