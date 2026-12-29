"use client";

import { useMemo, useRef, useState, type DragEvent, type FormEvent } from "react";
import {
  CloudUpload,
  ImagePlus,
  Info,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useData } from "@/components/providers/DataProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { CATEGORIES, CATEGORY_ORDER } from "@/config/catalog";
import {
  ACCEPTED_IMAGE_ACCEPT,
  fileToDataUrl,
  validateImageFile,
} from "@/lib/image";
import { cn, formatDate, formatPrice, plural, safeNumber, withBase } from "@/lib/utils";
import type { Category, PortfolioItem } from "@/types";

const DEMO_KEYS = [
  "si_demo_portfolio_v1",
  "si_demo_pricing_v1",
  "si_demo_settings_v1",
  "si_demo_faq_v1",
  "si_demo_reviews_v1",
] as const;

interface FormState {
  id: string | null;
  title: string;
  description: string;
  price: string;
  category: Category;
  existingImageUrl: string;
  file: File | null;
  previewUrl: string | null;
  fileError: string | null;
}

const EMPTY_FORM: FormState = {
  id: null,
  title: "",
  description: "",
  price: "",
  category: "hoodies",
  existingImageUrl: "",
  file: null,
  previewUrl: null,
  fileError: null,
};

function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "object" && error && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return fallback;
}

