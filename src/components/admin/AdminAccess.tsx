"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Check,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { getSupabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const ADMIN_EMAIL_DOMAIN = "swoya-istoriya.ru";
const MIN_PASSWORD_LENGTH = 8;

interface AdminRow {
  user_id: string;
  email: string;
  created_at: string;
  is_self: boolean;
}

function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "object" && error && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return fallback;
}

function passwordErrorMessage(message: string): string {
  if (/should be different from the old password/i.test(message)) {
    return "Новый пароль должен отличаться от текущего.";
  }
  if (/should be at least|password.*short/i.test(message)) {
    return `Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов.`;
  }
  if (/weak password|password should be/i.test(message)) {
    return "Слишком простой пароль — используйте буквы и цифры, не короче 8 символов.";
  }
  if (/not authenticated|session/i.test(message)) {
    return "Сессия истекла — войдите в панель заново.";
  }
  return `Не удалось изменить пароль: ${message}`;
}

function normalizeLogin(value: string): string {
  return value.trim().toLowerCase();
}

function previewEmail(loginValue: string): string {
  const clean = normalizeLogin(loginValue);
  if (!clean) return "";
  return clean.includes("@") ? clean : `${clean}@${ADMIN_EMAIL_DOMAIN}`;
}

function formatCreatedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
}

