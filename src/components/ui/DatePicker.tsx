"use client";

import {
  useEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

/* ------------------------------- helpers -------------------------------- */

const MONTHS_NOM = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];
const MONTHS_GEN = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];
const MONTHS_SHORT = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];
const WEEKDAYS_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const WEEKDAYS_FULL = ["понедельник", "вторник", "среда", "четверг", "пятница", "суббота", "воскресенье"];

const POPOVER_WIDTH = 340;
const MOBILE_BREAKPOINT = 640;
const DAY_MS = 86_400_000;

interface Ymd {
  y: number;
  m: number;
  d: number;
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

function parseIso(iso: string | null | undefined): Ymd | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso || "").trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  if (m < 0 || m > 11 || d < 1 || d > daysInMonth(y, m)) return null;
  return { y, m, d };
}

function toIso(year: number, month: number, day: number): string {
  return `${year}-${pad2(month + 1)}-${pad2(day)}`;
}

function todayIso(): string {
  const now = new Date();
  return toIso(now.getFullYear(), now.getMonth(), now.getDate());
}

/** «2027-01-15» → «15.01.2027»; пустая строка, если формат не подходит. */
function formatRu(iso: string): string {
  const parts = parseIso(iso);
  return parts ? `${pad2(parts.d)}.${pad2(parts.m + 1)}.${parts.y}` : "";
}

function isoToUtc(iso: string): number {
  const parts = parseIso(iso);
  if (!parts) return Date.UTC(1970, 0, 1);
  return Date.UTC(parts.y, parts.m, parts.d);
}

