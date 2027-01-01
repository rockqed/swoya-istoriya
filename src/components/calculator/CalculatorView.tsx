"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  Check,
  Clock,
  Cloud,
  Copy,
  Frame,
  ImagePlus,
  Info,
  Layers,
  Loader2,
  MapPin,
  Package,
  PencilRuler,
  RectangleHorizontal,
  RotateCcw,
  Ruler,
  Scissors,
  Shield,
  Shirt,
  Sparkles,
  Trash2,
  Upload,
  X,
  Zap,
  ZoomIn,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { SocialIcon } from "@/components/ui/SocialIcons";
import { useToast } from "@/components/providers/ToastProvider";
import { ProductMockup } from "./ProductMockup";
import { useData } from "@/components/providers/DataProvider";
import { ITEM_TYPES, ITEM_TYPE_ORDER, POSITIONS } from "@/config/catalog";
import { siteConfig } from "@/config/site";
import {
  buildOrderText,
  calculatePriceRange,
  findPricingRow,
  formatPriceRange,
  type CalcBreakdown,
} from "@/lib/calculator";
import {
  ACCEPTED_IMAGE_ACCEPT,
  fileToDataUrl,
  validateImageFile,
} from "@/lib/image";
import { clamp, cn, formatCm, formatNumber, formatPrice } from "@/lib/utils";
import type { ItemType, PositionId } from "@/types";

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

const STEPS: { id: number; title: string; icon: LucideIcon }[] = [
  { id: 1, title: "Изделие", icon: Shirt },
  { id: 2, title: "Референс", icon: ImagePlus },
  { id: 3, title: "Размер", icon: Ruler },
  { id: 4, title: "Место", icon: MapPin },
  { id: 5, title: "Основа", icon: Package },
];
const TOTAL_STEPS = STEPS.length;

const MIN_CM = 0.5;
const MAX_CM = 150;

interface RefImage {
  url: string;
  width: number;
  height: number;
  name: string;
}

interface ResultState {
  breakdownMin: CalcBreakdown;
  breakdownMax: CalcBreakdown;
  text: string;
  itemType: ItemType;
  position: PositionId;
  width: number;
  height: number;
  sewing: boolean;
  priority: boolean;
  priorityPercent: number;
  /** Желаемая дата в формате ДД.ММ.ГГГГ, если указана */
  desiredDate: string | null;
  hasReference: boolean;
  minPrice: number;
}

/** Сегодняшняя дата в локальном формате YYYY-MM-DD — для атрибута min у календаря. */
function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** «2027-01-15» → «15.01.2027»; пустая строка, если формат не подходит. */
function formatDesiredDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return "";
  return `${match[3]}.${match[2]}.${match[1]}`;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function parseSize(value: string): number {
  return parseFloat(value.replace(",", "."));
}

function formatSize(value: number): string {
  const rounded = round1(value);
  return Number.isInteger(rounded) ? String(rounded) : String(rounded).replace(".", ",");
}

function formatDecimal(value: number, digits = 1): string {
  const factor = 10 ** digits;
  const rounded = Math.round(value * factor) / factor;
  const [int, frac] = String(rounded).split(".");
  return frac ? `${formatNumber(Number(int))},${frac}` : formatNumber(rounded);
}

function formatRub(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const int = Math.floor(rounded + 1e-9);
  const frac = Math.round((rounded - int) * 100);
  if (frac === 0) return formatPrice(int);
  const fracStr = String(frac).padStart(2, "0").replace(/0+$/, "");
  return `${formatNumber(int)},${fracStr}\u00A0₽`;
}

function sanitizeSizeInput(raw: string): string {
  let value = raw.replace(/[^\d.,]/g, "").replace(/\./g, ",");
  const firstComma = value.indexOf(",");
  if (firstComma !== -1) {
    value = value.slice(0, firstComma + 1) + value.slice(firstComma + 1).replace(/,/g, "");
  }
  const [intPart, fracPart] = value.split(",");
  return fracPart !== undefined
    ? `${intPart.slice(0, 3)},${fracPart.slice(0, 1)}`
    : intPart.slice(0, 3);
}

function readImageSize(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve({ width: image.naturalWidth || 1, height: image.naturalHeight || 1 });
    image.onerror = () => reject(new Error("Не удалось прочитать изображение"));
    image.src = url;
  });
}

/**
 * Синхронное копирование через скрытую textarea.
 * Вызывать строго внутри пользовательского жеста (обработчик клика):
 * на мобильных браузерах Clipboard API теряет фокус при открытии новой
 * вкладки, а execCommand("copy") успевает сработать до перехода.
 */
