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
import { ITEM_TYPE_ORDER } from "@/config/catalog";
import { defaultPricingRow } from "@/lib/calculator";
import { cloneDefaultCategories, normalizeCategories, validateCategories } from "@/lib/categories";
import { compressImage } from "@/lib/image";
import { seedPricing, seedSettings } from "@/lib/data/seed";
import { getSupabase, PORTFOLIO_BUCKET } from "@/lib/supabase/client";
import { clamp, safeNumber, uid } from "@/lib/utils";
import type {
  Category,
  CategoryInfo,
  CalculatorSettings,
  FaqItem,
  ItemType,
  PortfolioItem,
  PricingItem,
  ReviewItem,
} from "@/types";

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
  loading: boolean;
  /** Отдельные флаги для «вторичных» данных, чтобы портфолио не ждало их загрузки. */
  pricingLoading: boolean;
  faqLoading: boolean;
  reviewsLoading: boolean;
  error: string | null;
  categories: CategoryInfo[];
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
  movePortfolioItem: (id: string, to: Category) => Promise<void>;
  movePortfolioCategory: (from: Category, to: Category) => Promise<number>;
  saveCategories: (categories: CategoryInfo[]) => Promise<void>;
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
  const priorityPercent = Math.min(
    500,
    Math.max(0, Math.round(safeNumber(value?.priorityPercent, seedSettings.priorityPercent))),
  );
  return { rounding, minPrice, priorityPercent };
}

interface QueryErrorLike {
  message?: string | null;
}

const NETWORK_ERROR_TEXT = "Сервер не ответил. Проверьте соединение с интернетом и попробуйте ещё раз.";

function isTransientError(error: QueryErrorLike | null | undefined): boolean {
  const message = String(error?.message || "");
  return /AbortError|TimeoutError|FetchError|Failed to fetch|NetworkError|Load failed|network request failed|aborted|ERR_TIMED_OUT|ERR_CONNECTION/i.test(
    message,
  );
}

function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    if (error.name === "AbortError" || isTransientError({ message: error.message })) {
      return NETWORK_ERROR_TEXT;
    }
    return error.message;
  }
  if (typeof error === "object" && error && "message" in error) {
    const message = String((error as { message: unknown }).message);
    return isTransientError({ message }) ? NETWORK_ERROR_TEXT : message;
  }
  return fallback;
}

/**
 * Таймаут одной попытки и повторы: на нестабильной сети (мобильный интернет, прокси) отдельное
 * соединение к Supabase иногда «зависает» — новая попытка обычно проходит сразу.
 */
const DATA_ATTEMPT_TIMEOUT_MS = 5000;
const DATA_ATTEMPTS = 3;
const DATA_RETRY_PAUSE_MS = 250;
const DATA_CACHE_KEY = "si-data-cache-v1";

interface DataCache {
  categories?: CategoryInfo[];
  portfolio?: PortfolioItem[];
  pricing?: PricingItem[];
  settings?: CalculatorSettings;
  faq?: FaqItem[];
  reviews?: ReviewItem[];
}

function readDataCache(): DataCache | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DATA_CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed as DataCache;
  } catch {
    return null;
  }
}

async function fetchResilient<T extends { error: QueryErrorLike | null }>(
  run: (signal: AbortSignal) => PromiseLike<T>,
): Promise<T> {
  let lastResult: T | null = null;
  let lastError: unknown = null;

  for (let attempt = 0; attempt < DATA_ATTEMPTS; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), DATA_ATTEMPT_TIMEOUT_MS);
    try {
      const res = await run(controller.signal);
      lastResult = res;
      lastError = null;
      if (!isTransientError(res.error)) return res;
    } catch (err) {
      lastResult = null;
      lastError = err;
    } finally {
      clearTimeout(timer);
    }
    if (attempt < DATA_ATTEMPTS - 1) {
      await new Promise((resolve) => setTimeout(resolve, DATA_RETRY_PAUSE_MS));
    }
  }

  if (lastResult) return lastResult;
  throw lastError instanceof Error ? lastError : new Error(NETWORK_ERROR_TEXT);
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

