/** Категории портфолио — соответствуют папкам photos/portfolio/01-hoodies … 11-photo-embroidery */
export type Category =
  | "hoodies"
  | "tshirts"
  | "robes"
  | "towels"
  | "paired"
  | "pillows"
  | "aprons"
  | "logos"
  | "toys-metrics"
  | "shoppers"
  | "photo-embroidery";

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  price: number | null;
  category: Category;
  image_url: string;
  created_at: string;
}

export type ItemType =
  | "tshirt"
  | "hoodie"
  | "towel"
  | "robe"
  | "pillow"
  | "metric"
  | "patch"
  | "custom";

export interface PricingItem {
  id?: string;
  item_type: ItemType;
  base_price: number;
  price_per_cm2: number;
  complexity_simple: number;
  complexity_medium: number;
  complexity_complex: number;
  sewing_price: number;
}

export interface CalculatorSettings {
  /** Шаг округления итоговой суммы вверх, ₽ (0 — без округления) */
  rounding: number;
  /** Минимальная стоимость заказа, ₽ (0 — без минимума) */
  minPrice: number;
}

export type PositionId =
  | "chest_left"
  | "chest_center"
  | "chest_right"
  | "back"
  | "sleeve"
  | "hood"
  | "bottom"
  | "center";

export type Complexity = "simple" | "medium" | "complex";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  text: string;
  rating: number;
  source: string;
  created_at: string;
}

export interface DemoStore {
  portfolio?: PortfolioItem[];
  pricing?: PricingItem[];
  settings?: CalculatorSettings;
  faq?: FaqItem[];
  reviews?: ReviewItem[];
}

export interface AdminSessionUser {
  login: string;
  email?: string;
}