function utcToIso(ms: number): string {
  const date = new Date(ms);
  return toIso(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function shiftDays(iso: string, delta: number): string {
  return utcToIso(isoToUtc(iso) + delta * DAY_MS);
}

function shiftMonths(iso: string, delta: number): string {
  const parts = parseIso(iso);
  if (!parts) return iso;
  const total = parts.y * 12 + parts.m + delta;
  const year = Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  return toIso(year, month, Math.min(parts.d, daysInMonth(year, month)));
}

/** 0 = понедельник … 6 = воскресенье */
function weekdayIndex(iso: string): number {
  return (new Date(isoToUtc(iso)).getUTCDay() + 6) % 7;
}

function dayAriaLabel(iso: string): string {
  const parts = parseIso(iso);
  if (!parts) return iso;
  return `${parts.d} ${MONTHS_GEN[parts.m]} ${parts.y}, ${WEEKDAYS_FULL[weekdayIndex(iso)]}`;
}

const navButtonClass =
  "grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted transition hover:bg-primary/[0.08] hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-30 dark:hover:bg-accent/10 dark:focus-visible:ring-accent";

const footButtonClass =
  "inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-accent dark:hover:bg-accent/10 dark:focus-visible:ring-accent";

/* ------------------------------- component ------------------------------- */

export interface DatePickerProps {
  id: string;
  /** Значение в формате YYYY-MM-DD или пустая строка */
  value: string;
  onChange: (value: string) => void;
  /** Минимальная допустимая дата в формате YYYY-MM-DD */
  min?: string;
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
  /** Вызывается в момент открытия календаря (до расчёта отображаемого месяца) */
  onBeforeOpen?: () => void;
  /** Если передан — показывается крестик очистки */
  onClear?: () => void;
  className?: string;
}

export function DatePicker({
  id,
  value,
  onChange,
  min,
  placeholder = "Выберите дату",
  invalid = false,
  describedBy,
  onBeforeOpen,
  onClear,
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"days" | "months">("days");
  const [viewYear, setViewYear] = useState(2020);
  const [viewMonth, setViewMonth] = useState(0);
  const [chooserYear, setChooserYear] = useState(2020);
  const [focusedIso, setFocusedIso] = useState("");
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popRef = useRef<HTMLDivElement | null>(null);
  const shouldFocusDayRef = useRef(false);
  const shouldFocusMonthRef = useRef(false);

  const safeMin = parseIso(min) ? (min as string) : "";
  const minParts = parseIso(safeMin);
  const selected = parseIso(value) ? value.trim() : "";
  const selectedParts = parseIso(selected);
  const today = todayIso();

  const dialogId = `${id}-calendar`;
  const titleId = `${id}-calendar-title`;
  const title = `${MONTHS_NOM[viewMonth]} ${viewYear}`;

  function closeCalendar(returnFocus: boolean) {
    setOpen(false);
    if (returnFocus) {
      window.requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }

  function openCalendar() {
    if (open) {
      setOpen(false);
      return;
    }
    onBeforeOpen?.();
    const fallback = safeMin || todayIso();
    const base = selected && (!safeMin || selected >= safeMin) ? selected : fallback;
    const parts = parseIso(base) ?? parseIso(todayIso())!;
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    setPos(null);
    setViewYear(parts.y);
    setViewMonth(parts.m);
    setChooserYear(parts.y);
    setFocusedIso(base);
    setMode("days");
    shouldFocusDayRef.current = true;
    setOpen(true);
  }

  function selectIso(iso: string) {
    if (safeMin && iso < safeMin) return;
    onChange(iso);
    closeCalendar(true);
  }

  function moveFocusTo(iso: string) {
    const normalized = safeMin && iso < safeMin ? safeMin : iso;
    const parts = parseIso(normalized);
    if (!parts) return;
    setFocusedIso(normalized);
    setViewYear(parts.y);
    setViewMonth(parts.m);
    shouldFocusDayRef.current = true;
  }

  function stepMonth(delta: number) {
    const base = focusedIso && parseIso(focusedIso) ? focusedIso : todayIso();
    const next = shiftMonths(base, delta);
    const clamped = safeMin && next < safeMin ? safeMin : next;
    const parts = parseIso(clamped);
    if (!parts) return;
    setFocusedIso(clamped);
    setViewYear(parts.y);
    setViewMonth(parts.m);
  }

  function openMonthChooser() {
    setChooserYear(viewYear);
    setMode("months");
    shouldFocusMonthRef.current = true;
  }

  function pickMonth(month: number) {
    const base = parseIso(focusedIso) ?? parseIso(todayIso())!;
    const day = Math.min(base.d, daysInMonth(chooserYear, month));
    let iso = toIso(chooserYear, month, day);
    if (safeMin && iso < safeMin) iso = safeMin;
    const parts = parseIso(iso);
    if (!parts) return;
    setViewYear(parts.y);
    setViewMonth(parts.m);
    setFocusedIso(iso);
    setMode("days");
    shouldFocusDayRef.current = true;
  }

  function pickToday() {
    const target = safeMin && today < safeMin ? safeMin : today;
    selectIso(target);
  }

  /* ------- фокус на выбранном дне после открытия / навигации ------- */
  useEffect(() => {
    if (!open || mode !== "days" || !shouldFocusDayRef.current) return;
    shouldFocusDayRef.current = false;
    const target = popRef.current?.querySelector<HTMLElement>(`[data-iso="${focusedIso}"]`);
    target?.focus({ preventScroll: true });
  }, [open, mode, focusedIso, viewYear, viewMonth]);

  /* ------- фокус на месяце при открытии выбора месяца и года ------- */
  useEffect(() => {
    if (!open || mode !== "months" || !shouldFocusMonthRef.current) return;
    shouldFocusMonthRef.current = false;
    const root = popRef.current;
    if (!root) return;
    const preferred = selectedParts && selectedParts.y === chooserYear ? selectedParts.m : viewMonth;
    const target =
      root.querySelector<HTMLButtonElement>(`[data-month="${preferred}"]:not(:disabled)`) ??
      root.querySelector<HTMLButtonElement>("[data-month]:not(:disabled)");
    target?.focus({ preventScroll: true });
  }, [open, mode, chooserYear, selectedParts, viewMonth]);

  /* ------- закрытие по клику вне календаря ------- */
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node | null;
      if (!target) return;
      if (popRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open]);

  /* ------- позиционирование поповера относительно поля ------- */
  useEffect(() => {
    if (!open) return;
    let raf = 0;
    const update = () => {
      const mobile = window.innerWidth < MOBILE_BREAKPOINT;
      setIsMobile(mobile);
      const trigger = triggerRef.current;
      if (mobile || !trigger) {
        setPos(null);
        return;
      }
      const rect = trigger.getBoundingClientRect();
      const popHeight = popRef.current?.offsetHeight ?? 400;
      const maxLeft = Math.max(12, window.innerWidth - POPOVER_WIDTH - 12);
      const left = Math.min(Math.max(12, rect.left), maxLeft);
      let top = rect.bottom + 8;
      if (top + popHeight > window.innerHeight - 12) {
        const above = rect.top - 8 - popHeight;
        top = above >= 12 ? above : Math.max(12, window.innerHeight - popHeight - 12);
      }
      setPos({ top: Math.round(top), left: Math.round(left) });
    };
    raf = window.requestAnimationFrame(update);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, mode]);

  function handleTriggerKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) openCalendar();
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      closeCalendar(false);
    }
  }

  function handleDialogKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeCalendar(true);
    }
  }

  function handleDialogBlur(event: ReactFocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget as Node | null;
    if (!next) return;
    if (popRef.current?.contains(next) || triggerRef.current?.contains(next)) return;
    setOpen(false);
  }

  function handleGridKeyDown(event: ReactKeyboardEvent<HTMLTableElement>) {
    const current = focusedIso && parseIso(focusedIso) ? focusedIso : today;
    let next: string | null = null;
    switch (event.key) {
      case "ArrowLeft":
        next = shiftDays(current, -1);
        break;
      case "ArrowRight":
        next = shiftDays(current, 1);
        break;
      case "ArrowUp":
        next = shiftDays(current, -7);
        break;
      case "ArrowDown":
        next = shiftDays(current, 7);
        break;
      case "Home":
        next = shiftDays(current, -weekdayIndex(current));
        break;
      case "End":
        next = shiftDays(current, 6 - weekdayIndex(current));
        break;
      case "PageUp":
        next = shiftMonths(current, event.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        next = shiftMonths(current, event.shiftKey ? 12 : 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    moveFocusTo(next);
  }

  function handleMonthsKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    let delta = 0;
    if (event.key === "ArrowLeft") delta = -1;
    else if (event.key === "ArrowRight") delta = 1;
    else if (event.key === "ArrowUp") delta = -3;
    else if (event.key === "ArrowDown") delta = 3;
    else return;
    event.preventDefault();
    const buttons = Array.from(
      popRef.current?.querySelectorAll<HTMLButtonElement>("[data-month]:not(:disabled)") ?? [],
    );
    if (!buttons.length) return;
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const targetIndex = Math.max(0, Math.min(buttons.length - 1, (index < 0 ? 0 : index) + delta));
    buttons[targetIndex]?.focus({ preventScroll: true });
  }

  const prevMonthDisabled = Boolean(
    minParts && (viewYear < minParts.y || (viewYear === minParts.y && viewMonth <= minParts.m)),
  );
  const prevYearDisabled = Boolean(minParts && chooserYear <= minParts.y);

  /* ------- сетка дней: всегда 6 недель, чтобы высота не прыгала ------- */
  const cells: (string | null)[] = [];
  const firstWeekday = weekdayIndex(toIso(viewYear, viewMonth, 1));
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  const totalDays = daysInMonth(viewYear, viewMonth);
  for (let day = 1; day <= totalDays; day += 1) cells.push(toIso(viewYear, viewMonth, day));
  while (cells.length < 42) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const popover =
    open && typeof document !== "undefined"
      ? createPortal(
          <>
            {isMobile ? (
              <div
                className="fixed inset-0 z-[90] bg-black/45"
                aria-hidden="true"
                onPointerDown={() => closeCalendar(false)}
              />
            ) : null}
            <div
              ref={popRef}
              id={dialogId}
              role="dialog"
              aria-label="Выбор даты"
              onKeyDown={handleDialogKeyDown}
              onBlur={handleDialogBlur}
              style={!isMobile && pos ? { top: pos.top, left: pos.left, width: POPOVER_WIDTH } : undefined}
              className={cn(
                "si-pop-in fixed z-[95] flex flex-col overflow-hidden rounded-3xl border border-line bg-bg text-fg shadow-2xl shadow-black/25 dark:bg-surface-2",
                isMobile ? "inset-x-3 bottom-3 max-h-[min(88dvh,560px)] overflow-y-auto" : "",
                !isMobile && !pos ? "pointer-events-none opacity-0" : "",
              )}
            >
              {mode === "days" ? (
                <div className="flex items-center justify-between gap-1 px-2.5 pt-2.5">
                  <button
                    type="button"
                    aria-label="Предыдущий месяц"
                    disabled={prevMonthDisabled}
                    onClick={() => stepMonth(-1)}
                    className={navButtonClass}
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`${title}. Выбрать месяц и год`}
                    onClick={openMonthChooser}
                    className="flex h-10 items-center gap-1 rounded-full px-3 font-display text-[15px] font-bold text-fg transition hover:bg-primary/[0.08] hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:bg-accent/10 dark:hover:text-accent dark:focus-visible:ring-accent"
                  >
                    <span id={titleId}>{title}</span>
                    <ChevronDown className="h-4 w-4 opacity-70" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Следующий месяц"
                    onClick={() => stepMonth(1)}
                    className={navButtonClass}
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-1 px-2.5 pt-2.5">
                  <button
                    type="button"
                    aria-label="Предыдущий год"
                    disabled={prevYearDisabled}
                    onClick={() => setChooserYear((year) => year - 1)}
                    className={navButtonClass}
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <span
                    role="status"
                    aria-live="polite"
                    className="font-display text-[15px] font-bold text-fg"
                  >
                    {chooserYear}
                  </span>
                  <button
                    type="button"
                    aria-label="Следующий год"
                    onClick={() => setChooserYear((year) => year + 1)}
                    className={navButtonClass}
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              )}

              {mode === "days" ? (
                <div className="px-2.5 pb-2 pt-2">
                  <table
                    role="grid"
                    aria-labelledby={titleId}
                    onKeyDown={handleGridKeyDown}
                    className="w-full table-fixed border-separate border-spacing-1"
                  >
                    <thead>
                      <tr>
                        {WEEKDAYS_SHORT.map((weekday, index) => (
                          <th
                            key={weekday}
                            scope="col"
                            abbr={WEEKDAYS_FULL[index]}
                            className={cn(
                              "h-7 p-0 text-center text-[11px] font-semibold uppercase tracking-wide",
                              index >= 5 ? "text-primary dark:text-accent" : "text-muted",
                            )}
                          >
                            {weekday}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {weeks.map((week, weekIndex) => (
                        <tr key={weekIndex}>
                          {week.map((iso, dayIndex) => {
                            if (!iso) {
                              return (
                                <td
                                  key={`empty-${weekIndex}-${dayIndex}`}
                                  role="gridcell"
                                  aria-hidden="true"
                                  className="p-0"
                                />
                              );
                            }
                            const disabled = Boolean(safeMin && iso < safeMin);
                            const isSelected = iso === selected;
                            const isToday = iso === today;
                            const isFocused = iso === (focusedIso || today);
                            const day = parseIso(iso)!.d;
                            return (
                              <td
                                key={iso}
                                role="gridcell"
                                data-iso={iso}
                                tabIndex={isFocused ? 0 : -1}
                                aria-selected={isSelected}
                                aria-current={isToday ? "date" : undefined}
                                aria-disabled={disabled || undefined}
                                aria-label={dayAriaLabel(iso)}
                                onClick={() => {
                                  if (!disabled) selectIso(iso);
                                }}
                                onKeyDown={(event) => {
                                  if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    if (!disabled) selectIso(iso);
                                  }
                                }}
                                className={cn("group p-0 align-middle", disabled ? "cursor-not-allowed" : "cursor-pointer")}
                              >
                                <span
                                  className={cn(
                                    "flex h-11 w-full items-center justify-center rounded-xl text-sm tabular-nums transition sm:h-10",
                                    "group-focus-visible:ring-2 group-focus-visible:ring-primary group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-bg dark:group-focus-visible:ring-offset-surface-2",
                                    isSelected
                                      ? "bg-primary font-bold text-white shadow-sm"
                                      : "text-fg",
                                    !isSelected &&
                                      !disabled &&
                                      "group-hover:bg-primary/[0.08] group-hover:text-primary dark:group-hover:bg-accent/10 dark:group-hover:text-accent",
                                    !isSelected && isToday && "font-bold ring-1 ring-inset ring-primary/60 dark:ring-accent/70",
                                    disabled && "opacity-35",
                                  )}
                                >
                                  {day}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div
                  role="group"
                  aria-label={`Месяцы ${chooserYear} года`}
                  onKeyDown={handleMonthsKeyDown}
                  className="grid grid-cols-3 gap-2 px-4 pb-3 pt-3"
                >
                  {MONTHS_SHORT.map((name, month) => {
                    const disabled = Boolean(
                      minParts &&
                        (chooserYear < minParts.y || (chooserYear === minParts.y && month < minParts.m)),
                    );
                    const isSelected = Boolean(
                      selectedParts && selectedParts.y === chooserYear && selectedParts.m === month,
                    );
                    return (
                      <button
                        key={name}
                        type="button"
                        data-month={month}
                        disabled={disabled}
                        aria-label={`${MONTHS_NOM[month]} ${chooserYear}`}
                        aria-pressed={isSelected}
                        onClick={() => pickMonth(month)}
                        className={cn(
                          "h-11 rounded-xl text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg dark:focus-visible:ring-accent dark:focus-visible:ring-offset-surface-2",
                          isSelected
                            ? "bg-primary font-bold text-white shadow-sm"
                            : "text-fg hover:bg-primary/[0.08] hover:text-primary dark:hover:bg-accent/10 dark:hover:text-accent",
                          disabled && "pointer-events-none opacity-35",
                        )}
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center justify-between gap-2 border-t border-line px-2.5 py-2">
                {mode === "days" ? (
                  <button type="button" onClick={pickToday} className={footButtonClass}>
                    Сегодня
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("days");
                      shouldFocusDayRef.current = true;
                    }}
                    className={footButtonClass}
                  >
                    Назад к календарю
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => closeCalendar(true)}
                  className="inline-flex h-10 items-center rounded-full px-4 text-sm font-medium text-muted transition hover:bg-primary/[0.08] hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:bg-accent/10 dark:focus-visible:ring-accent"
                >
                  Закрыть
                </button>
              </div>
            </div>
          </>,
          document.body,
        )
      : null;

  return (
    <>
      <div className={cn("flex items-center gap-2", className)}>
        <button
          ref={triggerRef}
          id={id}
          type="button"
          onClick={openCalendar}
          onKeyDown={handleTriggerKeyDown}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? dialogId : undefined}
          aria-describedby={describedBy}
          className={cn(
            "field flex h-11 min-w-0 cursor-pointer items-center justify-between gap-2 px-3.5 py-0 text-left",
            invalid &&
              "border-red-500/70 focus:border-red-500 focus:ring-red-500/20 dark:border-red-400/70 dark:focus:border-red-400 dark:focus:ring-red-400/20",
            open && !invalid && "border-primary ring-2 ring-primary/20 dark:border-accent dark:ring-accent/20",
          )}
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <CalendarDays className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
            <span className={cn("truncate tabular-nums", !selected && "text-muted/80")}>
              {selected ? formatRu(selected) : placeholder}
            </span>
          </span>
          <ChevronDown
            className={cn("h-4 w-4 shrink-0 text-muted transition-transform duration-200", open && "rotate-180")}
            aria-hidden="true"
          />
        </button>
        {selected && onClear ? (
          <button
            type="button"
            onClick={onClear}
            aria-label="Очистить желаемую дату"
            title="Очистить дату"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-muted transition hover:border-red-400/60 hover:text-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {popover}
    </>
  );
}
