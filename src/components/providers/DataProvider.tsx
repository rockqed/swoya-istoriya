"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CATEGORY_ORDER, ITEM_TYPE_ORDER } from "@/config/catalog";
import { defaultPricingRow } from "@/lib/calculator";
import { compressImage, fileToDataUrl } from "@/lib/image";
import {
  seedFaq,
  seedPortfolio,
  seedPricing,
  seedReviews,
  seedSettings,
} from "@/lib/data/seed";
import { getSupabase, isSupabaseConfigured, PORTFOLIO_BUCKET } from "@/lib/supabase/client";
import { clamp, safeNumber, uid } from "@/lib/utils";
import type {
  Category,
  CalculatorSettings,
  FaqItem,
  ItemType,
  PortfolioItem,
  PricingItem,
  ReviewItem,
} from "@/types";

const LS = {
  portfolio: "si_demo_portfolio_v1",
  pricing: "si_demo_pricing_v1",
  settings: "si_demo_settings_v1",
  faq: "si_demo_faq_v1",
  reviews: "si_demo_reviews_v1",
} as const;

export interface PortfolioInput {
  title: string;
  description: string;
  price: number | null;
  category: Category;
  image_url: string;
}

export interface FaqInput {
  id?: string | null;
  question: string;
  answer: string;
}

export interface ReviewInput {
  id?: string | null;
  author: string;
  text: string;
  rating: number;
  source: string;
}

interface DataContextValue {
  mode: "demo" | "supabase";
  loading: boolean;
  error: string | null;
  portfolio: PortfolioItem[];
  pricing: PricingItem[];
  settings: CalculatorSettings;
  faq: FaqItem[];
  reviews: ReviewItem[];
  refresh: () => Promise<void>;
  uploadPortfolioImage: (file: File) => Promise<string>;
  createPortfolio: (input: PortfolioInput) => Promise<void>;
  updatePortfolio: (id: string, input: PortfolioInput) => Promise<void>;
  deletePortfolio: (id: string) => Promise<void>;
  savePricing: (rows: PricingItem[], settings: CalculatorSettings) => Promise<void>;
  saveFaqItem: (input: FaqInput) => Promise<void>;
  deleteFaqItem: (id: string) => Promise<void>;
  saveReviewItem: (input: ReviewInput) => Promise<void>;
  deleteReviewItem: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData должен использоваться внутри DataProvider");
  return ctx;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error(
      "Не удалось сохранить данные в браузере: возможно, закончилось место. Загрузите фото поменьше или очистите данные сайта.",
    );
  }
}

function normalizePricing(rows: PricingItem[] | null | undefined): PricingItem[] {
  return ITEM_TYPE_ORDER.map((type) => {
    const fallback = defaultPricingRow(type);
    const found = rows?.find((row) => row.item_type === type);
    if (!found) return fallback;
    return {
      ...fallback,
      ...found,
      item_type: type,
      base_price: Math.max(0, Math.round(safeNumber(found.base_price, fallback.base_price))),
      price_per_cm2: Math.max(0, safeNumber(found.price_per_cm2, fallback.price_per_cm2)),
      complexity_simple: safeNumber(found.complexity_simple, fallback.complexity_simple),
      complexity_medium: safeNumber(found.complexity_medium, fallback.complexity_medium),
      complexity_complex: safeNumber(found.complexity_complex, fallback.complexity_complex),
      sewing_price: Math.max(0, Math.round(safeNumber(found.sewing_price, fallback.sewing_price))),
    };
  });
}

function normalizeSettings(value: Partial<CalculatorSettings> | null | undefined): CalculatorSettings {
  const rounding = Math.max(0, Math.round(safeNumber(value?.rounding, seedSettings.rounding)));
  const minPrice = Math.max(0, Math.round(safeNumber(value?.minPrice, seedSettings.minPrice)));
  return { rounding, minPrice };
}

function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return fallback;
}

/** Старые демо-категории (до перехода на реальные 11 категорий) → новые. */
const LEGACY_DEMO_CATEGORY: Record<string, Category> = {
  gift: "robes",
  corporate: "logos",
  kids: "toys-metrics",
  auto: "pillows",
  patch: "logos",
};

/** Приводит сохранённые в localStorage демо-работы к актуальным категориям. */
function migrateDemoPortfolio(items: PortfolioItem[]): PortfolioItem[] {
  let changed = false;
  const migrated = items.map((item) => {
    if ((CATEGORY_ORDER as string[]).includes(item.category)) return item;
    const seed = seedPortfolio.find((s) => s.image_url === item.image_url);
    const category = seed?.category ?? LEGACY_DEMO_CATEGORY[item.category] ?? "hoodies";
    changed = true;
    return { ...item, category };
  });
  return changed ? migrated : items;
}