function PasswordInput({
  id,
  label,
  value,
  onChange,
  autoComplete,
  disabled,
  invalid,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          disabled={disabled}
          placeholder="••••••••"
          aria-invalid={invalid ? true : undefined}
          className={cn("field pr-14", invalid && "border-red-500/70 focus:border-red-500")}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
          aria-pressed={visible}
          className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-muted transition hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent"
        >
          {visible ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}

export function AdminAccess() {
  const { user } = useAuth();
  const { toast } = useToast();

  /* --------------------------- смена пароля --------------------------- */

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaving, setPasswordSaving] = useState(false);

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (passwordSaving) return;
    setPasswordError(null);

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(`Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Пароли не совпадают — введите новый пароль ещё раз.");
      return;
    }

    setPasswordSaving(true);
    try {
      const { error } = await getSupabase().auth.updateUser({ password: newPassword });
      if (error) {
        setPasswordError(passwordErrorMessage(error.message));
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      toast("Пароль изменён. При следующем входе используйте новый пароль.", "success");
    } catch (error) {
      setPasswordError(errorText(error, "Не удалось изменить пароль."));
    } finally {
      setPasswordSaving(false);
    }
  }

  /* ------------------------- администраторы -------------------------- */

  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [adminsLoading, setAdminsLoading] = useState(true);
  const [adminsError, setAdminsError] = useState<string | null>(null);

  const loadAdmins = useCallback(async () => {
    setAdminsLoading(true);
    setAdminsError(null);
    try {
      const { data, error } = await getSupabase().rpc("list_admins");
      if (error) throw error;
      setAdmins((data as AdminRow[] | null) ?? []);
    } catch (error) {
      setAdminsError(errorText(error, "Не удалось загрузить список администраторов."));
    } finally {
      setAdminsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAdmins();
  }, [loadAdmins]);

  const [formOpen, setFormOpen] = useState(false);
  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [passwordErrorNew, setPasswordErrorNew] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function openForm() {
    setLoginValue("");
    setPassword("");
    setLoginError(null);
    setPasswordErrorNew(null);
    setFormError(null);
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;
    setFormOpen(false);
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setFormError(null);

    const login = normalizeLogin(loginValue);
    let hasError = false;
    if (!login) {
      setLoginError("Укажите логин или email нового администратора.");
      hasError = true;
    } else if (!login.includes("@") && !/^[a-z0-9][a-z0-9._+-]*$/.test(login)) {
      setLoginError("Логин может содержать латинские буквы, цифры, точку, дефис и подчёркивание.");
      hasError = true;
    } else if (login.includes("@") && !/^[a-z0-9][a-z0-9._+-]*@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(login)) {
      setLoginError("Проверьте email — похоже, в адресе опечатка.");
      hasError = true;
    } else {
      setLoginError(null);
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setPasswordErrorNew(`Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов.`);
      hasError = true;
    } else {
      setPasswordErrorNew(null);
    }
    if (hasError) return;

    setSaving(true);
    try {
      const { data, error } = await getSupabase().rpc("create_admin", {
        p_login: login,
        p_password: password,
      });
      if (error) {
        setFormError(error.message || "Не удалось создать администратора.");
        return;
      }
      const createdEmail =
        data && typeof data === "object" && "email" in data
          ? String((data as { email: unknown }).email)
          : previewEmail(login);
      setFormOpen(false);
      toast(`Администратор добавлен: ${createdEmail}. Пароль — тот, что вы указали.`, "success");
      await loadAdmins();
    } catch (error) {
      setFormError(errorText(error, "Не удалось создать администратора."));
    } finally {
      setSaving(false);
    }
  }

  const [deleteTarget, setDeleteTarget] = useState<AdminRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDelete() {
    if (!deleteTarget || deleting) return;
    setDeleteError(null);
    setDeleting(true);
    try {
      const { error } = await getSupabase().rpc("remove_admin", { p_user_id: deleteTarget.user_id });
      if (error) {
        setDeleteError(error.message || "Не удалось удалить администратора.");
        return;
      }
      toast(`Администратор ${deleteTarget.email} удалён`, "success");
      setDeleteTarget(null);
      await loadAdmins();
    } catch (error) {
      setDeleteError(errorText(error, "Не удалось удалить администратора."));
    } finally {
      setDeleting(false);
    }
  }

  const currentEmail = user?.email || user?.login || "администратор";
  const emailPreview = previewEmail(loginValue);

  return (
    <div>
      {/* Заголовок */}
      <div>
        <h1 className="font-display text-2xl font-bold text-fg sm:text-3xl">Доступ к панели</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
          Здесь можно сменить свой пароль и добавить новых администраторов сайта. Пароли хранятся
          в Supabase в зашифрованном виде и нигде не показываются.
        </p>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2 lg:items-start">
        {/* Смена своего пароля */}
        <section className="surface-card p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-primary dark:text-accent" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-fg">Сменить свой пароль</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Вы вошли как <span className="font-semibold text-fg">{currentEmail}</span>. Новый пароль
            понадобится при следующем входе — текущая сессия останется активной.
          </p>

          <form className="mt-5 space-y-4" onSubmit={handlePasswordSubmit} noValidate>
            <PasswordInput
              id="access-new-password"
              label="Новый пароль"
              value={newPassword}
              onChange={(value) => {
                setNewPassword(value);
                if (passwordError) setPasswordError(null);
              }}
              autoComplete="new-password"
              disabled={passwordSaving}
              invalid={Boolean(passwordError)}
            />
            <PasswordInput
              id="access-confirm-password"
              label="Повторите новый пароль"
              value={confirmPassword}
              onChange={(value) => {
                setConfirmPassword(value);
                if (passwordError) setPasswordError(null);
              }}
              autoComplete="new-password"
              disabled={passwordSaving}
              invalid={Boolean(passwordError)}
            />

            {passwordError ? (
              <p
                role="alert"
                className="rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm leading-snug text-red-600 dark:text-red-400"
              >
                {passwordError}
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-muted">
                Не короче {MIN_PASSWORD_LENGTH} символов. Лучше использовать буквы разного регистра,
                цифры и знаки — например, фразу, которую легко запомнить.
              </p>
            )}

            <Button type="submit" disabled={passwordSaving || !newPassword || !confirmPassword}>
              {passwordSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LockKeyhole className="h-4 w-4" aria-hidden="true" />
              )}
              {passwordSaving ? "Сохраняем…" : "Изменить пароль"}
            </Button>
          </form>
        </section>

        {/* Список администраторов */}
        <section className="surface-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-primary dark:text-accent" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-fg">Администраторы</h2>
            </div>
            <Button variant="outline" size="sm" onClick={openForm}>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Добавить
            </Button>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            У каждого администратора свой логин и пароль. Новый пользователь может войти в панель
            сразу после добавления.
          </p>

          {adminsLoading ? (
            <p className="mt-5 flex items-center gap-2 text-sm text-muted">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Загружаем список…
            </p>
          ) : adminsError ? (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm leading-snug text-red-600 dark:text-red-400"
            >
              <p>{adminsError}</p>
              <button
                type="button"
                onClick={() => void loadAdmins()}
                className="mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-2"
              >
                Попробовать снова
              </button>
            </div>
          ) : admins.length === 0 ? (
            <p className="mt-5 text-sm text-muted">Администраторов пока нет.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {admins.map((admin) => (
                <li
                  key={admin.user_id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/50 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="break-all text-sm font-semibold text-fg">{admin.email}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {admin.is_self
                        ? "Это вы"
                        : formatCreatedAt(admin.created_at)
                          ? `Добавлен ${formatCreatedAt(admin.created_at)}`
                          : "Администратор"}
                    </p>
                  </div>
                  {admin.is_self ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary dark:bg-accent/10 dark:text-accent">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Ваш аккаунт
                    </span>
                  ) : (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        setDeleteError(null);
                        setDeleteTarget(admin);
                      }}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Удалить
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}

          <p className="mt-4 flex items-start gap-2 rounded-2xl bg-primary/[0.06] px-4 py-3 text-xs leading-relaxed text-muted dark:bg-accent/[0.06]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-accent" aria-hidden="true" />
            Регистрация новых пользователей в Supabase выключена: создать администратора может только
            тот, у кого уже есть доступ.
          </p>
        </section>
      </div>

      {/* Модалка: новый администратор */}
      <Modal open={formOpen} onClose={closeForm} size="md" title="Новый администратор">
        <form onSubmit={handleCreate} noValidate className="p-5 sm:p-6">
          <div>
            <label htmlFor="access-login" className="label">
              Логин или email <span className="text-red-500">*</span>
            </label>
            <input
              id="access-login"
              type="text"
              value={loginValue}
              onChange={(event) => {
                setLoginValue(event.target.value);
                if (loginError) setLoginError(null);
                if (formError) setFormError(null);
              }}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              disabled={saving}
              placeholder="Например, irina"
              aria-invalid={loginError ? true : undefined}
              aria-describedby="access-login-hint"
              className={cn("field", loginError && "border-red-500/70 focus:border-red-500")}
            />
            {loginError ? (
              <p role="alert" className="mt-1.5 text-sm text-red-500">
                {loginError}
              </p>
            ) : (
              <p id="access-login-hint" className="mt-1.5 text-xs leading-relaxed text-muted">
                {emailPreview ? (
                  <>
                    Вход будет с логином <span className="font-semibold text-fg">{loginValue.trim()}</span>{" "}
                    и почтой <span className="font-semibold text-fg">{emailPreview}</span>.
                  </>
                ) : (
                  <>
                    Короткий логин дополнится до @{ADMIN_EMAIL_DOMAIN} — его и нужно будет вводить на
                    странице входа. Можно указать и полный email.
                  </>
                )}
              </p>
            )}
          </div>

          <div className="mt-4">
            <PasswordInput
              id="access-create-password"
              label="Пароль"
              value={password}
              onChange={(value) => {
                setPassword(value);
                if (passwordErrorNew) setPasswordErrorNew(null);
                if (formError) setFormError(null);
              }}
              autoComplete="new-password"
              disabled={saving}
              invalid={Boolean(passwordErrorNew)}
            />
            {passwordErrorNew ? (
              <p role="alert" className="mt-1.5 text-sm text-red-500">
                {passwordErrorNew}
              </p>
            ) : (
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                Не короче {MIN_PASSWORD_LENGTH} символов. Передайте логин и пароль новому
                администратору — он сможет сменить пароль в этом разделе.
              </p>
            )}
          </div>

          {formError ? (
            <p
              role="alert"
              className="mt-4 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm leading-snug text-red-600 dark:text-red-400"
            >
              {formError}
            </p>
          ) : null}

          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={closeForm} disabled={saving} className="w-full sm:w-auto">
              Отмена
            </Button>
            <Button type="submit" disabled={saving} className="w-full sm:w-auto">
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <UserPlus className="h-4 w-4" aria-hidden="true" />
              )}
              {saving ? "Создаём…" : "Добавить администратора"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Модалка: удаление администратора */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        size="md"
        title="Удалить администратора?"
      >
        <div className="p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-fg">
            {deleteTarget ? (
              <>
                Пользователь <span className="font-semibold">{deleteTarget.email}</span> потеряет
                доступ к панели управления. Его данные и работы на сайте останутся на месте.
              </>
            ) : null}
          </p>
          {deleteError ? (
            <p
              role="alert"
              className="mt-4 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm leading-snug text-red-600 dark:text-red-400"
            >
              {deleteError}
            </p>
          ) : null}
          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              className="w-full sm:w-auto"
            >
              Отмена
            </Button>
            <Button variant="danger" onClick={() => void handleDelete()} disabled={deleting} className="w-full sm:w-auto">
              {deleting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="h-4 w-4" aria-hidden="true" />
              )}
              {deleting ? "Удаляем…" : "Удалить доступ"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