export function AdminPortfolio() {
  const {
    portfolio,
    loading,
    mode,
    refresh,
    uploadPortfolioImage,
    createPortfolio,
    updatePortfolio,
    deletePortfolio,
  } = useData();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<PortfolioItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const counts = useMemo(() => {
    const result = Object.fromEntries(CATEGORY_ORDER.map((id) => [id, 0])) as Record<Category, number>;
    for (const item of portfolio) {
      if (item.category in result) result[item.category] += 1;
    }
    return result;
  }, [portfolio]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return portfolio.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) || item.description.toLowerCase().includes(query)
      );
    });
  }, [portfolio, search, category]);

  /* ------------------------------ form open ------------------------------ */

  function openCreate() {
    setForm({
      ...EMPTY_FORM,
      category: category === "all" ? "hoodies" : category,
    });
    setTitleError(null);
    setDragOver(false);
    setFormOpen(true);
  }

  function openEdit(item: PortfolioItem) {
    setForm({
      id: item.id,
      title: item.title,
      description: item.description,
      price: item.price !== null && item.price !== undefined ? String(item.price) : "",
      category: item.category,
      existingImageUrl: item.image_url,
      file: null,
      previewUrl: null,
      fileError: null,
    });
    setTitleError(null);
    setDragOver(false);
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;
    setFormOpen(false);
    setDragOver(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  /* ------------------------------ image upload --------------------------- */

  async function handleFile(file: File | null | undefined) {
    if (!file) return;
    const error = validateImageFile(file);
    if (error) {
      setForm((prev) => ({ ...prev, fileError: error }));
      toast(error, "error");
      return;
    }
    try {
      const url = await fileToDataUrl(file);
      setForm((prev) => ({ ...prev, file, previewUrl: url, fileError: null }));
    } catch {
      const message = "Не удалось открыть изображение. Попробуйте файл JPG, PNG или WebP.";
      setForm((prev) => ({ ...prev, fileError: message }));
      toast(message, "error");
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragOver(false);
    void handleFile(event.dataTransfer.files?.[0]);
  }

  function onDragLeave(event: DragEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setDragOver(false);
    }
  }

  function clearNewFile() {
    setForm((prev) => ({ ...prev, file: null, previewUrl: null, fileError: null }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  /* -------------------------------- save --------------------------------- */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const title = form.title.trim();
    const nextTitleError = title
      ? null
      : "Укажите название работы — оно показывается на карточке.";
    const hasImage = Boolean(form.file || form.existingImageUrl);
    setTitleError(nextTitleError);
    if (!hasImage) {
      setForm((prev) => ({
        ...prev,
        fileError: "Добавьте фото работы: JPG, PNG или WebP до 5 МБ.",
      }));
    }
    if (nextTitleError || !hasImage) return;

    let price: number | null = null;
    if (form.price.trim() !== "") {
      const parsed = safeNumber(form.price, Number.NaN);
      if (!Number.isFinite(parsed) || parsed < 0) {
        toast("Цена должна быть числом от 0 и выше. Оставьте поле пустым, если цены нет.", "error");
        return;
      }
      price = Math.round(parsed);
    }

    setSaving(true);
    try {
      let imageUrl = form.existingImageUrl;
      if (form.file) {
        imageUrl = await uploadPortfolioImage(form.file);
      }
      const input = {
        title,
        description: form.description.trim(),
        price,
        category: form.category,
        image_url: imageUrl,
      };
      if (form.id) {
        await updatePortfolio(form.id, input);
        toast("Работа обновлена", "success");
      } else {
        await createPortfolio(input);
        toast("Работа добавлена в портфолио", "success");
      }
      setFormOpen(false);
      setDragOver(false);
    } catch (error) {
      toast(errorText(error, "Не удалось сохранить работу."), "error");
    } finally {
      setSaving(false);
    }
  }

  /* ------------------------------- delete -------------------------------- */

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deletePortfolio(deleteTarget.id);
      toast("Работа удалена", "success");
      setDeleteTarget(null);
    } catch (error) {
      toast(errorText(error, "Не удалось удалить работу."), "error");
    } finally {
      setDeleting(false);
    }
  }

  /* ----------------------------- reset demo ------------------------------ */

  async function confirmReset() {
    if (resetting) return;
    setResetting(true);
    try {
      for (const key of DEMO_KEYS) {
        window.localStorage.removeItem(key);
      }
      await refresh();
      toast("Демо-данные сброшены к исходным", "success");
      setResetOpen(false);
    } catch (error) {
      toast(errorText(error, "Не удалось сбросить демо-данные."), "error");
    } finally {
      setResetting(false);
    }
  }

  const preview = form.previewUrl ?? (form.existingImageUrl ? withBase(form.existingImageUrl) : null);
  const totalLabel = `${portfolio.length} ${plural(portfolio.length, "работа", "работы", "работ")}`;

  /* -------------------------------- render ------------------------------- */

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-fg sm:text-3xl">Портфолио</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Работы из этого списка показываются на сайте: в разделе «Портфолио» и в блоке
            «Последние работы» на главной. Нажмите «Добавить работу», чтобы загрузить фото с
            телефона.
          </p>
        </div>
        <Button onClick={openCreate} className="w-full sm:w-auto">
          <Plus className="h-5 w-5" aria-hidden="true" />
          Добавить работу
        </Button>
      </div>

      {mode === "demo" ? (
        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3.5 text-sm leading-relaxed sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden="true" />
            <span>
              <span className="font-semibold text-fg">Демо-режим.</span> Работы, цены и отзывы
              сохраняются только в этом браузере (localStorage). Чтобы изменения увидели
              посетители сайта, подключите Supabase — инструкция в README.
            </span>
          </p>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={() => setResetOpen(true)}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Сбросить демо-данные
          </Button>
        </div>
      ) : null}

      {/* Поиск и фильтры */}
      <div className="mt-6 space-y-3">
        <div className="relative max-w-md">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Поиск по названию или описанию"
            aria-label="Поиск по работам"
            className="field pl-11"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { value: "all" as const, label: "Все", count: portfolio.length },
              ...CATEGORY_ORDER.map((value) => ({
                value,
                label: CATEGORIES[value].label,
                count: counts[value],
              })),
            ] as const
          ).map((chip) => {
            const active = category === chip.value;
            return (
              <button
                key={chip.value}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(chip.value)}
                className={cn(
                  "inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent",
                  active
                    ? "border-transparent bg-primary text-white dark:bg-accent dark:text-[#141414]"
                    : "border-line bg-surface/50 text-muted hover:border-primary/40 hover:text-fg dark:hover:border-accent/40",
                )}
              >
                {chip.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none",
                    active ? "bg-white/20 dark:bg-black/10" : "bg-surface-2 text-muted",
                  )}
                >
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-4 text-xs text-muted">
        Показано: {filtered.length} из {totalLabel}
        {category !== "all" ? ` · категория «${CATEGORIES[category].label}»` : ""}
      </p>

      {/* Список работ */}
      {loading && portfolio.length === 0 ? (
        <div className="mt-6 flex items-center justify-center gap-3 rounded-3xl border border-dashed border-line px-6 py-16 text-sm text-muted">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          Загружаем работы…
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-14 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
            <ImagePlus className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-4 font-display text-lg font-bold text-fg">
            {portfolio.length === 0 ? "В портфолио пока нет работ" : "Ничего не найдено"}
          </p>
          <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">
            {portfolio.length === 0
              ? "Добавьте первую работу — она сразу появится на сайте."
              : "Попробуйте изменить запрос или выбрать другую категорию."}
          </p>
          {portfolio.length === 0 ? (
            <Button className="mt-5" onClick={openCreate}>
              <Plus className="h-5 w-5" aria-hidden="true" />
              Добавить работу
            </Button>
          ) : (
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => {
                setSearch("");
                setCategory("all");
              }}
            >
              Сбросить фильтры
            </Button>
          )}
        </div>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <li key={item.id} className="surface-card flex h-full flex-col overflow-hidden">
              <div className="relative aspect-[4/3] bg-surface-2">
                <img
                  src={withBase(item.image_url)}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                  {CATEGORIES[item.category]?.label ?? item.category}
                </span>
                {item.price !== null ? (
                  <span className="absolute bottom-3 right-3 rounded-full bg-accent px-3 py-1 text-xs font-bold text-[#141414] shadow-lime">
                    от {formatPrice(item.price)}
                  </span>
                ) : null}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="font-display text-base font-bold leading-snug text-fg">{item.title}</h2>
                {item.description ? (
                  <p className="mt-1.5 line-clamp-3 text-[13px] leading-relaxed text-muted">
                    {item.description}
                  </p>
                ) : null}
                <p className="mt-2 text-[11px] text-muted">
                  {item.price !== null ? `Цена: ${formatPrice(item.price)}` : "Цена по запросу"}
                  {item.created_at ? ` · ${formatDate(item.created_at)}` : ""}
                </p>
                <div className="mt-4 flex gap-2 border-t border-line pt-3">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(item)}>
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    Изменить
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    className="flex-1"
                    onClick={() => setDeleteTarget(item)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Удалить
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* --------------------- Модалка добавления / правки -------------------- */}
      <Modal
        open={formOpen}
        onClose={closeForm}
        title={form.id ? "Редактировать работу" : "Новая работа"}
        size="lg"
      >
        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6">
          {/* Фото */}
          <div>
            <span className="label">Фото работы</span>
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={cn(
                "relative overflow-hidden rounded-2xl border-2 border-dashed transition",
                dragOver
                  ? "border-primary bg-primary/[0.05] dark:border-accent dark:bg-accent/[0.05]"
                  : form.fileError
                    ? "border-red-500/60"
                    : "border-line bg-surface/40",
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_IMAGE_ACCEPT}
                className="sr-only"
                tabIndex={-1}
                onChange={(event) => {
                  void handleFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              {preview ? (
                <div className="relative aspect-[16/10] bg-surface-2">
                  <img
                    src={preview}
                    alt="Предпросмотр фото работы"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-3 pb-3 pt-10">
                    <span className="min-w-0 flex-1 truncate text-xs font-medium text-white">
                      {form.file ? form.file.name : "Текущее фото"}
                    </span>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white/95 px-4 text-sm font-semibold text-[#141414] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <ImagePlus className="h-4 w-4" aria-hidden="true" />
                        Заменить
                      </button>
                      {form.file ? (
                        <button
                          type="button"
                          onClick={clearNewFile}
                          aria-label="Убрать выбранное фото"
                          className="grid h-11 w-11 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center px-5 py-9 text-center transition hover:bg-surface/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary dark:focus-visible:ring-accent"
                >
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent text-[#141414] shadow-lime">
                    <CloudUpload className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="mt-3 font-display text-base font-bold text-fg">
                    Перетащите фото сюда или нажмите
                  </span>
                  <span className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
                    JPG, PNG или WebP · до 5 МБ. Фото автоматически сжимается до 1200 px и
                    переводится в WebP, чтобы сайт открывался быстрее.
                  </span>
                </button>
              )}

              {dragOver ? (
                <div className="pointer-events-none absolute inset-0 grid place-items-center bg-primary/15 text-sm font-semibold text-primary backdrop-blur-[2px] dark:text-accent">
                  Отпустите, чтобы загрузить фото
                </div>
              ) : null}
            </div>
            {form.fileError ? (
              <p role="alert" className="mt-2 flex items-start gap-2 text-sm text-red-500">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {form.fileError}
              </p>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {form.file
                  ? "Новое фото заменит текущее после нажатия «Сохранить»."
                  : "Можно перетащить файл из галереи или выбрать его с устройства."}
              </p>
            )}
          </div>

          {/* Название */}
          <div className="mt-5">
            <label htmlFor="work-title" className="label">
              Название <span className="text-red-500">*</span>
            </label>
            <input
              id="work-title"
              type="text"
              value={form.title}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, title: event.target.value }));
                if (titleError) setTitleError(null);
              }}
              maxLength={120}
              placeholder="Например, «Халат с именной вышивкой»"
              aria-invalid={titleError ? true : undefined}
              className={cn("field", titleError && "border-red-500/70 focus:border-red-500")}
            />
            {titleError ? (
              <p role="alert" className="mt-1.5 text-sm text-red-500">
                {titleError}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-muted">Коротко и понятно — это заголовок карточки.</p>
            )}
          </div>

          {/* Описание */}
          <div className="mt-4">
            <label htmlFor="work-description" className="label">
              Описание
            </label>
            <textarea
              id="work-description"
              rows={3}
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              maxLength={600}
              placeholder="Что это за работа, для кого, какие материалы и особенности"
              className="field min-h-[96px] resize-y"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {/* Цена */}
            <div>
              <label htmlFor="work-price" className="label">
                Цена, ₽
              </label>
              <div className="relative">
                <input
                  id="work-price"
                  type="text"
                  inputMode="numeric"
                  value={form.price}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      price: event.target.value.replace(/[^\d]/g, "").slice(0, 9),
                    }))
                  }
                  placeholder="Например, 2500"
                  className="field pr-10"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted">
                  ₽
                </span>
              </div>
              <p className="mt-1.5 text-xs text-muted">
                Можно оставить пустым — тогда на карточке будет «Цена по запросу».
              </p>
            </div>

            {/* Категория */}
            <div>
              <label htmlFor="work-category" className="label">
                Категория
              </label>
              <select
                id="work-category"
                value={form.category}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, category: event.target.value as Category }))
                }
                className="field appearance-none bg-bg"
              >
                {CATEGORY_ORDER.map((value) => (
                  <option key={value} value={value}>
                    {CATEGORIES[value].label}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                {CATEGORIES[form.category].description}.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={closeForm} disabled={saving} className="w-full sm:w-auto">
              Отмена
            </Button>
            <Button type="submit" disabled={saving} className="w-full sm:w-auto">
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
              )}
              {saving
                ? form.file
                  ? "Загружаем фото…"
                  : "Сохраняем…"
                : form.id
                  ? "Сохранить изменения"
                  : "Опубликовать работу"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* --------------------------- Удаление работы -------------------------- */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        size="md"
        title="Удалить работу?"
      >
        <div className="p-5 sm:p-6">
          {deleteTarget ? (
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red-500/10 text-red-500">
                <TriangleAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm leading-relaxed text-fg">
                  Работа <span className="font-semibold">«{deleteTarget.title}»</span> исчезнет с
                  сайта. Это действие нельзя отменить.
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  {mode === "demo"
                    ? "В демо-режиме работа удаляется только из этого браузера."
                    : "Фото также удалится из хранилища Supabase."}
                </p>
              </div>
            </div>
          ) : null}
          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              className="w-full sm:w-auto"
            >
              Отмена
            </Button>
            <Button variant="danger" onClick={confirmDelete} disabled={deleting} className="w-full sm:w-auto">
              {deleting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              )}
              {deleting ? "Удаляем…" : "Удалить навсегда"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ----------------------- Сброс демо-данных --------------------------- */}
      <Modal
        open={resetOpen}
        onClose={() => {
          if (!resetting) setResetOpen(false);
        }}
        size="md"
        title="Сбросить демо-данные?"
      >
        <div className="p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-fg">
            Все изменения в этом браузере будут потеряны: портфолио, цены и формулы, FAQ и отзывы
            вернутся к исходным демо-данным. Работы, которые вы добавляли, исчезнут.
          </p>
          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setResetOpen(false)}
              disabled={resetting}
              className="w-full sm:w-auto"
            >
              Отмена
            </Button>
            <Button variant="danger" onClick={confirmReset} disabled={resetting} className="w-full sm:w-auto">
              {resetting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              )}
              {resetting ? "Сбрасываем…" : "Сбросить"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
