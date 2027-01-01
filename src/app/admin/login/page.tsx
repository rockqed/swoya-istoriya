"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, LockKeyhole, LogIn } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/layout/Logo";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";

export default function AdminLoginPage() {
  const { user, loading, login } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  /**
   * Пока React не ожил, поля и кнопка выключены: иначе на медленном телефоне можно успеть
   * отправить форму до гидратации, и браузер сделает обычный GET с логином и паролем в адресе.
   */
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/admin/portfolio");
    }
  }, [loading, user, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const result = await login(loginValue, password);
      if (!result.ok) {
        setError(result.error || "Не удалось войти.");
        return;
      }
      toast("Добро пожаловать в панель управления!", "success");
      router.replace("/admin/portfolio");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-bg">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-grid opacity-40 mask-fade" />
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary/25 blur-[110px]" />
        <div className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-accent/20 blur-[110px]" />
      </div>

      <header className="container relative flex items-center justify-between py-5">
        <Logo />
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-full px-3.5 text-sm font-semibold text-muted transition hover:bg-surface hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          На сайт
        </Link>
      </header>

      <main className="container relative flex flex-1 items-center justify-center pb-14 pt-2">
        <div className="w-full max-w-md">
          <div className="surface-card p-6 shadow-soft sm:p-8">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent text-[#141414] shadow-lime">
              <LockKeyhole className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-5 font-display text-2xl font-bold text-fg sm:text-[1.7rem]">
              Панель управления
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Вход для администратора сайта «Своя история». Отсюда добавляются работы, цены,
              вопросы и отзывы.
            </p>

            <form className="mt-6 space-y-4" method="post" onSubmit={handleSubmit} noValidate>
              <div>
                <label htmlFor="admin-login" className="label">
                  Логин или email
                </label>
                <input
                  id="admin-login"
                  name="login"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  disabled={!ready}
                  value={loginValue}
                  onChange={(event) => setLoginValue(event.target.value)}
                  placeholder="Логин или email"
                  className="field"
                  aria-invalid={error ? true : undefined}
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="label">
                  Пароль
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    disabled={!ready}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="••••••••"
                    className="field pr-14"
                    aria-invalid={error ? true : undefined}
                  />
                  <button
                    type="button"
                    disabled={!ready}
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                    aria-pressed={showPassword}
                    className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {error ? (
                <p
                  role="alert"
                  className="rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm leading-snug text-red-600 dark:text-red-400"
                >
                  {error}
                </p>
              ) : null}

              <Button type="submit" size="lg" className="w-full" disabled={!ready || submitting}>
                {!ready || submitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  <LogIn className="h-5 w-5" aria-hidden="true" />
                )}
                {!ready ? "Загружаем форму…" : submitting ? "Входим…" : "Войти"}
              </Button>
            </form>

            <p className="mt-6 text-xs leading-relaxed text-muted">
              Используйте логин или email и пароль администратора, указанные при настройке доступа к
              панели.
            </p>
          </div>

          <p className="mt-5 text-center text-xs leading-relaxed text-muted">
            Пароль можно сменить в панели управления в разделе «Доступ», а если вы забыли его совсем —
            сбросить в Supabase (Authentication → Users).
          </p>
        </div>
      </main>
    </div>
  );
}
