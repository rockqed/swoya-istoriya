"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bath,
  Calculator,
  Check,
  Cloud,
  Frame,
  Info,
  Layers,
  Loader2,
  PencilRuler,
  RectangleHorizontal,
  RotateCcw,
  Save,
  Settings2,
  Shield,
  Shirt,
  Sparkles,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useData } from "@/components/providers/DataProvider";
import { useToast } from "@/components/providers/ToastProvider";
import {
  COMPLEXITY_ORDER,
  COMPLEXITIES,
  DEFAULT_CALCULATOR_SETTINGS,
  ITEM_TYPES,
  ITEM_TYPE_ORDER,
} from "@/config/catalog";
import { calculatePrice, defaultPricingRow } from "@/lib/calculator";
import { cn, formatPrice } from "@/lib/utils";
import type { CalculatorSettings, Complexity, ItemType, PricingItem } from "@/types";

/* ------------------------------- helpers -------------------------------- */

const ITEM_ICONS: Record<ItemType, LucideIcon> = {
  tshirt: Shirt,
  hoodie: Layers,
  towel: RectangleHorizontal,
  robe: Bath,
  pillow: Cloud,
  metric: Frame,
  patch: Shield,
  custom: PencilRuler,
};

interface DraftRow {
  item_type: ItemType;
  base_price: string;
  price_per_cm2: string;
  complexity_simple: string;
  complexity_medium: string;
  complexity_complex: string;
  sewing_price: string;
}

interface DraftSettings {
  rounding: string;
  minPrice: string;
  priorityPercent: string;
}

function numToInput(value: number): string {
  return String(value).replace(".", ",");
}

function inputToNum(value: string): number {
  const n = parseFloat(value.replace(",", "."));
  return Number.isFinite(n) ? n : Number.NaN;
}

/** Оставляет только цифры (и один разделитель с ограниченным числом знаков после него) */
function sanitizeDecimal(raw: string, decimals: number): string {
  let value = raw.replace(/[^\d.,]/g, "").replace(/\./g, ",");
  const commaIndex = value.indexOf(",");
  if (commaIndex !== -1) {
    value = value.slice(0, commaIndex + 1) + value.slice(commaIndex + 1).replace(/,/g, "");
  }
  const [intPart, fracPart] = value.split(",");
  const cleanInt = intPart.slice(0, 7);
  if (fracPart === undefined) return cleanInt;
  if (decimals <= 0) return cleanInt;
  return `${cleanInt},${fracPart.slice(0, decimals)}`;
}

function rowToDraft(row: PricingItem): DraftRow {
  return {
    item_type: row.item_type,
    base_price: numToInput(row.base_price),
    price_per_cm2: numToInput(row.price_per_cm2),
    complexity_simple: numToInput(row.complexity_simple),
    complexity_medium: numToInput(row.complexity_medium),
    complexity_complex: numToInput(row.complexity_complex),
    sewing_price: numToInput(row.sewing_price),
  };
}

function pricingToDraft(pricing: PricingItem[]): DraftRow[] {
  return ITEM_TYPE_ORDER.map((type) => {
    const row = pricing.find((item) => item.item_type === type) ?? defaultPricingRow(type);
    return rowToDraft({ ...row, item_type: type });
  });
}

function settingsToDraft(settings: CalculatorSettings): DraftSettings {
  return {
    rounding: numToInput(settings.rounding),
    minPrice: numToInput(settings.minPrice),
    priorityPercent: numToInput(settings.priorityPercent),
  };
}

interface ParsedDraft {
  rows: PricingItem[];
  rounding: number;
  minPrice: number;
  priorityPercent: number;
  error: string | null;
}

const MAX_PRIORITY_PERCENT = 500;

