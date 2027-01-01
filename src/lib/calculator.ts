import { COMPLEXITIES, COMPLEXITY_ORDER, ITEM_TYPES, POSITIONS } from "@/config/catalog";
import type {
  CalculatorSettings,
  Complexity,
  ItemType,
  PositionId,
  PricingItem,
} from "@/types";
import { formatCm, formatPrice, safeNumber } from "@/lib/utils";

export interface CalcInput {
  itemType: ItemType;
  width: number;
  height: number;
  complexity: Complexity;
  sewing: boolean;
  /** Приоритетный заказ: выполняется вне очереди, к сумме работ добавляется наценка */
  priority?: boolean;
  pricing: PricingItem[];
  settings: CalculatorSettings;
}

export interface CalcBreakdown {
  row: PricingItem;
  width: number;
  height: number;
  area: number;
  basePrice: number;
  pricePerCm2: number;
  complexityMultiplier: number;
  embroideryCost: number;
  sewingCost: number;
  priority: boolean;
  priorityPercent: number;
  priorityCost: number;
  /** Сумма до минимальной стоимости и округления — уже с наценкой за приоритет */
  subtotal: number;
  total: number;
  rounding: number;
  minApplied: boolean;
}

export function defaultPricingRow(itemType: ItemType): PricingItem {
  const defaults = ITEM_TYPES[itemType].defaults;
  return {
    item_type: itemType,
    base_price: defaults.base_price,
    price_per_cm2: defaults.price_per_cm2,
    complexity_simple: 1,
    complexity_medium: 1.3,
    complexity_complex: 1.8,
    sewing_price: defaults.sewing_price,
  };
}

export function findPricingRow(pricing: PricingItem[], itemType: ItemType): PricingItem {
  return pricing.find((p) => p.item_type === itemType) ?? defaultPricingRow(itemType);
}

export function getComplexityMultiplier(row: PricingItem, complexity: Complexity): number {
  const key = COMPLEXITIES[complexity].multiplierKey;
  const value = Number(row[key]);
  return Number.isFinite(value) && value > 0 ? value : 1;
}

/**
 * Итоговая формула:
 *   base_price + (ширина × высота × коэффициент сложности × цена за см²)
 *   + стоимость пошива (если выбран) + наценка за приоритетный заказ (если выбран)
 *   → не ниже minPrice → округление вверх до шага rounding.
 */
export function calculatePrice(input: CalcInput): CalcBreakdown {
  const row = findPricingRow(input.pricing, input.itemType);
  const width = Math.max(0, safeNumber(input.width, 0));
  const height = Math.max(0, safeNumber(input.height, 0));
  const area = Math.round(width * height * 100) / 100;

  const basePrice = Math.max(0, safeNumber(row.base_price, 0));
  const pricePerCm2 = Math.max(0, safeNumber(row.price_per_cm2, 0));
  const complexityMultiplier = getComplexityMultiplier(row, input.complexity);
  const embroideryCost = area * pricePerCm2 * complexityMultiplier;
  const sewingCost = input.sewing ? Math.max(0, safeNumber(row.sewing_price, 0)) : 0;
  const workSubtotal = basePrice + embroideryCost + sewingCost;

  const priority = Boolean(input.priority);
  const priorityPercent = priority
    ? Math.max(0, Math.round(safeNumber(input.settings?.priorityPercent, 0)))
    : 0;
  const priorityCost = priority ? Math.round(workSubtotal * priorityPercent) / 100 : 0;
  const subtotal = workSubtotal + priorityCost;

  const minPrice = Math.max(0, safeNumber(input.settings?.minPrice, 0));
  const withMin = Math.max(subtotal, minPrice);
  const minApplied = withMin > subtotal + 0.001;

  const rounding = Math.max(0, Math.floor(safeNumber(input.settings?.rounding, 0)));
  const total = rounding > 0 ? Math.ceil(withMin / rounding) * rounding : Math.round(withMin);

  return {
    row,
    width,
    height,
    area,
    basePrice,
    pricePerCm2,
    complexityMultiplier,
    embroideryCost,
    sewingCost,
    priority,
    priorityPercent,
    priorityCost,
    subtotal,
    total: Math.round(total),
    rounding,
    minApplied,
  };
}

export interface CalcRangeInput {
  itemType: ItemType;
  width: number;
  height: number;
  sewing: boolean;
  priority?: boolean;
  pricing: PricingItem[];
  settings: CalculatorSettings;
}

export interface CalcRange {
  min: CalcBreakdown;
  max: CalcBreakdown;
}

/**
 * Предварительный диапазон стоимости: считаем с самым низким и самым высоким
 * коэффициентом сложности. Коэффициент выбирает мастер после просмотра макета —
 * заказчик сложность не оценивает.
 */
export function calculatePriceRange(input: CalcRangeInput): CalcRange {
  const row = findPricingRow(input.pricing, input.itemType);
  const ranked = [...COMPLEXITY_ORDER].sort(
    (a, b) => getComplexityMultiplier(row, a) - getComplexityMultiplier(row, b),
  );
  const first = calculatePrice({ ...input, complexity: ranked[0] });
  const last = calculatePrice({ ...input, complexity: ranked[ranked.length - 1] });
  return first.total <= last.total ? { min: first, max: last } : { min: last, max: first };
}

/** «800 ₽» или «800 ₽ – 1 440 ₽» */
export function formatPriceRange(a: number, b: number): string {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return Math.abs(hi - lo) < 0.005 ? formatPrice(lo) : `${formatPrice(lo)} – ${formatPrice(hi)}`;
}

export interface OrderTextInput {
  itemType: ItemType;
  position: PositionId;
  width: number;
  height: number;
  sewing: boolean;
  priority: boolean;
  priorityPercent: number;
  /** Желаемая дата в формате ДД.ММ.ГГГГ; пустая строка / undefined — не указана */
  desiredDate?: string | null;
  totalMin: number;
  totalMax: number;
  hasReference: boolean;
}

export function buildOrderText(input: OrderTextInput): string {
  const lo = Math.min(input.totalMin, input.totalMax);
  const hi = Math.max(input.totalMin, input.totalMax);
  const priceText =
    Math.abs(hi - lo) < 0.005 ? formatPrice(lo) : `от ${formatPrice(lo)} до ${formatPrice(hi)}`;
  const priorityPercent = Math.max(0, Math.round(safeNumber(input.priorityPercent, 0)));
  const priorityText = input.priority
    ? `приоритетный заказ — вне очереди${priorityPercent > 0 ? ` (наценка +${priorityPercent}%)` : ""}`
    : "обычный — в порядке очереди";
  const lines = [
    "Здравствуйте! Хочу заказать вышивку.",
    `Изделие: ${ITEM_TYPES[input.itemType].label}`,
    `Позиция: ${POSITIONS[input.position].label}`,
    `Размер: ${formatCm(input.width)} × ${formatCm(input.height)} см`,
    `Пошив: ${input.sewing ? "нужен" : "не нужен, принесу своё изделие"}`,
    `Срочность: ${priorityText}`,
  ];
  const desiredDate = (input.desiredDate || "").trim();
  if (desiredDate) {
    lines.push(`Желаемая дата: ${desiredDate}`);
  }
  lines.push(`Ориентировочная стоимость: ${priceText}`);
  if (input.hasReference) {
    lines.push("Фото-референс: прикреплю к сообщению");
  }
  return lines.join("\n");
}
