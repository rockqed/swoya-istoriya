"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getSupabase } from "@/lib/supabase/client";
import type { AdminSessionUser } from "@/types";

/** Домен почты администратора: короткий логин дополняется до email для Supabase Auth. */
const ADMIN_EMAIL_DOMAIN = "swoya-istoriya.ru";

function resolveEmail(loginValue: string): string {
  const value = loginValue.trim();
  if (!value) return "";
  if (value.includes("@")) return value;
  return `${value.toLowerCase()}@${ADMIN_EMAIL_DOMAIN}`;
}

function sessionUser(email?: string | null): AdminSessionUser {
  const clean = (email || "").trim();
  return {
    login: clean ? clean.split("@")[0] : "admin",
    email: clean || undefined,
  };
}

interface LoginResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: AdminSessionUser | null;
  loading: boolean;
  login: (login: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth должен использоваться внутри AuthProvider");
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminSessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let subscription: { unsubscribe: () => void } | null = null;

    try {
      const supabase = getSupabase();
      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (!active) return;
          const current = data.session?.user;
          setUser(current ? sessionUser(current.email) : null);
          setLoading(false);
        })
        .catch(() => {
          if (active) setLoading(false);
        });

      subscription = supabase.auth.onAuthStateChange((_event, session) => {
        const current = session?.user;
        setUser(current ? sessionUser(current.email) : null);
        setLoading(false);
      }).data.subscription;
    } catch {
      if (active) setLoading(false);
    }

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  const login = useCallback(
    async (loginValue: string, password: string): Promise<LoginResult> => {
      const cleanLogin = loginValue.trim();
      if (!cleanLogin || !password) {
        return { ok: false, error: "Введите логин и пароль." };
      }
      const email = resolveEmail(cleanLogin);

      try {
        const supabase = getSupabase();
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) {
          const message =
            /invalid login credentials/i.test(error.message)
              ? "Неверный логин или пароль."
              : /email not confirmed/i.test(error.message)
                ? "Email не подтверждён. Подтвердите пользователя в Supabase → Authentication → Users."
                : `Не удалось войти: ${error.message}`;
          return { ok: false, error: message };
        }
        if (data.session?.user) {
          setUser(sessionUser(data.session.user.email));
        }
        return { ok: true };
      } catch (error) {
        return {
          ok: false,
          error: error instanceof Error ? error.message : "Не удалось выполнить вход.",
        };
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await getSupabase().auth.signOut();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