function readDemoPortfolio(): PortfolioItem[] {
  const stored = readJson<PortfolioItem[] | null>(LS.portfolio, null);
  if (!Array.isArray(stored)) return seedPortfolio;
  const migrated = migrateDemoPortfolio(stored);
  if (migrated !== stored) {
    try {
      window.localStorage.setItem(LS.portfolio, JSON.stringify(migrated));
    } catch {
      // не критично: миграция повторится при следующем открытии
    }
  }
  return migrated;
}

/** Путь файла в bucket portfolio-images по его публичному URL (или null). */
function portfolioStoragePath(url: string | null | undefined): string | null {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${PORTFOLIO_BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return null;
  const rawPath = url.slice(index + marker.length).split("?")[0];
  try {
    const path = decodeURIComponent(rawPath);
    return path.startsWith("portfolio/") ? path : null;
  } catch {
    return null;
  }
}

/** Удаляет файл из Storage (не критично: работа из базы уже удалена/обновлена). */
async function removePortfolioFile(url: string | null | undefined): Promise<void> {
  const path = portfolioStoragePath(url);
  if (!path) return;
  try {
    await getSupabase().storage.from(PORTFOLIO_BUCKET).remove([path]);
  } catch {
    // Файл могли удалить вручную — не срываем из-за этого сохранение/удаление работы.
  }
}

function readDemoFaq(): FaqItem[] {
  const stored = readJson<FaqItem[] | null>(LS.faq, null);
  if (!Array.isArray(stored)) return seedFaq;
  // Миграция старых демо-данных: раньше в ответе FAQ был указан мессенджер,
  // которым студия не пользуется. Заменяем на актуальный канал (ВКонтакте).
  return stored.map((item) =>
    typeof item.answer === "string"
      ? { ...item, answer: item.answer.replace(/напишите нам в [^,.]+,? или позвоните/i, "напишите нам во ВКонтакте или позвоните") }
      : item,
  );
}

function readDemoReviews(): ReviewItem[] {
  const stored = readJson<ReviewItem[] | null>(LS.reviews, null);
  return Array.isArray(stored) ? stored : seedReviews;
}

function readDemoPricing(): PricingItem[] {
  return normalizePricing(readJson<PricingItem[] | null>(LS.pricing, null));
}

function readDemoSettings(): CalculatorSettings {
  return normalizeSettings(readJson<Partial<CalculatorSettings> | null>(LS.settings, null));
}

export function DataProvider({ children }: { children: ReactNode }) {
  const mode: "demo" | "supabase" = isSupabaseConfigured ? "supabase" : "demo";

  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(() =>
    isSupabaseConfigured ? [] : seedPortfolio,
  );
  const [pricing, setPricing] = useState<PricingItem[]>(() =>
    isSupabaseConfigured ? seedPricing() : seedPricing(),
  );
  const [settings, setSettings] = useState<CalculatorSettings>(() =>
    isSupabaseConfigured ? seedSettings : seedSettings,
  );
  const [faq, setFaq] = useState<FaqItem[]>(() => (isSupabaseConfigured ? [] : seedFaq));
  const [reviews, setReviews] = useState<ReviewItem[]>(() =>
    isSupabaseConfigured ? [] : seedReviews,
  );
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const loadDemo = useCallback(() => {
    if (!mounted.current) return;
    setPortfolio(readDemoPortfolio());
    setPricing(readDemoPricing());
    setSettings(readDemoSettings());
    setFaq(readDemoFaq());
    setReviews(readDemoReviews());
    setLoading(false);
    setError(null);
  }, []);

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      loadDemo();
      return;
    }
    try {
      const supabase = getSupabase();
      const [portfolioRes, pricingRes, settingsRes, faqRes, reviewsRes] = await Promise.all([
        supabase.from("portfolio").select("*").order("created_at", { ascending: false }),
        supabase.from("pricing").select("*"),
        supabase.from("settings").select("value").eq("key", "calculator").maybeSingle(),
        supabase.from("faq").select("*").order("sort_order", { ascending: true }),
        supabase.from("reviews").select("*").order("created_at", { ascending: false }),
      ]);

      const firstError =
        portfolioRes.error || pricingRes.error || settingsRes.error || faqRes.error || reviewsRes.error;
      if (firstError) {
        throw new Error(
          `Ошибка Supabase: ${firstError.message}. Проверьте, что SQL из supabase/schema.sql выполнен.`,
        );
      }

      if (!mounted.current) return;
      setPortfolio((portfolioRes.data || []) as PortfolioItem[]);
      setPricing(normalizePricing((pricingRes.data || []) as PricingItem[]));
      setSettings(
        normalizeSettings((settingsRes.data?.value || null) as Partial<CalculatorSettings> | null),
      );
      setFaq((faqRes.data || []) as FaqItem[]);
      setReviews((reviewsRes.data || []) as ReviewItem[]);
      setError(null);
    } catch (err) {
      if (mounted.current) {
        setError(errorText(err, "Не удалось загрузить данные из Supabase."));
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [loadDemo]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const uploadPortfolioImage = useCallback(async (file: File): Promise<string> => {
    if (!isSupabaseConfigured) {
      const demoFile = await compressImage(file, { maxSize: 1000, quality: 0.74 });
      return fileToDataUrl(demoFile);
    }
    const compressed = await compressImage(file, { maxSize: 1200, quality: 0.82 });
    const supabase = getSupabase();
    const ext = compressed.type === "image/webp" ? "webp" : "jpg";
    const name =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : uid("img");
    const path = `portfolio/${name}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from(PORTFOLIO_BUCKET)
      .upload(path, compressed, {
        contentType: compressed.type || "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });
    if (uploadError) {
      throw new Error(
        `Не удалось загрузить фото в Supabase Storage: ${uploadError.message}. Проверьте bucket portfolio-images и политики доступа.`,
      );
    }
    const { data } = supabase.storage.from(PORTFOLIO_BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }, []);

  const createPortfolio = useCallback(
    async (input: PortfolioInput) => {
      const clean: PortfolioInput = {
        ...input,
        title: input.title.trim(),
        description: input.description.trim(),
        price: input.price === null || Number.isNaN(input.price) ? null : Math.max(0, Math.round(input.price)),
      };
      if (!isSupabaseConfigured) {
        const current = readDemoPortfolio();
        const item: PortfolioItem = {
          id: uid("work"),
          ...clean,
          created_at: new Date().toISOString(),
        };
        writeJson(LS.portfolio, [item, ...current]);
        loadDemo();
        return;
      }
      const { error: insertError } = await getSupabase().from("portfolio").insert(clean);
      if (insertError) throw new Error(`Не удалось сохранить работу: ${insertError.message}`);
      await refresh();
    },
    [loadDemo, refresh],
  );

  const updatePortfolio = useCallback(
    async (id: string, input: PortfolioInput) => {
      const clean: PortfolioInput = {
        ...input,
        title: input.title.trim(),
        description: input.description.trim(),
        price: input.price === null || Number.isNaN(input.price) ? null : Math.max(0, Math.round(input.price)),
      };
      if (!isSupabaseConfigured) {
        const current = readDemoPortfolio();
        writeJson(
          LS.portfolio,
          current.map((item) => (item.id === id ? { ...item, ...clean } : item)),
        );
        loadDemo();
        return;
      }
      const supabase = getSupabase();
      const { data: existing } = await supabase
        .from("portfolio")
        .select("image_url")
        .eq("id", id)
        .maybeSingle();
      const { error: updateError } = await supabase.from("portfolio").update(clean).eq("id", id);
      if (updateError) throw new Error(`Не удалось обновить работу: ${updateError.message}`);
      const oldUrl = (existing as { image_url?: string } | null)?.image_url;
      if (oldUrl && portfolioStoragePath(oldUrl) !== portfolioStoragePath(clean.image_url)) {
        await removePortfolioFile(oldUrl);
      }
      await refresh();
    },
    [loadDemo, refresh],
  );

  const deletePortfolio = useCallback(
    async (id: string) => {
      if (!isSupabaseConfigured) {
        const current = readDemoPortfolio();
        writeJson(
          LS.portfolio,
          current.filter((item) => item.id !== id),
        );
        loadDemo();
        return;
      }
      const supabase = getSupabase();
      const { data: existing } = await supabase
        .from("portfolio")
        .select("image_url")
        .eq("id", id)
        .maybeSingle();
      const { error: deleteError } = await supabase.from("portfolio").delete().eq("id", id);
      if (deleteError) throw new Error(`Не удалось удалить работу: ${deleteError.message}`);
      await removePortfolioFile((existing as { image_url?: string } | null)?.image_url);
      await refresh();
    },
    [loadDemo, refresh],
  );

  const savePricing = useCallback(
    async (rows: PricingItem[], nextSettings: CalculatorSettings) => {
      const cleanRows = normalizePricing(rows);
      const cleanSettings = normalizeSettings(nextSettings);
      if (!isSupabaseConfigured) {
        writeJson(LS.pricing, cleanRows);
        writeJson(LS.settings, cleanSettings);
        loadDemo();
        return;
      }
      const supabase = getSupabase();
      const payload = cleanRows.map((row) => ({
        item_type: row.item_type,
        base_price: row.base_price,
        price_per_cm2: row.price_per_cm2,
        complexity_simple: row.complexity_simple,
        complexity_medium: row.complexity_medium,
        complexity_complex: row.complexity_complex,
        sewing_price: row.sewing_price,
      }));
      const { error: pricingError } = await supabase
        .from("pricing")
        .upsert(payload, { onConflict: "item_type" });
      if (pricingError) {
        throw new Error(`Не удалось сохранить цены: ${pricingError.message}`);
      }
      const { error: settingsError } = await supabase
        .from("settings")
        .upsert({ key: "calculator", value: cleanSettings }, { onConflict: "key" });
      if (settingsError) {
        throw new Error(`Не удалось сохранить настройки калькулятора: ${settingsError.message}`);
      }
      await refresh();
    },
    [loadDemo, refresh],
  );

  const saveFaqItem = useCallback(
    async (input: FaqInput) => {
      const question = input.question.trim();
      const answer = input.answer.trim();
      if (!question || !answer) throw new Error("Заполните вопрос и ответ.");
      if (!isSupabaseConfigured) {
        const current = readDemoFaq();
        if (input.id) {
          writeJson(
            LS.faq,
            current.map((item) => (item.id === input.id ? { ...item, question, answer } : item)),
          );
        } else {
          writeJson(LS.faq, [...current, { id: uid("faq"), question, answer }]);
        }
        loadDemo();
        return;
      }
      const supabase = getSupabase();
      if (input.id) {
        const { error: updateError } = await supabase
          .from("faq")
          .update({ question, answer })
          .eq("id", input.id);
        if (updateError) throw new Error(`Не удалось обновить вопрос: ${updateError.message}`);
      } else {
        const { error: insertError } = await supabase
          .from("faq")
          .insert({ question, answer, sort_order: faq.length + 1 });
        if (insertError) throw new Error(`Не удалось добавить вопрос: ${insertError.message}`);
      }
      await refresh();
    },
    [faq.length, loadDemo, refresh],
  );

  const deleteFaqItem = useCallback(
    async (id: string) => {
      if (!isSupabaseConfigured) {
        writeJson(
          LS.faq,
          readDemoFaq().filter((item) => item.id !== id),
        );
        loadDemo();
        return;
      }
      const { error: deleteError } = await getSupabase().from("faq").delete().eq("id", id);
      if (deleteError) throw new Error(`Не удалось удалить вопрос: ${deleteError.message}`);
      await refresh();
    },
    [loadDemo, refresh],
  );

  const saveReviewItem = useCallback(
    async (input: ReviewInput) => {
      const author = input.author.trim();
      const text = input.text.trim();
      const source = input.source.trim() || "Покупатель";
      const rating = clamp(Math.round(safeNumber(input.rating, 5)), 1, 5);
      if (!author || !text) throw new Error("Укажите имя автора и текст отзыва.");
      if (!isSupabaseConfigured) {
        const current = readDemoReviews();
        if (input.id) {
          writeJson(
            LS.reviews,
            current.map((item) =>
              item.id === input.id ? { ...item, author, text, source, rating } : item,
            ),
          );
        } else {
          writeJson(LS.reviews, [
            { id: uid("review"), author, text, source, rating, created_at: new Date().toISOString() },
            ...current,
          ]);
        }
        loadDemo();
        return;
      }
      const supabase = getSupabase();
      if (input.id) {
        const { error: updateError } = await supabase
          .from("reviews")
          .update({ author, text, source, rating })
          .eq("id", input.id);
        if (updateError) throw new Error(`Не удалось обновить отзыв: ${updateError.message}`);
      } else {
        const { error: insertError } = await supabase
          .from("reviews")
          .insert({ author, text, source, rating });
        if (insertError) throw new Error(`Не удалось добавить отзыв: ${insertError.message}`);
      }
      await refresh();
    },
    [loadDemo, refresh],
  );

  const deleteReviewItem = useCallback(
    async (id: string) => {
      if (!isSupabaseConfigured) {
        writeJson(
          LS.reviews,
          readDemoReviews().filter((item) => item.id !== id),
        );
        loadDemo();
        return;
      }
      const { error: deleteError } = await getSupabase().from("reviews").delete().eq("id", id);
      if (deleteError) throw new Error(`Не удалось удалить отзыв: ${deleteError.message}`);
      await refresh();
    },
    [loadDemo, refresh],
  );

  const value = useMemo<DataContextValue>(
    () => ({
      mode,
      loading,
      error,
      portfolio,
      pricing,
      settings,
      faq,
      reviews,
      refresh,
      uploadPortfolioImage,
      createPortfolio,
      updatePortfolio,
      deletePortfolio,
      savePricing,
      saveFaqItem,
      deleteFaqItem,
      saveReviewItem,
      deleteReviewItem,
    }),
    [
      mode,
      loading,
      error,
      portfolio,
      pricing,
      settings,
      faq,
      reviews,
      refresh,
      uploadPortfolioImage,
      createPortfolio,
      updatePortfolio,
      deletePortfolio,
      savePricing,
      saveFaqItem,
      deleteFaqItem,
      saveReviewItem,
      deleteReviewItem,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
