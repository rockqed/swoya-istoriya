import type { ItemType, PositionId } from "@/types";

/** Семейство изделия: определяет 2D-схему и пределы области вышивки. */
export type Family = "tshirt" | "hoodie" | "robe" | "towel" | "pillow" | "metric" | "patch";

export const FAMILY_BY_ITEM: Record<ItemType, Family> = {
  tshirt: "tshirt",
  hoodie: "hoodie",
  robe: "robe",
  towel: "towel",
  pillow: "pillow",
  metric: "metric",
  patch: "patch",
  custom: "tshirt",
};

export interface SizeLimit {
  /** Максимальная ширина вышивки на макете, см */
  maxW: number;
  /** Максимальная высота вышивки на макете, см */
  maxH: number;
}

/**
 * Физические пределы области вышивки для макета (см). Это только визуальное
 * ограничение предпросмотра: расчёт цены по-прежнему идёт от введённых размеров.
 */
const LIMITS: Record<Family, Partial<Record<PositionId, SizeLimit>>> = {
  tshirt: {
    chest_center: { maxW: 28, maxH: 28 },
    chest_left: { maxW: 12, maxH: 11 },
    chest_right: { maxW: 12, maxH: 11 },
    back: { maxW: 30, maxH: 34 },
    sleeve: { maxW: 12, maxH: 11 },
    bottom: { maxW: 26, maxH: 16 },
    center: { maxW: 28, maxH: 28 },
  },
  hoodie: {
    chest_center: { maxW: 28, maxH: 26 },
    chest_left: { maxW: 12, maxH: 11 },
    chest_right: { maxW: 12, maxH: 11 },
    back: { maxW: 30, maxH: 32 },
    sleeve: { maxW: 14, maxH: 9 },
    hood: { maxW: 24, maxH: 12 },
    bottom: { maxW: 26, maxH: 14 },
    center: { maxW: 28, maxH: 26 },
  },
  robe: {
    chest_center: { maxW: 22, maxH: 24 },
    chest_left: { maxW: 12, maxH: 11 },
    chest_right: { maxW: 12, maxH: 11 },
    back: { maxW: 28, maxH: 24 },
    sleeve: { maxW: 13, maxH: 10 },
    bottom: { maxW: 26, maxH: 16 },
    center: { maxW: 24, maxH: 24 },
  },
  towel: {
    center: { maxW: 28, maxH: 18 },
    bottom: { maxW: 26, maxH: 10 },
  },
  pillow: {
    center: { maxW: 28, maxH: 28 },
  },
  metric: {
    center: { maxW: 30, maxH: 30 },
  },
  patch: {
    center: { maxW: 17, maxH: 17 },
  },
};

const DEFAULT_LIMIT: SizeLimit = { maxW: 24, maxH: 24 };

export function embroideryLimit(family: Family, position: PositionId | null): SizeLimit {
  if (!position) return DEFAULT_LIMIT;
  return LIMITS[family][position] ?? DEFAULT_LIMIT;
}

export interface FittedSize {
  /** Размер, который реально поместится на выбранном месте, см */
  w: number;
  h: number;
  /** true, если введённый размер пришлось уменьшить */
  clamped: boolean;
}

/**
 * Вписывает вышивку в предел места с сохранением пропорций: например, 30 × 20 см
 * на груди слева (максимум 12 × 11) превратятся в 12 × 8, а не 12 × 11.
 */
export function fitEmbroiderySize(
  family: Family,
  position: PositionId | null,
  widthCm: number,
  heightCm: number,
): FittedSize {
  const lim = embroideryLimit(family, position);
  const safeW = widthCm > 0 ? widthCm : 10;
  const safeH = heightCm > 0 ? heightCm : 7.5;
  const k = Math.min(1, lim.maxW / safeW, lim.maxH / safeH);
  if (!Number.isFinite(k) || k >= 1) return { w: safeW, h: safeH, clamped: false };
  return { w: safeW * k, h: safeH * k, clamped: true };
}