export function DataProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<CategoryInfo[]>(() => cloneDefaultCategories());
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [pricing, setPricing] = useState<PricingItem[]>(() => seedPricing());
  const [settings, setSettings] = useState<CalculatorSettings>(() => seedSettings);
  const [faq, setFaq] = useState<FaqItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [pricingLoading, setPricingLoading] = useState<boolean>(true);
  const [faqLoading, setFaqLoading] = useState<boolean>(true);
  const [reviewsLoading, setReviewsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);
  const cacheRef = useRef<DataCache>({});
  /** Уже есть что показать (кэш или свежие данные) — не мигаем спиннером при фоновом обновлении. */
  const hasCoreRef = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const persistCache = useCallback((patch: Partial<DataCache>) => {
    cacheRef.current = { ...cacheRef.current, ...patch };
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(DATA_CACHE_KEY, JSON.stringify(cacheRef.current));
    } catch {
      // Хранилище недоступно или переполнено — не критично.
    }
  }, []);

  // Мгновенно показываем последние успешные данные с прошлого визита, затем обновляем из Supabase.
  // Читаем кэш в эффекте (а не в useState), чтобы не было расхождения с HTML при гидрации.
  useEffect(() => {
    const cached = readDataCache();
    if (!cached) return;
    cacheRef.current = cached;
    const hasCoreCache = Array.isArray(cached.categories) && Array.isArray(cached.portfolio);
    if (hasCoreCache) hasCoreRef.current = true;
    if (Array.isArray(cached.categories)) setCategories(normalizeCategories(cached.categories));
    if (Array.isArray(cached.portfolio)) {
      const items = cached.portfolio.filter(
        (item): item is PortfolioItem => Boolean(item && typeof item === "object" && typeof item.id === "string"),
      );
      setPortfolio(items);
    }
    if (hasCoreCache) setLoading(false);
    if (Array.isArray(cached.pricing)) {
      setPricing(normalizePricing(cached.pricing));
      setPricingLoading(false);
    }
    if (cached.settings && typeof cached.settings === "object") {
      setSettings(normalizeSettings(cached.settings));
    }
    if (Array.isArray(cached.faq)) {
      setFaq(cached.faq);
      setFaqLoading(false);
    }
    if (Array.isArray(cached.reviews)) {
      setReviews(cached.reviews);
      setReviewsLoading(false);
    }
  }, []);

  /** Портфолио + категории + настройки калькулятора: то, без чего не покажешь витрину. */
  const loadCore = useCallback(async () => {
    if (mounted.current && !hasCoreRef.current) setLoading(true);
    try {
      const supabase = getSupabase();
      const [portfolioRes, settingsRes] = await Promise.all([
        fetchResilient((signal) =>
          supabase.from("portfolio").select("*").order("created_at", { ascending: false }).abortSignal(signal),
        ),
        fetchResilient((signal) =>
          supabase
            .from("settings")
            .select("key, value")
            .in("key", ["calculator", "portfolio_categories"])
            .abortSignal(signal),
        ),
      ]);

      const firstError = portfolioRes.error || settingsRes.error;
      if (firstError) {
        if (isTransientError(firstError)) throw new Error(NETWORK_ERROR_TEXT);
        throw new Error(
          `Ошибка Supabase: ${firstError.message}. Проверьте, что SQL из supabase/schema.sql выполнен.`,
        );
      }

      const settingRows = (settingsRes.data || []) as { key: string; value: unknown }[];
      const calculatorValue = settingRows.find((row) => row.key === "calculator")?.value ?? null;
      const categoriesValue = settingRows.find((row) => row.key === "portfolio_categories")?.value;
      const nextCategories = normalizeCategories(categoriesValue);
      const nextPortfolio = (portfolioRes.data || []) as PortfolioItem[];
      const nextSettings = normalizeSettings(calculatorValue as Partial<CalculatorSettings> | null);

      if (!mounted.current) return;
      hasCoreRef.current = true;
      setCategories(nextCategories);
      setPortfolio(nextPortfolio);
      setSettings(nextSettings);
      setError(null);
      persistCache({ categories: nextCategories, portfolio: nextPortfolio, settings: nextSettings });
    } catch (err) {
      if (mounted.current) {
        setError(errorText(err, "Не удалось загрузить данные из Supabase."));
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [persistCache]);

  /** Цены калькулятора грузятся отдельно и не задерживают портфолио. */
  const loadPricing = useCallback(async () => {
    try {
      const res = await fetchResilient((signal) => getSupabase().from("pricing").select("*").abortSignal(signal));
      if (res.error) return;
      const next = normalizePricing((res.data || []) as PricingItem[]);
      if (!mounted.current) return;
      setPricing(next);
      persistCache({ pricing: next });
    } catch {
      // Оставляем кэш или стартовые значения — калькулятор продолжит работать.
    } finally {
      if (mounted.current) setPricingLoading(false);
    }
  }, [persistCache]);

  const loadFaq = useCallback(async () => {
    try {
      const res = await fetchResilient((signal) =>
        getSupabase().from("faq").select("*").order("sort_order", { ascending: true }).abortSignal(signal),
      );
      if (res.error) return;
      const next = (res.data || []) as FaqItem[];
      if (!mounted.current) return;
      setFaq(next);
      persistCache({ faq: next });
    } catch {
      // Не критично для витрины.
    } finally {
      if (mounted.current) setFaqLoading(false);
    }
  }, [persistCache]);

  const loadReviews = useCallback(async () => {
    try {
      const res = await fetchResilient((signal) =>
        getSupabase().from("reviews").select("*").order("created_at", { ascending: false }).abortSignal(signal),
      );
      if (res.error) return;
      const next = (res.data || []) as ReviewItem[];
      if (!mounted.current) return;
      setReviews(next);
      persistCache({ reviews: next });
    } catch {
      // Не критично для витрины.
    } finally {
      if (mounted.current) setReviewsLoading(false);
    }
  }, [persistCache]);

  const refresh = useCallback(async () => {
    await loadCore();
  }, [loadCore]);

  useEffect(() => {
    let cancelled = false;
    // Сначала грузим то, что нужно витрине (портфолио + категории), и только потом —
    // цены, FAQ и отзывы: так они не конкурируют с портфолио за соединение на медленной сети.
    void (async () => {
      await loadCore();
      if (cancelled) return;
      void loadPricing();
      void loadFaq();
      void loadReviews();
    })();
    return () => {
      cancelled = true;
    };
  }, [loadCore, loadPricing, loadFaq, loadReviews]);

  const uploadPortfolioImage = useCallback(async (file: File): Promise<string> => {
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
      const { error: insertError } = await getSupabase().from("portfolio").insert(clean);
      if (insertError) throw new Error(`Не удалось сохранить работу: ${insertError.message}`);
      await loadCore();
    },
    [loadCore],
  );

  const updatePortfolio = useCallback(
    async (id: string, input: PortfolioInput) => {
      const clean: PortfolioInput = {
        ...input,
        title: input.title.trim(),
        description: input.description.trim(),
        price: input.price === null || Number.isNaN(input.price) ? null : Math.max(0, Math.round(input.price)),
      };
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
      await loadCore();
    },
    [loadCore],
  );

  const deletePortfolio = useCallback(
    async (id: string) => {
      const supabase = getSupabase();
      const { data: existing } = await supabase
        .from("portfolio")
        .select("image_url")
        .eq("id", id)
        .maybeSingle();
      const { error: deleteError } = await supabase.from("portfolio").delete().eq("id", id);
      if (deleteError) throw new Error(`Не удалось удалить работу: ${deleteError.message}`);
      await removePortfolioFile((existing as { image_url?: string } | null)?.image_url);
      await loadCore();
    },
    [loadCore],
  );

  /** Переносит одну работу в другую категорию. */
  const movePortfolioItem = useCallback(
    async (id: string, to: Category) => {
      if (!to) throw new Error("Выберите категорию.");
      const { error: moveError } = await getSupabase()
        .from("portfolio")
        .update({ category: to })
        .eq("id", id);
      if (moveError) throw new Error(`Не удалось перенести работу: ${moveError.message}`);
      await loadCore();
    },
    [loadCore],
  );

  /** Переносит все работы из одной категории в другую. Возвращает число перенесённых работ. */
  const movePortfolioCategory = useCallback(
    async (from: Category, to: Category) => {
      if (!from || !to) throw new Error("Выберите категорию, куда перенести работы.");
      if (from === to) throw new Error("Исходная и целевая категории совпадают.");
      const { data, error: moveError } = await getSupabase()
        .from("portfolio")
        .update({ category: to })
        .eq("category", from)
        .select("id");
      if (moveError) throw new Error(`Не удалось перенести работы: ${moveError.message}`);
      await loadCore();
      return Array.isArray(data) ? data.length : 0;
    },
    [loadCore],
  );

  const saveCategories = useCallback(
    async (nextCategories: CategoryInfo[]) => {
      const cleanCategories = validateCategories(nextCategories);
      const supabase = getSupabase();
      const { error: saveError } = await supabase
        .from("settings")
        .upsert({ key: "portfolio_categories", value: cleanCategories }, { onConflict: "key" });
      if (saveError) {
        throw new Error(`Не удалось сохранить категории: ${saveError.message}`);
      }
      await loadCore();
    },
    [loadCore],
  );

  const savePricing = useCallback(
    async (rows: PricingItem[], nextSettings: CalculatorSettings) => {
      const cleanRows = normalizePricing(rows);
      const cleanSettings = normalizeSettings(nextSettings);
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
        throw new Error(`Не удалось сохранить настройки конструктора заказа: ${settingsError.message}`);
      }
      await Promise.all([loadPricing(), loadCore()]);
    },
    [loadPricing, loadCore],
  );

  const saveFaqItem = useCallback(
    async (input: FaqInput) => {
      const question = input.question.trim();
      const answer = input.answer.trim();
      if (!question || !answer) throw new Error("Заполните вопрос и ответ.");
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
      await loadFaq();
    },
    [faq.length, loadFaq],
  );

  const deleteFaqItem = useCallback(
    async (id: string) => {
      const { error: deleteError } = await getSupabase().from("faq").delete().eq("id", id);
      if (deleteError) throw new Error(`Не удалось удалить вопрос: ${deleteError.message}`);
      await loadFaq();
    },
    [loadFaq],
  );

  const saveReviewItem = useCallback(
    async (input: ReviewInput) => {
      const author = input.author.trim();
      const text = input.text.trim();
      const source = input.source.trim() || "Покупатель";
      const rating = clamp(Math.round(safeNumber(input.rating, 5)), 1, 5);
      if (!author || !text) throw new Error("Укажите имя автора и текст отзыва.");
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
      await loadReviews();
    },
    [loadReviews],
  );

  const deleteReviewItem = useCallback(
    async (id: string) => {
      const { error: deleteError } = await getSupabase().from("reviews").delete().eq("id", id);
      if (deleteError) throw new Error(`Не удалось удалить отзыв: ${deleteError.message}`);
      await loadReviews();
    },
    [loadReviews],
  );

  const value = useMemo<DataContextValue>(
    () => ({
      loading,
      pricingLoading,
      faqLoading,
      reviewsLoading,
      error,
      categories,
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
      movePortfolioItem,
      movePortfolioCategory,
      saveCategories,
      savePricing,
      saveFaqItem,
      deleteFaqItem,
      saveReviewItem,
      deleteReviewItem,
    }),
    [
      loading,
      pricingLoading,
      faqLoading,
      reviewsLoading,
      error,
      categories,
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
      movePortfolioItem,
      movePortfolioCategory,
      saveCategories,
      savePricing,
      saveFaqItem,
      deleteFaqItem,
      saveReviewItem,
      deleteReviewItem,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