function parseDraft(rows: DraftRow[], settings: DraftSettings): ParsedDraft {
  const rounding = settings.rounding.trim() === "" ? 0 : inputToNum(settings.rounding);
  if (!Number.isFinite(rounding) || rounding < 0) {
    return {
      rows: [],
      rounding: 0,
      minPrice: 0,
      priorityPercent: 0,
      error: "Шаг округления — число от 0 и выше.",
    };
  }
  const minPrice = settings.minPrice.trim() === "" ? 0 : inputToNum(settings.minPrice);
  if (!Number.isFinite(minPrice) || minPrice < 0) {
    return {
      rows: [],
      rounding: 0,
      minPrice: 0,
      priorityPercent: 0,
      error: "Минимальная стоимость — число от 0 и выше.",
    };
  }
  const priorityPercent =
    settings.priorityPercent.trim() === "" ? 0 : inputToNum(settings.priorityPercent);
  if (!Number.isFinite(priorityPercent) || priorityPercent < 0 || priorityPercent > MAX_PRIORITY_PERCENT) {
    return {
      rows: [],
      rounding: 0,
      minPrice: 0,
      priorityPercent: 0,
      error: `Наценка за приоритет — число от 0 до ${MAX_PRIORITY_PERCENT}%.`,
    };
  }

  const parsed: PricingItem[] = [];
  for (const row of rows) {
    const label = ITEM_TYPES[row.item_type].label;
    const base = inputToNum(row.base_price);
    const ppc = inputToNum(row.price_per_cm2);
    const simple = inputToNum(row.complexity_simple);
    const medium = inputToNum(row.complexity_medium);
    const complex = inputToNum(row.complexity_complex);
    const sewing = inputToNum(row.sewing_price);
    if (![base, ppc, simple, medium, complex, sewing].every(Number.isFinite)) {
      return {
        rows: [],
        rounding: 0,
        minPrice: 0,
        priorityPercent: 0,
        error: `«${label}»: заполните все поля числами.`,
      };
    }
    if (base < 0 || ppc < 0 || sewing < 0) {
      return {
        rows: [],
        rounding: 0,
        minPrice: 0,
        priorityPercent: 0,
        error: `«${label}»: цены не могут быть отрицательными.`,
      };
    }
    if (simple <= 0 || medium <= 0 || complex <= 0) {
      return {
        rows: [],
        rounding: 0,
        minPrice: 0,
        priorityPercent: 0,
        error: `«${label}»: коэффициенты сложности должны быть больше нуля.`,
      };
    }
    parsed.push({
      item_type: row.item_type,
      base_price: Math.round(base),
      price_per_cm2: ppc,
      complexity_simple: simple,
      complexity_medium: medium,
      complexity_complex: complex,
      sewing_price: Math.round(sewing),
    });
  }

  return {
    rows: parsed,
    rounding: Math.floor(rounding),
    minPrice: Math.round(minPrice),
    priorityPercent: Math.round(priorityPercent),
    error: null,
  };
}

function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "object" && error && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return fallback;
}

/* ------------------------------ small field ----------------------------- */

interface NumberFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  suffix?: string;
  decimals?: number;
  hint?: string;
  className?: string;
}

function NumberField({ id, label, value, onChange, suffix, decimals = 0, hint, className }: NumberFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-muted">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode={decimals > 0 ? "decimal" : "numeric"}
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(sanitizeDecimal(event.target.value, decimals))}
          placeholder="0"
          className={cn("field bg-bg", suffix && (suffix.length > 2 ? "pr-[68px]" : "pr-10"))}
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted">
            {suffix}
          </span>
        ) : null}
      </div>
      {hint ? <p className="mt-1 text-[11px] leading-snug text-muted">{hint}</p> : null}
    </div>
  );
}

/* -------------------------------- main ---------------------------------- */