function copyTextSync(text: string): boolean {
  if (typeof document === "undefined") return false;
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.setAttribute("aria-hidden", "true");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "0";
  area.style.width = "1px";
  area.style.height = "1px";
  area.style.padding = "0";
  area.style.border = "0";
  area.style.outline = "none";
  area.style.boxShadow = "none";
  area.style.background = "transparent";
  area.style.opacity = "0";
  area.style.fontSize = "16px";
  area.style.pointerEvents = "none";
  document.body.appendChild(area);
  let ok = false;
  try {
    area.focus({ preventScroll: true });
    area.select();
    area.setSelectionRange(0, text.length);
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(area);
  return ok;
}

async function copyText(text: string): Promise<void> {
  if (copyTextSync(text)) return;
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  throw new Error("Не удалось скопировать текст");
}

/** Открывает ссылку в новой вкладке; если браузер заблокировал — в текущей. */
function openExternal(url: string): void {
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/* ------------------------------ small parts ----------------------------- */

function StepTitle({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary dark:text-accent">
        Шаг {n} из {TOTAL_STEPS}
      </p>
      <h2 className="mt-2 font-display text-xl font-bold leading-snug text-fg sm:text-2xl">{title}</h2>
      {hint ? <p className="mt-2 text-sm leading-relaxed text-muted">{hint}</p> : null}
    </div>
  );
}

interface StepperProps {
  current: number;
  maxVisited: number;
  isResult: boolean;
  onSelect: (step: number) => void;
}

function Stepper({ current, maxVisited, isResult, onSelect }: StepperProps) {
  return (
    <ol className="flex gap-1.5 overflow-x-auto pb-0.5 sm:gap-2">
      {STEPS.map((item) => {
        const completed = isResult || item.id < current;
        const active = !isResult && item.id === current;
        const reachable = isResult || item.id <= maxVisited;
        return (
          <li key={item.id} className="min-w-0 flex-1 sm:min-w-[74px]">
            <button
              type="button"
              onClick={() => onSelect(item.id)}
              disabled={!reachable}
              aria-current={active ? "step" : undefined}
              className={cn(
                "flex w-full flex-col items-center gap-1 rounded-2xl border px-1 py-2 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent sm:flex-row sm:gap-2 sm:px-2.5 sm:text-left",
                active
                  ? "border-primary bg-primary/[0.06] dark:border-accent dark:bg-accent/[0.07]"
                  : completed
                    ? "border-line bg-surface/60 hover:border-primary/40 dark:hover:border-accent/40"
                    : reachable
                      ? "border-line bg-surface/30 hover:border-primary/40 dark:hover:border-accent/40"
                      : "border-transparent opacity-50",
              )}
            >
              <span className="sr-only">Шаг {item.id}: </span>
              <span
                className={cn(
                  "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold sm:h-7 sm:w-7 sm:text-xs",
                  completed
                    ? "bg-accent text-[#141414]"
                    : active
                      ? "bg-primary text-white dark:bg-accent dark:text-[#141414]"
                      : "bg-surface-2 text-muted",
                )}
              >
                {completed ? <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" /> : item.id}
              </span>
              <span
                className={cn(
                  "whitespace-nowrap text-[10.5px] font-semibold leading-tight sm:text-[12.5px]",
                  active ? "text-fg" : "text-muted",
                )}
              >
                {item.title}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="truncate text-right font-medium text-fg">{value}</dd>
    </div>
  );
}

/* ------------------------------ main view ------------------------------- */

export function CalculatorView() {
  const { pricing, settings, pricingLoading: loading } = useData();
  const { toast } = useToast();

  const [step, setStep] = useState(1);
  const [maxVisited, setMaxVisited] = useState(1);
  const [view, setView] = useState<"steps" | "result">("steps");

  const [itemType, setItemType] = useState<ItemType | null>(null);
  const [ref, setRef] = useState<RefImage | null>(null);
  const [zoom, setZoom] = useState(1);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [widthStr, setWidthStr] = useState("");
  const [heightStr, setHeightStr] = useState("");
  const [proportional, setProportional] = useState(true);
  const [ratioLock, setRatioLock] = useState<number | null>(null);

  const [position, setPosition] = useState<PositionId | null>(null);
  const [sewing, setSewing] = useState<boolean | null>(null);
  const [priority, setPriority] = useState(false);
  const [desiredDate, setDesiredDate] = useState("");
  /** Минимальная дата для календаря: вычисляем после монтирования, чтобы не было расхождения при гидратации. */
  const [minDate, setMinDate] = useState("");

  const [result, setResult] = useState<ResultState | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMinDate(todayIso());
  }, []);

  const desiredDateIso = desiredDate.trim();
  const desiredDateText = desiredDateIso ? formatDesiredDate(desiredDateIso) : "";
  const desiredDateError =
    desiredDateIso && minDate && desiredDateIso < minDate
      ? "Эта дата уже прошла — выберите сегодня или более позднюю."
      : desiredDateIso && !desiredDateText
        ? "Выберите дату в календаре."
        : null;

  const row = useMemo(() => (itemType ? findPricingRow(pricing, itemType) : null), [itemType, pricing]);
  const meta = itemType ? ITEM_TYPES[itemType] : null;
  const allowedPositions = meta ? meta.positions : [];

  const refAspect = ref ? ref.width / ref.height : null;
  const aspect = refAspect ?? ratioLock;

  const widthNum = parseSize(widthStr);
  const heightNum = parseSize(heightStr);
  const sizeFilled = widthStr.trim() !== "" || heightStr.trim() !== "";
  const sizeValid =
    Number.isFinite(widthNum) &&
    Number.isFinite(heightNum) &&
    widthNum >= MIN_CM &&
    widthNum <= MAX_CM &&
    heightNum >= MIN_CM &&
    heightNum <= MAX_CM;
  const bothSidesFilled = widthStr.trim() !== "" && heightStr.trim() !== "";
  const sizeError =
    sizeFilled && !sizeValid
      ? widthNum > MAX_CM || heightNum > MAX_CM
        ? `Максимальный размер — ${MAX_CM} см по одной стороне.`
        : bothSidesFilled
          ? "Введите оба размера больше 0,5 см — например, 10 × 10."
          : null
      : null;

  const canNext =
    step === 1
      ? Boolean(itemType)
      : step === 2
        ? true
        : step === 3
          ? sizeValid
          : step === 4
            ? Boolean(position && allowedPositions.includes(position))
            : sewing !== null && !desiredDateError;

  const liveRange = useMemo(() => {
    if (!itemType || !sizeValid || sewing === null) return null;
    return calculatePriceRange({
      itemType,
      width: widthNum,
      height: heightNum,
      sewing,
      priority,
      pricing,
      settings,
    });
  }, [itemType, sizeValid, widthNum, heightNum, sewing, priority, pricing, settings]);

  const liveRangeText = liveRange ? formatPriceRange(liveRange.min.total, liveRange.max.total) : null;

  /* ----------------------------- handlers ------------------------------ */

  function selectItem(type: ItemType) {
    setItemType(type);
    const allowed = ITEM_TYPES[type].positions;
    setPosition((prev) => (prev && allowed.includes(prev) ? prev : allowed[0]));
    if (view === "result") setView("steps");
  }

  function selectPosition(next: PositionId) {
    setPosition(next);
  }

  function applyAspect(newAspect: number) {
    if (!proportional || !Number.isFinite(newAspect) || newAspect <= 0) return;
    const w = parseSize(widthStr);
    const h = parseSize(heightStr);
    if (w > 0) {
      let nextH = round1(w / newAspect);
      if (nextH > MAX_CM) {
        nextH = MAX_CM;
        setWidthStr(formatSize(clamp(round1(MAX_CM * newAspect), MIN_CM, MAX_CM)));
      }
      setHeightStr(formatSize(clamp(nextH, MIN_CM, MAX_CM)));
    } else if (h > 0) {
      let nextW = round1(h * newAspect);
      if (nextW > MAX_CM) {
        nextW = MAX_CM;
        setHeightStr(formatSize(clamp(round1(MAX_CM / newAspect), MIN_CM, MAX_CM)));
      }
      setWidthStr(formatSize(clamp(nextW, MIN_CM, MAX_CM)));
    }
  }

  function setDimensionsFromRef(image: RefImage) {
    const a = image.width / image.height;
    if (!proportional || !Number.isFinite(a) || a <= 0) return;
    autoFilledRef.current = null;
    const w = parseSize(widthStr);
    const h = parseSize(heightStr);
    if (w > 0) {
      const nextH = round1(w / a);
      if (nextH >= MIN_CM && nextH <= MAX_CM) setHeightStr(formatSize(nextH));
      return;
    }
    if (h > 0) {
      const nextW = round1(h * a);
      if (nextW >= MIN_CM && nextW <= MAX_CM) setWidthStr(formatSize(nextW));
      return;
    }
    const startW = 10;
    const startH = round1(startW / a);
    if (startH >= MIN_CM && startH <= MAX_CM) {
      setWidthStr(formatSize(startW));
      setHeightStr(formatSize(startH));
    } else {
      setWidthStr(formatSize(clamp(round1(MAX_CM * a), MIN_CM, MAX_CM)));
      setHeightStr(formatSize(MAX_CM));
    }
  }

  async function handleFile(file: File | null | undefined) {
    if (!file) return;
    const error = validateImageFile(file);
    if (error) {
      toast(error, "error");
      return;
    }
    setUploading(true);
    try {
      const url = await fileToDataUrl(file);
      const dims = await readImageSize(url);
      const image: RefImage = { url, width: dims.width, height: dims.height, name: file.name || "Референс" };
      setRef(image);
      setZoom(1);
      setDimensionsFromRef(image);
      toast("Референс загружен. Он не отправляется на сервер и не сохраняется.", "info");
    } catch {
      toast("Не удалось открыть изображение. Попробуйте файл JPG, PNG или WebP.", "error");
    } finally {
      setUploading(false);
    }
  }

  function removeRef() {
    setRef(null);
    setZoom(1);
    if (proportional) {
      const w = parseSize(widthStr);
      const h = parseSize(heightStr);
      if (w > 0 && h > 0) setRatioLock(w / h);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  /**
   * Какое поле размера пользователь редактировал последним. Нужно, чтобы
   * «Пропорционально» без референса не пересчитывало вторую сторону прямо во время
   * посимвольного ввода в неё же (иначе при вводе «20» после «2» ширина прыгала бы).
   * Пропорция фиксируется, когда пользователь переключается на другое поле.
   */
  const lastEditedRef = useRef<"width" | "height" | null>(null);
  /** Какое поле заполнено автоматически «зеркалом» первого размера (1:1), пока нет своей пропорции. */
  const autoFilledRef = useRef<"width" | "height" | null>(null);

  function resolveAspectFor(field: "width" | "height"): number | null {
    if (refAspect && Number.isFinite(refAspect) && refAspect > 0) return refAspect;
    if (ratioLock && Number.isFinite(ratioLock) && ratioLock > 0) return ratioLock;
    if (lastEditedRef.current && lastEditedRef.current !== field) {
      const w = parseSize(widthStr);
      const h = parseSize(heightStr);
      // Берём соотношение только из корректной пары — чтобы не зафиксировать,
      // например, 200:10 из состояния с ошибкой «максимальный размер — 150 см».
      if (w >= MIN_CM && w <= MAX_CM && h >= MIN_CM && h <= MAX_CM) return w / h;
    }
    return null;
  }

  function onWidthChange(raw: string) {
    const value = sanitizeSizeInput(raw);
    setWidthStr(value);
    const w = parseSize(value);
    if (!proportional) {
      autoFilledRef.current = null;
      lastEditedRef.current = "width";
      return;
    }
    if (value === "") {
      // Поле очистили — снимаем зафиксированную пропорцию, чтобы можно было ввести новое соотношение.
      if (!ref) setRatioLock(null);
      if (autoFilledRef.current === "height") {
        setHeightStr("");
        autoFilledRef.current = null;
      }
      lastEditedRef.current = "width";
      return;
    }
    if (autoFilledRef.current === "width") autoFilledRef.current = null;
    const a = resolveAspectFor("width");
    if (a && w > 0) {
      const nextH = clamp(round1(w / a), MIN_CM, MAX_CM);
      setHeightStr(formatSize(nextH));
      autoFilledRef.current = null;
      if (!ref) setRatioLock(a);
    } else if (w > 0 && (autoFilledRef.current === "height" || heightStr.trim() === "")) {
      // Своей пропорции ещё нет — подставляем вторую сторону равной первой (1:1),
      // чтобы можно было сразу продолжить. Если поправить вторую сторону, она задаст новое соотношение.
      setHeightStr(formatSize(clamp(round1(w), MIN_CM, MAX_CM)));
      autoFilledRef.current = "height";
    }
    lastEditedRef.current = "width";
  }

  function onHeightChange(raw: string) {
    const value = sanitizeSizeInput(raw);
    setHeightStr(value);
    const h = parseSize(value);
    if (!proportional) {
      autoFilledRef.current = null;
      lastEditedRef.current = "height";
      return;
    }
    if (value === "") {
      if (!ref) setRatioLock(null);
      if (autoFilledRef.current === "width") {
        setWidthStr("");
        autoFilledRef.current = null;
      }
      lastEditedRef.current = "height";
      return;
    }
    if (autoFilledRef.current === "height") {
      // Пользователь начал править автоматически подставленную сторону — не подгоняем её обратно.
      autoFilledRef.current = null;
      lastEditedRef.current = "height";
      return;
    }
    const a = resolveAspectFor("height");
    if (a && h > 0) {
      const nextW = clamp(round1(h * a), MIN_CM, MAX_CM);
      setWidthStr(formatSize(nextW));
      if (!ref) setRatioLock(a);
    } else if (h > 0 && (autoFilledRef.current === "width" || widthStr.trim() === "")) {
      setWidthStr(formatSize(clamp(round1(h), MIN_CM, MAX_CM)));
      autoFilledRef.current = "width";
    }
    lastEditedRef.current = "height";
  }

  function toggleProportional(checked: boolean) {
    setProportional(checked);
    autoFilledRef.current = null;
    if (!checked) return;
    const w = parseSize(widthStr);
    const h = parseSize(heightStr);
    const a = refAspect ?? (w > 0 && h > 0 ? w / h : null);
    setRatioLock(a);
    if (!a) {
      if (w > 0 && heightStr.trim() === "") {
        setHeightStr(formatSize(clamp(round1(w), MIN_CM, MAX_CM)));
        autoFilledRef.current = "height";
      } else if (h > 0 && widthStr.trim() === "") {
        setWidthStr(formatSize(clamp(round1(h), MIN_CM, MAX_CM)));
        autoFilledRef.current = "width";
      }
      return;
    }
    if (w > 0) {
      setHeightStr(formatSize(clamp(round1(w / a), MIN_CM, MAX_CM)));
    } else if (h > 0) {
      setWidthStr(formatSize(clamp(round1(h * a), MIN_CM, MAX_CM)));
    }
  }

  function goToStep(next: number) {
    setView("steps");
    setStep(next);
    setCopied(false);
  }

  function goPrev() {
    if (step > 1) setStep(step - 1);
  }

  function goNext() {
    if (!canNext) return;
    if (step < TOTAL_STEPS) {
      const nextStep = step + 1;
      setStep(nextStep);
      setMaxVisited((m) => Math.max(m, nextStep));
      return;
    }
    if (!itemType || !position || sewing === null || !sizeValid) return;
    const range = calculatePriceRange({
      itemType,
      width: widthNum,
      height: heightNum,
      sewing,
      priority,
      pricing,
      settings,
    });
    const orderText = buildOrderText({
      itemType,
      position,
      width: widthNum,
      height: heightNum,
      sewing,
      priority,
      priorityPercent: settings.priorityPercent,
      desiredDate: desiredDateText || null,
      totalMin: range.min.total,
      totalMax: range.max.total,
      hasReference: Boolean(ref),
    });
    setResult({
      breakdownMin: range.min,
      breakdownMax: range.max,
      text: orderText,
      itemType,
      position,
      width: widthNum,
      height: heightNum,
      sewing,
      priority,
      priorityPercent: settings.priorityPercent,
      desiredDate: desiredDateText || null,
      hasReference: Boolean(ref),
      minPrice: settings.minPrice,
    });
    setView("result");
    setCopied(false);
  }

  function resetAll() {
    setItemType(null);
    setRef(null);
    setZoom(1);
    setDragOver(false);
    setWidthStr("");
    setHeightStr("");
    setProportional(true);
    setRatioLock(null);
    lastEditedRef.current = null;
    autoFilledRef.current = null;
    setPosition(null);
    setSewing(null);
    setPriority(false);
    setDesiredDate("");
    setStep(1);
    setMaxVisited(1);
    setView("steps");
    setResult(null);
    setCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleCopy() {
    if (!result) return;
    try {
      await copyText(result.text);
      setCopied(true);
      toast("Текст заказа скопирован", "success");
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      toast("Не удалось скопировать автоматически — выделите текст заказа вручную.", "info");
    }
  }

  async function handleVk() {
    if (!result) return;
    const text = result.text;
    const chatUrl = siteConfig.socials.vk.chatUrl;
    const okToast = "Текст заказа скопирован — вставьте его в чат сообществу ВКонтакте";
    const failToast = "Открыли чат ВКонтакте. Скопируйте текст заказа вручную из поля ниже.";
    const markCopied = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    };

    // 1. Основной путь для телефона и десктопа: копируем синхронно, пока страница
    //    в фокусе, и только потом уходим в чат ВКонтакте.
    if (copyTextSync(text)) {
      markCopied();
      toast(okToast, "success");
      openExternal(chatUrl);
      return;
    }

    // 2. Запасной путь: Clipboard API требует фокуса, поэтому сначала копируем,
    //    затем открываем чат (если новую вкладку заблокируют — откроем в текущей).
    let copied = false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
        markCopied();
      }
    } catch {
      copied = false;
    }
    toast(copied ? okToast : failToast, copied ? "success" : "info");
    const win = window.open(chatUrl, "_blank");
    if (!win) window.location.assign(chatUrl);
  }

  const previewWidth = sizeValid ? widthNum : 0;
  const previewHeight = sizeValid ? heightNum : 0;
  const previewProps = itemType
    ? {
        itemType,
        position,
        widthCm: previewWidth,
        heightCm: previewHeight,
        refUrl: ref?.url ?? null,
        zoom,
      }
    : null;
  const preview = previewProps ? <ProductMockup {...previewProps} /> : null;

  /* ------------------------------- render ------------------------------ */

  return (
    <>
      <PageHeader
        compact
        eyebrow="Конструктор заказа"
        title={
          <>
            Соберите заказ на вышивку <span className="text-gradient">за минуту</span>
          </>
        }
        description="Ответьте на пять простых вопросов — покажу предварительный диапазон цены, разберу расчёт по формуле и сформирую готовый текст заказа, который можно скопировать и отправить мне."
      />

      <section className="container py-6 sm:py-8 lg:py-9">
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] xl:gap-8">
          {/* -------------------------- левая колонка ------------------------- */}
          <div className="min-w-0 space-y-4 sm:space-y-5">
            <div className="surface-card p-2.5 sm:p-3.5">
              <Stepper
                current={step}
                maxVisited={maxVisited}
                isResult={view === "result"}
                onSelect={goToStep}
              />
            </div>

            <div className="surface-card p-4 sm:p-6">
              <AnimatePresence mode="wait" initial={false}>
                {view === "result" && result ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <ResultContent
                      result={result}
                      copied={copied}
                      onCopy={handleCopy}
                      onVk={handleVk}
                      onEdit={() => goToStep(TOTAL_STEPS)}
                      onReset={resetAll}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key={`step-${step}`}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {/* ------------------------- ШАГ 1 ------------------------- */}
                    {step === 1 ? (
                      <>
                        <StepTitle
                          n={1}
                          title="Выберите изделие"
                          hint="От изделия зависит базовая стоимость и доступные места для вышивки."
                        />
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                          {ITEM_TYPE_ORDER.map((type) => {
                            const typeMeta = ITEM_TYPES[type];
                            const Icon = ITEM_ICONS[type];
                            const active = itemType === type;
                            return (
                              <button
                                key={type}
                                type="button"
                                aria-pressed={active}
                                onClick={() => selectItem(type)}
                                className={cn(
                                  "group relative flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent",
                                  active
                                    ? "border-primary bg-primary/[0.06] shadow-glow-sm dark:border-accent dark:bg-accent/[0.07]"
                                    : "border-line bg-surface/50 hover:border-primary/40 hover:bg-surface dark:hover:border-accent/40",
                                )}
                              >
                                <span
                                  className={cn(
                                    "grid h-11 w-11 shrink-0 place-items-center rounded-xl transition",
                                    active
                                      ? "bg-accent text-[#141414]"
                                      : "bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent",
                                  )}
                                >
                                  <Icon className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-center justify-between gap-2">
                                    <span className="font-display text-[15px] font-bold text-fg">
                                      {typeMeta.label}
                                    </span>
                                    {active ? (
                                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent text-[#141414]">
                                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                                      </span>
                                    ) : null}
                                  </span>
                                  <span className="mt-1 block text-[13px] leading-snug text-muted">
                                    {typeMeta.description}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    ) : null}

                    {/* ------------------------- ШАГ 2 ------------------------- */}
                    {step === 2 ? (
                      <>
                        <StepTitle
                          n={2}
                          title="Добавьте референс"
                          hint="Фото или картинка с будущей вышивкой — по желанию. Референс используется только для предпросмотра: он не сохраняется и никуда не отправляется."
                        />
                        <div className="mt-5">
                          {!ref ? (
                            <div
                              onDragOver={(event) => {
                                event.preventDefault();
                                setDragOver(true);
                              }}
                              onDragLeave={(event) => {
                                event.preventDefault();
                                setDragOver(false);
                              }}
                              onDrop={(event) => {
                                event.preventDefault();
                                setDragOver(false);
                                void handleFile(event.dataTransfer.files?.[0]);
                              }}
                              className={cn(
                                "flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-5 py-10 text-center transition",
                                dragOver
                                  ? "border-primary bg-primary/[0.06] dark:border-accent dark:bg-accent/[0.06]"
                                  : "border-line bg-surface/40",
                                uploading && "pointer-events-none opacity-60",
                              )}
                            >
                              <input
                                ref={fileInputRef}
                                type="file"
                                accept={ACCEPTED_IMAGE_ACCEPT}
                                className="sr-only"
                                onChange={(event) => {
                                  void handleFile(event.target.files?.[0]);
                                  event.target.value = "";
                                }}
                              />
                              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent text-[#141414] shadow-lime">
                                {uploading ? (
                                  <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                                ) : (
                                  <Upload className="h-6 w-6" aria-hidden="true" />
                                )}
                              </span>
                              <p className="mt-4 font-display text-lg font-bold text-fg">
                                {uploading ? "Открываем изображение…" : "Перетащите файл сюда"}
                              </p>
                              <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">
                                JPG, PNG или WebP, до 5 МБ. Или выберите файл с устройства — он никуда не
                                загружается.
                              </p>
                              <Button
                                variant="outline"
                                className="mt-4"
                                disabled={uploading}
                                onClick={() => fileInputRef.current?.click()}
                              >
                                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                                Выбрать файл
                              </Button>
                            </div>
                          ) : (
                            <div className="rounded-3xl border border-line bg-surface/40 p-4 sm:p-5">
                              <div className="grid gap-4 sm:grid-cols-[1.15fr_1fr] sm:items-center">
                                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-black/85">
                                  <img
                                    src={ref.url}
                                    alt="Загруженный референс"
                                    className="h-full w-full object-contain transition-transform duration-200"
                                    style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
                                  />
                                </div>
                                <div>
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                      <p className="truncate font-display text-base font-bold text-fg">
                                        {ref.name}
                                      </p>
                                      <p className="mt-0.5 text-xs text-muted">
                                        {ref.width} × {ref.height} px
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={removeRef}
                                      aria-label="Удалить референс"
                                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-muted transition hover:border-red-400/60 hover:text-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent"
                                    >
                                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                  </div>

                                  <div className="mt-5">
                                    <div className="flex items-center justify-between gap-3 text-sm">
                                      <label htmlFor="zoom-range" className="flex items-center gap-2 font-medium text-fg">
                                        <ZoomIn className="h-4 w-4" aria-hidden="true" />
                                        Масштаб предпросмотра
                                      </label>
                                      <span className="tabular-nums text-muted">
                                        ×{zoom.toFixed(1).replace(".", ",")}
                                      </span>
                                    </div>
                                    <input
                                      id="zoom-range"
                                      type="range"
                                      min={1}
                                      max={3}
                                      step={0.1}
                                      value={zoom}
                                      onChange={(event) => setZoom(Number(event.target.value))}
                                      className="mt-2 h-2 w-full cursor-pointer accent-primary dark:accent-[#B5E74D]"
                                    />
                                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                                      Двигайте ползунок, чтобы рассмотреть детали. На схеме изделия масштаб
                                      тоже учитывается.
                                    </p>
                                  </div>

                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="-ml-2 mt-3"
                                    onClick={() => fileInputRef.current?.click()}
                                  >
                                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                                    Заменить файл
                                  </Button>
                                </div>
                              </div>
                              <input
                                ref={fileInputRef}
                                type="file"
                                accept={ACCEPTED_IMAGE_ACCEPT}
                                className="sr-only"
                                onChange={(event) => {
                                  void handleFile(event.target.files?.[0]);
                                  event.target.value = "";
                                }}
                              />
                            </div>
                          )}
                        </div>
                        <p className="mt-4 flex items-start gap-2 rounded-2xl bg-primary/[0.06] px-4 py-3 text-xs leading-relaxed text-muted dark:bg-accent/[0.06]">
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-accent" aria-hidden="true" />
                          Референс хранится только в памяти браузера до обновления страницы. Если хотите
                          показать мастеру — просто приложите её к сообщению с заказом.
                        </p>
                      </>
                    ) : null}

                    {/* ------------------------- ШАГ 3 ------------------------- */}
                    {step === 3 ? (
                      <>
                        <StepTitle
                          n={3}
                          title="Укажите размер вышивки"
                          hint="Ширина и высота в сантиметрах. С галочкой «Пропорционально» вторая сторона считается сама: по пропорциям референса, а без него — подставляется равной первой, пока вы не зададите своё соотношение."
                        />
                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                          <div>
                            <label htmlFor="calc-width" className="label">
                              Ширина, см
                            </label>
                            <div className="relative">
                              <input
                                id="calc-width"
                                type="text"
                                inputMode="decimal"
                                autoComplete="off"
                                value={widthStr}
                                onChange={(event) => onWidthChange(event.target.value)}
                                placeholder="Например, 10"
                                aria-invalid={sizeError ? true : undefined}
                                className="field pr-11"
                              />
                              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted">
                                см
                              </span>
                            </div>
                          </div>
                          <div>
                            <label htmlFor="calc-height" className="label">
                              Высота, см
                            </label>
                            <div className="relative">
                              <input
                                id="calc-height"
                                type="text"
                                inputMode="decimal"
                                autoComplete="off"
                                value={heightStr}
                                onChange={(event) => onHeightChange(event.target.value)}
                                placeholder="Например, 10"
                                aria-invalid={sizeError ? true : undefined}
                                className="field pr-11"
                              />
                              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted">
                                см
                              </span>
                            </div>
                          </div>
                        </div>

                        <label className="mt-4 inline-flex min-h-[44px] cursor-pointer select-none items-center gap-3">
                          <input
                            type="checkbox"
                            checked={proportional}
                            onChange={(event) => toggleProportional(event.target.checked)}
                            className="h-5 w-5 rounded accent-primary dark:accent-[#B5E74D]"
                          />
                          <span className="text-sm font-medium text-fg">Пропорционально</span>
                          <span className="hidden text-xs text-muted sm:inline">
                            — сохранять соотношение сторон
                          </span>
                        </label>

                        {proportional && ref ? (
                          <p className="mt-1 text-xs text-muted">
                            Пропорции взяты из референса: {ref.width} × {ref.height} px.{" "}
                            <button
                              type="button"
                              onClick={removeRef}
                              className="font-medium text-primary underline-offset-2 hover:underline dark:text-accent"
                            >
                              Убрать референс
                            </button>
                          </p>
                        ) : proportional ? (
                          <p className="mt-1 text-xs text-muted">
                            Референс не загружен: вторая сторона подставляется равной первой, а затем
                            сохраняется введённое вами соотношение.
                          </p>
                        ) : null}

                        {sizeError ? (
                          <p className="mt-3 flex items-start gap-2 text-sm text-red-500" role="alert">
                            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                            {sizeError}
                          </p>
                        ) : null}

                        {sizeValid ? (
                          <p className="mt-3 text-sm text-muted">
                            Площадь вышивки:{" "}
                            <span className="font-semibold text-fg">
                              {formatDecimal(widthNum * heightNum, 2)} см²
                            </span>
                            . Предварительный расчёт появится после выбора основы.
                          </p>
                        ) : null}

                        <div className="mt-5 rounded-3xl border border-line bg-surface/40 p-4 xl:hidden">
                          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                            Предпросмотр на изделии
                          </p>
                          {preview ? <div className="mx-auto max-w-[300px]">{preview}</div> : null}
                        </div>
                      </>
                    ) : null}

                    {/* ------------------------- ШАГ 4 ------------------------- */}
                    {step === 4 ? (
                      <>
                        <StepTitle
                          n={4}
                          title="Где разместить вышивку?"
                          hint="Доступные места зависят от выбранного изделия. Точное расположение всегда можно уточнить у мастера перед началом работы."
                        />
                        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {allowedPositions.map((pos) => {
                            const active = position === pos;
                            return (
                              <button
                                key={pos}
                                type="button"
                                aria-pressed={active}
                                onClick={() => selectPosition(pos)}
                                className={cn(
                                  "flex min-h-[56px] items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent",
                                  active
                                    ? "border-primary bg-primary/[0.07] text-fg shadow-glow-sm dark:border-accent dark:bg-accent/[0.08]"
                                    : "border-line bg-surface/50 text-muted hover:border-primary/40 hover:text-fg dark:hover:border-accent/40",
                                )}
                              >
                                <span>{POSITIONS[pos].label}</span>
                                <span
                                  className={cn(
                                    "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                                    active ? "border-transparent bg-accent text-[#141414]" : "border-line",
                                  )}
                                >
                                  {active ? <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" /> : null}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        <div className="mt-5 rounded-3xl border border-line bg-surface/40 p-4 xl:hidden">
                          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                            Предпросмотр на изделии
                          </p>
                          {preview ? <div className="mx-auto max-w-[280px]">{preview}</div> : null}
                        </div>
                      </>
                    ) : null}

                    {/* ------------------------- ШАГ 5 ------------------------- */}
                    {step === 5 ? (
                      <>
                        <StepTitle
                          n={5}
                          title="Что будет основой?"
                          hint="Если у вас уже есть изделие — выберите первый вариант. Если нет, подберу ткань и сошью изделие под вышивку."
                        />
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                          <button
                            type="button"
                            aria-pressed={sewing === false}
                            onClick={() => setSewing(false)}
                            className={cn(
                              "relative flex h-full flex-col rounded-3xl border p-5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent",
                              sewing === false
                                ? "border-primary bg-primary/[0.06] shadow-glow-sm dark:border-accent dark:bg-accent/[0.07]"
                                : "border-line bg-surface/50 hover:border-primary/40 dark:hover:border-accent/40",
                            )}
                          >
                            <span className="flex items-start justify-between gap-3">
                              <span
                                className={cn(
                                  "grid h-12 w-12 place-items-center rounded-2xl",
                                  sewing === false
                                    ? "bg-accent text-[#141414]"
                                    : "bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent",
                                )}
                              >
                                <Package className="h-5 w-5" aria-hidden="true" />
                              </span>
                              <span
                                className={cn(
                                  "grid h-6 w-6 place-items-center rounded-full border",
                                  sewing === false
                                    ? "border-transparent bg-accent text-[#141414]"
                                    : "border-line",
                                )}
                              >
                                {sewing === false ? (
                                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                                ) : null}
                              </span>
                            </span>
                            <span className="mt-4 font-display text-lg font-bold text-fg">Принесу своё</span>
                            <span className="mt-1 text-sm leading-relaxed text-muted">
                              У вас уже есть изделие: футболка, худи, полотенце, халат, подушка или
                              что-то другое.
                            </span>
                            <span className="mt-4 inline-flex w-fit items-center rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold text-fg">
                              Без доплаты
                            </span>
                          </button>

                          <button
                            type="button"
                            aria-pressed={sewing === true}
                            onClick={() => setSewing(true)}
                            className={cn(
                              "relative flex h-full flex-col rounded-3xl border p-5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent",
                              sewing === true
                                ? "border-primary bg-primary/[0.06] shadow-glow-sm dark:border-accent dark:bg-accent/[0.07]"
                                : "border-line bg-surface/50 hover:border-primary/40 dark:hover:border-accent/40",
                            )}
                          >
                            <span className="flex items-start justify-between gap-3">
                              <span
                                className={cn(
                                  "grid h-12 w-12 place-items-center rounded-2xl",
                                  sewing === true
                                    ? "bg-accent text-[#141414]"
                                    : "bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent",
                                )}
                              >
                                <Scissors className="h-5 w-5" aria-hidden="true" />
                              </span>
                              <span
                                className={cn(
                                  "grid h-6 w-6 place-items-center rounded-full border",
                                  sewing === true
                                    ? "border-transparent bg-accent text-[#141414]"
                                    : "border-line",
                                )}
                              >
                                {sewing === true ? (
                                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                                ) : null}
                              </span>
                            </span>
                            <span className="mt-4 font-display text-lg font-bold text-fg">Нужен пошив</span>
                            <span className="mt-1 text-sm leading-relaxed text-muted">
                              Подберу ткань и фурнитуру, сошью изделие под размер и расположение
                              вышивки.
                            </span>
                            <span className="mt-4 inline-flex w-fit items-center rounded-full bg-accent px-3 py-1 text-xs font-bold text-[#141414]">
                              {row && row.sewing_price > 0
                                ? `+ ${formatPrice(row.sewing_price)} к стоимости`
                                : "Стоимость рассчитаю индивидуально"}
                            </span>
                          </button>
                        </div>
                        {sewing === true && row && row.sewing_price === 0 ? (
                          <p className="mt-4 flex items-start gap-2 rounded-2xl bg-primary/[0.06] px-4 py-3 text-xs leading-relaxed text-muted dark:bg-accent/[0.06]">
                            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-accent" aria-hidden="true" />
                            Для этого изделия пошив оценивается индивидуально — мастер свяжется с вами
                            и назовёт точную сумму после обсуждения деталей.
                          </p>
                        ) : null}

                        <div className="mt-6 border-t border-line pt-5">
                          <h3 className="font-display text-base font-bold text-fg">Срочность заказа</h3>
                          <p className="mt-1 text-sm leading-relaxed text-muted">
                            Иногда очередь на вышивку растягивается. Приоритетный заказ я беру в
                            работу раньше остальных — он не ждёт своей очереди.
                          </p>
                          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <button
                              type="button"
                              aria-pressed={!priority}
                              onClick={() => setPriority(false)}
                              className={cn(
                                "relative flex h-full flex-col rounded-3xl border p-5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent",
                                !priority
                                  ? "border-primary bg-primary/[0.06] shadow-glow-sm dark:border-accent dark:bg-accent/[0.07]"
                                  : "border-line bg-surface/50 hover:border-primary/40 dark:hover:border-accent/40",
                              )}
                            >
                              <span className="flex items-start justify-between gap-3">
                                <span
                                  className={cn(
                                    "grid h-12 w-12 place-items-center rounded-2xl",
                                    !priority
                                      ? "bg-accent text-[#141414]"
                                      : "bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent",
                                  )}
                                >
                                  <Clock className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <span
                                  className={cn(
                                    "grid h-6 w-6 place-items-center rounded-full border",
                                    !priority
                                      ? "border-transparent bg-accent text-[#141414]"
                                      : "border-line",
                                  )}
                                >
                                  {!priority ? (
                                    <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                                  ) : null}
                                </span>
                              </span>
                              <span className="mt-4 font-display text-lg font-bold text-fg">Обычный заказ</span>
                              <span className="mt-1 text-sm leading-relaxed text-muted">
                                Возьму в работу в порядке очереди — когда подойдёт запись на ваш
                                заказ.
                              </span>
                              <span className="mt-4 inline-flex w-fit items-center rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold text-fg">
                                Без наценки
                              </span>
                            </button>

                            <button
                              type="button"
                              aria-pressed={priority}
                              onClick={() => setPriority(true)}
                              className={cn(
                                "relative flex h-full flex-col rounded-3xl border p-5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent",
                                priority
                                  ? "border-primary bg-primary/[0.06] shadow-glow-sm dark:border-accent dark:bg-accent/[0.07]"
                                  : "border-line bg-surface/50 hover:border-primary/40 dark:hover:border-accent/40",
                              )}
                            >
                              <span className="flex items-start justify-between gap-3">
                                <span
                                  className={cn(
                                    "grid h-12 w-12 place-items-center rounded-2xl",
                                    priority
                                      ? "bg-accent text-[#141414]"
                                      : "bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent",
                                  )}
                                >
                                  <Zap className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <span
                                  className={cn(
                                    "grid h-6 w-6 place-items-center rounded-full border",
                                    priority
                                      ? "border-transparent bg-accent text-[#141414]"
                                      : "border-line",
                                  )}
                                >
                                  {priority ? (
                                    <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                                  ) : null}
                                </span>
                              </span>
                              <span className="mt-4 font-display text-lg font-bold text-fg">
                                Приоритетный заказ
                              </span>
                              <span className="mt-1 text-sm leading-relaxed text-muted">
                                Возьму вне очереди — вперёд других заказов, даже если сейчас много
                                работы.
                              </span>
                              <span className="mt-4 inline-flex w-fit items-center rounded-full bg-accent px-3 py-1 text-xs font-bold text-[#141414]">
                                {settings.priorityPercent > 0
                                  ? `+${settings.priorityPercent}% к стоимости`
                                  : "Вне очереди"}
                              </span>
                            </button>
                          </div>
                          <p className="mt-3 text-xs leading-relaxed text-muted">
                            Приоритет — это место в очереди, а не сокращение времени работы. Сроки для
                            приоритетного заказа: именная вышивка на готовом изделии — 1–3 рабочих
                            дня, пошив — 3–7 рабочих дней. Обычные заказы выполняю в порядке очереди;
                            точный срок назову после просмотра макета.
                          </p>
                        </div>

                        <div className="mt-6 border-t border-line pt-5">
                          <h3 className="font-display text-base font-bold text-fg">Желаемая дата</h3>
                          <p className="mt-1 text-sm leading-relaxed text-muted">
                            Необязательно. Если заказ нужен к определённому дню — подарок, праздник или
                            событие — укажите дату, и я учту её при планировании. Точный срок подтвержу
                            после согласования макета.
                          </p>
                          <div className="mt-4 max-w-xs">
                            <label htmlFor="desired-date" className="label">
                              Дата (дд.мм.гггг)
                            </label>
                            <div className="flex items-center gap-2">
                              <input
                                id="desired-date"
                                type="date"
                                value={desiredDate}
                                min={minDate || undefined}
                                onFocus={() => {
                                  // При нажатии на календарь ставим сегодняшнюю дату, чтобы
                                  // он открылся на текущем месяце с выделенным сегодня.
                                  if (!desiredDate) setDesiredDate(minDate || todayIso());
                                }}
                                onClick={() => {
                                  if (!desiredDate) setDesiredDate(minDate || todayIso());
                                }}
                                onChange={(event) => setDesiredDate(event.target.value)}
                                aria-invalid={desiredDateError ? true : undefined}
                                aria-describedby={desiredDateError ? "desired-date-error" : "desired-date-hint"}
                                className="field"
                              />
                              {desiredDate ? (
                                <button
                                  type="button"
                                  onClick={() => setDesiredDate("")}
                                  aria-label="Очистить желаемую дату"
                                  title="Очистить дату"
                                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-muted transition hover:border-red-400/60 hover:text-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent"
                                >
                                  <X className="h-4 w-4" aria-hidden="true" />
                                </button>
                              ) : null}
                            </div>
                            {desiredDateError ? (
                              <p
                                id="desired-date-error"
                                role="alert"
                                className="mt-2 text-xs leading-relaxed text-red-600 dark:text-red-400"
                              >
                                {desiredDateError}
                              </p>
                            ) : (
                              <p id="desired-date-hint" className="mt-2 text-xs leading-relaxed text-muted">
                                {desiredDateText
                                  ? `Выбрано: ${desiredDateText}. Нажмите на крестик, чтобы убрать дату.`
                                  : "Нажмите на поле — откроется календарь на сегодняшней дате. Можно оставить пустым."}
                              </p>
                            )}
                          </div>
                        </div>

                        {liveRangeText ? (
                          <div className="mt-4 rounded-2xl border border-line bg-surface/50 px-4 py-3">
                            <p className="text-sm text-muted">
                              Предварительная стоимость:{" "}
                              <span className="font-display text-lg font-bold text-fg">{liveRangeText}</span>
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-muted">
                              Диапазон — от простой вышивки до сложной. Точную сумму мастер назовёт после
                              просмотра макета.
                            </p>
                          </div>
                        ) : null}
                      </>
                    ) : null}

                    {/* --------------------- навигация по шагам -------------------- */}
                    <div className="mt-7 flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <Button variant="ghost" onClick={goPrev} disabled={step === 1} className="w-full sm:w-auto">
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        Назад
                      </Button>
                      <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
                        {step === 2 ? (
                          <Button variant="outline" onClick={goNext} className="w-full sm:w-auto">
                            Пропустить
                          </Button>
                        ) : null}
                        <Button onClick={goNext} disabled={!canNext} className="w-full sm:w-auto">
                          {step === TOTAL_STEPS ? "Рассчитать стоимость" : "Далее"}
                          {step === TOTAL_STEPS ? (
                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="space-y-1.5 px-1 text-xs leading-relaxed text-muted">
              <p>
                Нужна помощь с выбором? Напишите{" "}
                <a
                  href={siteConfig.socials.vk.chatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center align-middle font-semibold text-primary underline-offset-2 hover:underline dark:text-accent"
                >
                  во ВКонтакте
                </a>{" "}
                или позвоните по телефону{" "}
                <a
                  href={siteConfig.phoneHref}
                  className="inline-flex min-h-11 items-center align-middle font-semibold text-fg hover:text-primary dark:hover:text-accent"
                >
                  {siteConfig.phone}
                </a>
                .
              </p>
              <p>
                Сроки для приоритетного заказа: именная вышивка на готовом изделии — 1–3 рабочих дня,
                пошив — 3–7 рабочих дней, корпоративные партии — от 5 рабочих дней. Обычные заказы
                выполняю в порядке очереди. Приоритетный заказ можно выбрать на пятом шаге — он
                делается вне очереди, наценка сразу войдёт в расчёт. Точный срок скажу после
                согласования макета.
              </p>
              <p>
                Расчёт предварительный и не является публичной офертой. Итоговую стоимость подтвержу
                после согласования макета и изделия.
              </p>
            </div>
          </div>

          {/* -------------------------- правая колонка ------------------------ */}
          <aside className="space-y-4 xl:sticky xl:top-20 xl:max-h-[calc(100vh-6rem)] xl:overflow-y-auto xl:overscroll-contain xl:pr-1 xl:[scrollbar-width:thin]">
            <div className="surface-card overflow-hidden">
              <div className="relative border-b border-line bg-gradient-to-br from-primary/[0.07] via-transparent to-accent/[0.10] p-4 sm:p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                    Предпросмотр
                  </p>
                  <span className="max-w-[60%] truncate rounded-full bg-bg/70 px-2.5 py-1 text-[11px] font-semibold text-muted">
                    {itemType ? ITEM_TYPES[itemType].label : "изделие не выбрано"}
                  </span>
                </div>

                <div className="mt-2">
                  {itemType ? (
                    <div className="mx-auto w-full max-w-[min(420px,40vh)]">{preview}</div>
                  ) : (
                    <div className="mx-auto mt-2 flex aspect-square w-full max-w-[min(420px,28vh)] flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-surface/40 px-5 text-center">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
                        <Shirt className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <p className="mt-3 font-display text-sm font-bold text-fg">Здесь появится схема</p>
                      <p className="mt-1 max-w-[220px] text-xs leading-relaxed text-muted">
                        Выберите изделие в шаге 1 — покажу, как будет смотреться вышивка.
                      </p>
                    </div>
                  )}
                </div>

                {itemType ? (
                  <p className="mt-2 text-center text-xs text-muted">
                    {position ? POSITIONS[position].label : "Место не выбрано"}
                    {sizeValid ? ` · ${formatCm(widthNum)} × ${formatCm(heightNum)} см` : ""}
                    {ref ? " · с референсом" : ""}
                  </p>
                ) : null}
              </div>

              <div className="p-4 sm:p-4">
                <dl className="space-y-1.5 text-[13px]">
                  <SummaryRow label="Изделие" value={itemType ? ITEM_TYPES[itemType].shortLabel : "—"} />
                  <SummaryRow
                    label="Размер"
                    value={sizeValid ? `${formatCm(widthNum)} × ${formatCm(heightNum)} см` : "—"}
                  />
                  <SummaryRow label="Место" value={position ? POSITIONS[position].label : "—"} />
                  <SummaryRow label="Референс" value={ref ? "загружен" : "нет"} />
                  <SummaryRow
                    label="Основа"
                    value={sewing === true ? "нужен пошив" : sewing === false ? "своё изделие" : "—"}
                  />
                  <SummaryRow
                    label="Срочность"
                    value={
                      priority
                        ? settings.priorityPercent > 0
                          ? `приоритет (+${settings.priorityPercent}%)`
                          : "приоритетный"
                        : "обычный"
                    }
                  />
                  <SummaryRow label="Желаемая дата" value={desiredDateText || "—"} />
                </dl>

                <div className="mt-4 rounded-2xl bg-primary/[0.06] p-3.5 dark:bg-accent/[0.07]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                    Предварительная стоимость
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold leading-tight text-fg sm:text-[1.7rem]">
                    {liveRangeText ?? "—"}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                    {liveRangeText
                      ? `${liveRange && (liveRange.min.minApplied || liveRange.max.minApplied) ? "Учтена минимальная стоимость заказа. " : ""}Диапазон зависит от сложности вышивки — точную сумму мастер назовёт после просмотра макета.`
                      : "Выберите изделие, размер и основу — покажу диапазон стоимости."}
                  </p>
                </div>

                {loading ? (
                  <p className="mt-3 flex items-center gap-2 text-xs text-muted">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Загружаем актуальные цены…
                  </p>
                ) : null}

                {view === "steps" && step > 1 ? (
                  <button
                    type="button"
                    onClick={resetAll}
                    className="mt-2 inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-muted transition hover:text-fg"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Сбросить всё
                  </button>
                ) : null}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

/* ------------------------------- result --------------------------------- */

interface ResultContentProps {
  result: ResultState;
  copied: boolean;
  onCopy: () => void;
  onVk: () => void;
  onEdit: () => void;
  onReset: () => void;
}

function formatRubRange(a: number, b: number): string {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return Math.abs(hi - lo) < 0.005 ? formatRub(lo) : `${formatRub(lo)} – ${formatRub(hi)}`;
}

function ResultContent({ result, copied, onCopy, onVk, onEdit, onReset }: ResultContentProps) {
  const lo = result.breakdownMin;
  const hi = result.breakdownMax;
  const itemMeta = ITEM_TYPES[result.itemType];
  const roundingStep = hi.rounding;
  const lowBase = Math.max(lo.subtotal, result.minPrice);
  const highBase = Math.max(hi.subtotal, result.minPrice);
  const lowRounding = Math.max(0, lo.total - lowBase);
  const highRounding = Math.max(0, hi.total - highBase);
  const totalText = formatPriceRange(lo.total, hi.total);
  const minMult = Math.min(lo.complexityMultiplier, hi.complexityMultiplier);
  const maxMult = Math.max(lo.complexityMultiplier, hi.complexityMultiplier);
  const multiplierText =
    Math.abs(maxMult - minMult) < 0.005
      ? formatDecimal(minMult, 2)
      : `от ${formatDecimal(minMult, 2)} до ${formatDecimal(maxMult, 2)}`;

  const rows: { label: string; sub?: string; value: string }[] = [
    {
      label: "Изделие (база)",
      sub: `${itemMeta.label}${result.sewing ? " · с пошивом" : " · своё изделие"}`,
      value: formatPrice(lo.basePrice),
    },
    {
      label: "Машинная вышивка",
      sub: `${formatCm(lo.width)} × ${formatCm(lo.height)} см = ${formatDecimal(lo.area, 2)} см² × ${formatDecimal(lo.pricePerCm2, 2)} ₽/см² × коэффициент ${multiplierText}`,
      value: formatRubRange(lo.embroideryCost, hi.embroideryCost),
    },
  ];
  if (hi.sewingCost > 0) {
    rows.push({
      label: "Пошив изделия",
      sub: "подбор ткани и изготовление под вышивку",
      value: formatPrice(hi.sewingCost),
    });
  }
  if (hi.priority) {
    rows.push({
      label: "Приоритетный заказ",
      sub:
        hi.priorityPercent > 0
          ? `вне очереди, +${hi.priorityPercent}% к стоимости работ`
          : "вне очереди, без наценки",
      value: formatRubRange(lo.priorityCost, hi.priorityCost),
    });
  }
  if (lo.minApplied || hi.minApplied) {
    rows.push({
      label: "Минимальная стоимость заказа",
      sub: "если по формуле вышло меньше — применяем минимальную сумму",
      value: formatPrice(result.minPrice),
    });
  }
  if (roundingStep > 0) {
    rows.push({
      label: `Округление вверх до ${roundingStep} ₽`,
      sub: "итоговая сумма всегда кратна шагу округления",
      value: `+ ${formatPriceRange(lowRounding, highRounding)}`,
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="eyebrow">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Предварительный расчёт
        </span>
      </div>
      <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-fg sm:text-[1.7rem]">
        Стоимость вашего заказа
      </h2>

      <div className="relative mt-5 overflow-hidden rounded-3xl bg-gradient-to-br from-primary-700 via-primary-600 to-[#3F1370] p-6 text-white shadow-glow sm:p-7">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="bg-dots absolute inset-0 opacity-[0.12]" />
          <div className="absolute -right-14 -top-14 h-56 w-56 rounded-full bg-accent/30 blur-[80px]" />
        </div>
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">
            Предварительная стоимость
          </p>
          <p className="mt-1 font-display text-[2rem] font-bold leading-[1.05] sm:text-5xl">
            {totalText}
          </p>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/80">
            Предварительный диапазон по формуле студии: от простой вышивки до сложной
            {hi.sewingCost > 0 ? ", с учётом пошива" : ""}
            {hi.priority
              ? hi.priorityPercent > 0
                ? ` и с наценкой ${hi.priorityPercent}% за приоритетный заказ (вне очереди)`
                : " и с приоритетным заказом (вне очереди)"
              : ""}
            . Точную стоимость мастер подтвердит после просмотра макета — она зависит от сложности
            рисунка.
          </p>
        </div>
      </div>

      <h3 className="mt-7 font-display text-base font-bold text-fg">Из чего складывается цена</h3>
      <div className="mt-3 overflow-hidden rounded-3xl border border-line">
        {rows.map((rowItem, index) => (
          <div
            key={rowItem.label}
            className={cn(
              "flex items-start justify-between gap-4 px-4 py-3.5 sm:px-5",
              index > 0 && "border-t border-line",
            )}
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-fg">{rowItem.label}</p>
              {rowItem.sub ? (
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{rowItem.sub}</p>
              ) : null}
            </div>
            <p className="shrink-0 font-display text-base font-bold text-fg">{rowItem.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-fg">Текст заказа</h3>
          <span className="text-xs text-muted">Скопируйте и отправьте мне в удобном мессенджере</span>
        </div>
        <pre className="mt-3 whitespace-pre-wrap break-words rounded-2xl border border-line bg-surface/70 p-4 font-sans text-sm leading-relaxed text-fg/90">
          {result.text}
        </pre>
      </div>

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
        <Button variant="secondary" size="md" onClick={onVk} className="w-full sm:w-auto">
          <SocialIcon id="vk" className="h-4 w-4" />
          Написать во ВКонтакте
        </Button>
        <Button variant="outline" size="md" onClick={onCopy} className="w-full sm:w-auto">
          {copied ? (
            <Check className="h-4 w-4 text-accent-600 dark:text-accent" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          {copied ? "Скопировано!" : "Скопировать текст"}
        </Button>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        Кнопка «Написать во ВКонтакте» скопирует текст заказа и откроет чат с сообществом студии — останется
        вставить сообщение. При желании приложите туда референс или фото изделия. Можно также
        скопировать текст и отправить его в MAX или любой удобный мессенджер.
      </p>

      <div className="mt-6 flex flex-col gap-2.5 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="outline" size="md" onClick={onEdit} className="w-full sm:w-auto">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Изменить параметры
        </Button>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/portfolio"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-muted transition hover:text-fg"
          >
            Смотреть похожие работы
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Button variant="ghost" size="md" onClick={onReset} className="w-full sm:w-auto">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Новый расчёт
          </Button>
        </div>
      </div>
    </div>
  );
}
