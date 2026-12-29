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
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { AdminSessionUser } from "@/types";

const DEMO_AUTH_KEY = "si_demo_auth";

const ENV_LOGIN = process.env.NEXT_PUBLIC_ADMIN_LOGIN || "rockqed";
const ENV_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "123456788";
const ENV_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "rockqed@swoya-istoriya.ru";

export type AuthMode = "demo" | "supabase";

interface LoginResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  mode: AuthMode;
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
  const mode: AuthMode = isSupabaseConfigured ? "supabase" : "demo";
  const [user, setUser] = useState<AdminSessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      try {
        const raw = window.localStorage.getItem(DEMO_AUTH_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { login?: string };
          setUser({ login: parsed.login || ENV_LOGIN });
        }
      } catch {
        // ignore
      }
      setLoading(false);
      return;
    }

    let active = true;
    const supabase = getSupabase();
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        const session = data.session;
        setUser(session?.user ? { login: ENV_LOGIN, email: session.user.email || undefined } : null);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? { login: ENV_LOGIN, email: session.user.email || undefined } : null);
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const login = useCallback(
    async (loginValue: string, password: string): Promise<LoginResult> => {
      const cleanLogin = loginValue.trim();
      if (!cleanLogin || !password) {
        return { ok: false, error: "Введите логин и пароль." };
      }

      if (!isSupabaseConfigured) {
        if (cleanLogin.toLowerCase() === ENV_LOGIN.toLowerCase() && password === ENV_PASSWORD) {
          const sessionUser = { login: ENV_LOGIN };
          try {
            window.localStorage.setItem(DEMO_AUTH_KEY, JSON.stringify(sessionUser));
          } catch {
            // ignore
          }
          setUser(sessionUser);
          return { ok: true };
        }
        return { ok: false, error: "Неверный логин или пароль." };
      }

      let email = "";
      if (cleanLogin.includes("@")) {
        email = cleanLogin;
      } else if (cleanLogin.toLowerCase() === ENV_LOGIN.toLowerCase()) {
        email = ENV_EMAIL;
      } else {
        return { ok: false, error: "Неверный логин или пароль." };
      }

      try {
        const supabase = getSupabase();
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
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
          setUser({ login: cleanLogin, email: data.session.user.email || undefined });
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
    if (!isSupabaseConfigured) {
      try {
        window.localStorage.removeItem(DEMO_AUTH_KEY);
      } catch {
        // ignore
      }
      setUser(null);
      return;
    }
    try {
      await getSupabase().auth.signOut();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ mode, user, loading, login, logout }),
    [mode, user, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