export function AdminPrices() {
  const { pricing, settings: savedSettings, pricingLoading: loading, savePricing } = useData();
  const { toast } = useToast();

  const [rows, setRows] = useState<DraftRow[]>(() => pricingToDraft(pricing));
  const [settings, setSettings] = useState<DraftSettings>(() => settingsToDraft(savedSettings));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [defaultsOpen, setDefaultsOpen] = useState(false);

  // Синхронизируем черновик с сохранёнными данными, пока пользователь ничего не менял
  useEffect(() => {
    if (dirty) return;
    setRows(pricingToDraft(pricing));
    setSettings(settingsToDraft(savedSettings));
  }, [pricing, savedSettings, dirty]);

  const parsed = useMemo(() => parseDraft(rows, settings), [rows, settings]);

  const previews = useMemo(() => {
    if (parsed.error) return null;
    const calcSettings: CalculatorSettings = {
      rounding: parsed.rounding,
      minPrice: parsed.minPrice,
      priorityPercent: parsed.priorityPercent,
    };
    const map = new Map<ItemType, Record<Complexity | "mediumSewing", number>>();
    for (const row of parsed.rows) {
      const calc = (complexity: Complexity, sewing: boolean) =>
        calculatePrice({
          itemType: row.item_type,
          width: 10,
          height: 10,
          complexity,
          sewing,
          pricing: parsed.rows,
          settings: calcSettings,
        }).total;
      map.set(row.item_type, {
        simple: calc("simple", false),
        medium: calc("medium", false),
        complex: calc("complex", false),
        mediumSewing: calc("medium", true),
      });
    }
    return map;
  }, [parsed]);

  function updateRow(type: ItemType, key: keyof Omit<DraftRow, "item_type">, value: string) {
    setDirty(true);
    setRows((prev) => prev.map((row) => (row.item_type === type ? { ...row, [key]: value } : row)));
  }

  function updateSetting(key: keyof DraftSettings, value: string) {
    setDirty(true);
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  function cancelDraft() {
    setDirty(false);
    setRows(pricingToDraft(pricing));
    setSettings(settingsToDraft(savedSettings));
  }

  function resetToDefaults() {
    setRows(ITEM_TYPE_ORDER.map((type) => rowToDraft(defaultPricingRow(type))));
    setSettings(settingsToDraft({ ...DEFAULT_CALCULATOR_SETTINGS }));
    setDirty(true);
    setDefaultsOpen(false);
    toast("Подставлены стандартные значения. Нажмите «Сохранить изменения», чтобы применить их.", "info");
  }

  async function handleSave() {
    if (saving || !dirty) return;
    const result = parseDraft(rows, settings);
    if (result.error) {
      toast(`Проверьте поля: ${result.error}`, "error");
      return;
    }
    setSaving(true);
    try {
      await savePricing(result.rows, {
        rounding: result.rounding,
        minPrice: result.minPrice,
        priorityPercent: result.priorityPercent,
      });
      setDirty(false);
      toast("Цены и формулы сохранены", "success");
    } catch (error) {
      toast(errorText(error, "Не удалось сохранить цены."), "error");
    } finally {
      setSaving(false);
    }
  }

  const roundingNum = settings.rounding.trim() === "" ? 0 : inputToNum(settings.rounding);
  const minPriceNum = settings.minPrice.trim() === "" ? 0 : inputToNum(settings.minPrice);
  const priorityPercentNum =
    settings.priorityPercent.trim() === "" ? 0 : inputToNum(settings.priorityPercent);

  return (
    <div>
      {/* Заголовок */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-fg sm:text-3xl">Цены и формулы</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Всё, что вы измените здесь, сразу пересчитает конструктор заказа на сайте. Формула остаётся
            прежней — меняются только числа.
          </p>
        </div>
        <Button variant="outline" onClick={() => setDefaultsOpen(true)} disabled={saving} className="w-full sm:w-auto">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Стандартные значения
        </Button>
      </div>

      {/* Формула */}
      <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-primary/[0.07] via-transparent to-accent/[0.08] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary text-white">
            <Calculator className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-fg">Как считается стоимость</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Итог = базовая цена изделия + (ширина × высота × коэффициент сложности × цена за см²) +
              пошив (если он нужен) + наценка за приоритетный заказ (если клиент выбрал его). Затем
              сумма сравнивается с минимальной стоимостью заказа и округляется{" "}
              <span className="font-semibold text-fg">вверх</span> до шага округления.
            </p>
          </div>
        </div>
      </div>

      {/* Общие правила */}
      <section className="surface-card mt-5 p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <Settings2 className="h-5 w-5 text-primary dark:text-accent" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-fg">Общие правила расчёта</h2>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <NumberField
            id="calc-rounding"
            label="Шаг округления вверх"
            suffix="₽"
            value={settings.rounding}
            onChange={(value) => updateSetting("rounding", value)}
            hint="Итоговая сумма всегда кратна этому числу. Например, при шаге 10 ₽ сумма 1 234 ₽ станет 1 240 ₽. Укажите 0, чтобы округлять до целого рубля."
          />
          <NumberField
            id="calc-min-price"
            label="Минимальная стоимость заказа"
            suffix="₽"
            value={settings.minPrice}
            onChange={(value) => updateSetting("minPrice", value)}
            hint="Если расчёт по формуле получился меньше этой суммы, на сайте применится она. Укажите 0, чтобы не использовать минимум."
          />
          <NumberField
            id="calc-priority"
            label="Наценка за приоритетный заказ"
            suffix="%"
            value={settings.priorityPercent}
            onChange={(value) => updateSetting("priorityPercent", value)}
            hint="Добавляется к стоимости работ, если клиент выбирает приоритетный заказ — он делается вне очереди. Укажите 0, чтобы приоритет не влиял на цену. Максимум — 500%."
          />
        </div>
        {parsed.error ? (
          <p role="alert" className="mt-4 flex items-start gap-2 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {parsed.error}
          </p>
        ) : (
          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-600 dark:text-accent" aria-hidden="true" />
            Сейчас: округление до {roundingNum > 0 ? `${formatPrice(roundingNum)}` : "целого рубля"}
            {minPriceNum > 0 ? `, минимальная стоимость заказа — ${formatPrice(minPriceNum)}` : ", без минимальной стоимости"}
            {priorityPercentNum > 0 ? `, наценка за приоритет — ${priorityPercentNum}%` : ", приоритетный заказ без наценки"}.
          </p>
        )}
      </section>

      {/* Изделия */}
      <div className="mt-8 flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-fg sm:text-2xl">Изделия</h2>
          <p className="mt-1 text-sm text-muted">
            Для каждого изделия — своя базовая цена, цена вышивки за см², пошив и коэффициенты
            сложности.
          </p>
        </div>
      </div>

      {loading && rows.length === 0 ? (
        <div className="mt-5 flex items-center justify-center gap-3 rounded-3xl border border-dashed border-line px-6 py-14 text-sm text-muted">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          Загружаем цены…
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {rows.map((row) => {
            const meta = ITEM_TYPES[row.item_type];
            const Icon = ITEM_ICONS[row.item_type];
            const preview = previews?.get(row.item_type);
            return (
              <section key={row.item_type} className="surface-card p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold leading-snug text-fg">{meta.label}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">{meta.description}</p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 xl:grid-cols-6">
                  <NumberField
                    id={`${row.item_type}-base`}
                    label="База изделия"
                    suffix="₽"
                    value={row.base_price}
                    onChange={(value) => updateRow(row.item_type, "base_price", value)}
                  />
                  <NumberField
                    id={`${row.item_type}-ppc`}
                    label="Вышивка"
                    suffix="₽/см²"
                    decimals={2}
                    value={row.price_per_cm2}
                    onChange={(value) => updateRow(row.item_type, "price_per_cm2", value)}
                  />
                  <NumberField
                    id={`${row.item_type}-sewing`}
                    label="Пошив"
                    suffix="₽"
                    value={row.sewing_price}
                    onChange={(value) => updateRow(row.item_type, "sewing_price", value)}
                  />
                  {COMPLEXITY_ORDER.map((complexity) => {
                    const key = COMPLEXITIES[complexity].multiplierKey;
                    return (
                      <NumberField
                        key={key}
                        id={`${row.item_type}-${key}`}
                        label={`Коэф. «${COMPLEXITIES[complexity].label}»`}
                        suffix="×"
                        decimals={2}
                        value={row[key]}
                        onChange={(value) => updateRow(row.item_type, key, value)}
                      />
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-fg">
                    <Sparkles className="h-3.5 w-3.5 text-primary dark:text-accent" aria-hidden="true" />
                    Пример: вышивка 10 × 10 см
                  </span>
                  {preview ? (
                    <>
                      <span>
                        своё изделие — простая <span className="font-semibold text-fg">{formatPrice(preview.simple)}</span>,
                        средняя <span className="font-semibold text-fg">{formatPrice(preview.medium)}</span>,
                        сложная <span className="font-semibold text-fg">{formatPrice(preview.complex)}</span>
                      </span>
                      <span className="hidden sm:inline">·</span>
                      <span>
                        средняя с пошивом — <span className="font-semibold text-fg">{formatPrice(preview.mediumSewing)}</span>
                      </span>
                    </>
                  ) : (
                    <span>исправьте ошибки в полях выше — пример пересчитается</span>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <p className="mt-5 flex items-start gap-2 px-1 text-xs leading-relaxed text-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-accent" aria-hidden="true" />
        После сохранения новые цены сразу появятся в конструкторе заказа на сайте: они хранятся в
        таблицах pricing и settings в Supabase.
      </p>

      {/* Панель сохранения */}
      <div className="sticky bottom-3 z-30 mt-6 flex flex-col gap-3 rounded-2xl border border-line bg-bg/90 p-3 shadow-soft backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <p className="flex items-center gap-2 text-xs leading-snug sm:text-sm">
          <span
            className={cn(
              "h-2 w-2 shrink-0 rounded-full",
              dirty ? "bg-amber-400" : "bg-accent",
            )}
            aria-hidden="true"
          />
          <span className={dirty ? "font-medium text-fg" : "text-muted"}>
            {dirty ? "Есть несохранённые изменения" : "Все изменения сохранены"}
          </span>
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button variant="outline" onClick={cancelDraft} disabled={!dirty || saving} className="w-full sm:w-auto">
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            Отменить
          </Button>
          <Button onClick={handleSave} disabled={!dirty || saving} className="w-full sm:w-auto">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            {saving ? "Сохраняем…" : "Сохранить изменения"}
          </Button>
        </div>
      </div>

      {/* Сброс к стандартным значениям */}
      <Modal
        open={defaultsOpen}
        onClose={() => setDefaultsOpen(false)}
        size="md"
        title="Стандартные значения"
      >
        <div className="p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-fg">
            Подставить исходные цены, коэффициенты сложности и общие правила расчёта? Текущие
            значения в форме будут заменены — изменения вступят в силу только после нажатия
            «Сохранить изменения».
          </p>
          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setDefaultsOpen(false)} className="w-full sm:w-auto">
              Отмена
            </Button>
            <Button variant="secondary" onClick={resetToDefaults} className="w-full sm:w-auto">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Подставить стандартные
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
