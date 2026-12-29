import { DEFAULT_CALCULATOR_SETTINGS, ITEM_TYPE_ORDER } from "@/config/catalog";
import { defaultPricingRow } from "@/lib/calculator";
import type { CalculatorSettings, PricingItem } from "@/types";

/** Значения по умолчанию: используются, пока данные не загружены из Supabase. */
export function seedPricing(): PricingItem[] {
  return ITEM_TYPE_ORDER.map((itemType) => defaultPricingRow(itemType));
}

export const seedSettings: CalculatorSettings = { ...DEFAULT_CALCULATOR_SETTINGS };
