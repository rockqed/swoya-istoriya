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
  return { rounding, minPrice };
}

function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return fallback;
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
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    try {
      const supabase = getSupabase();
      const [portfolioRes, pricingRes, settingsRes, faqRes, reviewsRes] = await Promise.all([
        supabase.from("portfolio").select("*").order("created_at", { ascending: false }),
        supabase.from("pricing").select("*"),
        supabase.from("settings").select("key, value").in("key", ["calculator", "portfolio_categories"]),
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

      const settingRows = (settingsRes.data || []) as { key: string; value: unknown }[];
      const calculatorValue = settingRows.find((row) => row.key === "calculator")?.value ?? null;
      const categoriesValue = settingRows.find((row) => row.key === "portfolio_categories")?.value;

      if (!mounted.current) return;
      setCategories(normalizeCategories(categoriesValue));
      setPortfolio((portfolioRes.data || []) as PortfolioItem[]);
      setPricing(normalizePricing((pricingRes.data || []) as PricingItem[]));
      setSettings(normalizeSettings(calculatorValue as Partial<CalculatorSettings> | null));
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
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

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
      await refresh();
    },
    [refresh],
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
      await refresh();
    },
    [refresh],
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
      await refresh();
    },
    [refresh],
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
      await refresh();
    },
    [refresh],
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
      await refresh();
      return Array.isArray(data) ? data.length : 0;
    },
    [refresh],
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
      await refresh();
    },
    [refresh],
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
        throw new Error(`Не удалось сохранить настройки калькулятора: ${settingsError.message}`);
      }
      await refresh();
    },
    [refresh],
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
      await refresh();
    },
    [faq.length, refresh],
  );

  const deleteFaqItem = useCallback(
    async (id: string) => {
      const { error: deleteError } = await getSupabase().from("faq").delete().eq("id", id);
      if (deleteError) throw new Error(`Не удалось удалить вопрос: ${deleteError.message}`);
      await refresh();
    },
    [refresh],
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
      await refresh();
    },
    [refresh],
  );

  const deleteReviewItem = useCallback(
    async (id: string) => {
      const { error: deleteError } = await getSupabase().from("reviews").delete().eq("id", id);
      if (deleteError) throw new Error(`Не удалось удалить отзыв: ${deleteError.message}`);
      await refresh();
    },
    [refresh],
  );

  const value = useMemo<DataContextValue>(
    () => ({
      loading,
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
