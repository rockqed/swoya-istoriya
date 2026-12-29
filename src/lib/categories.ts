import { DEFAULT_CATEGORIES } from "@/config/catalog";
import type { CategoryInfo } from "@/types";

export const CATEGORY_ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
export const CATEGORY_LABEL_MAX = 40;
export const CATEGORY_DESCRIPTION_MAX = 160;

const TRANSLIT: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "e",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "h",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "sch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};

function cleanSpaces(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function cloneDefaultCategories(): CategoryInfo[] {
  return DEFAULT_CATEGORIES.map((item) => ({ ...item }));
}

/** Латинский slug для внутреннего id категории (например, «Худи» → «hudi»). */
export function slugifyCategory(label: string): string {
  let out = "";
  for (const char of label.trim().toLowerCase()) {
    out += TRANSLIT[char] ?? char;
  }
  out = out
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
  return out.slice(0, 48).replace(/-+$/g, "") || "category";
}

export function makeCategoryId(label: string, existingIds: Iterable<string>): string {
  const used = new Set(Array.from(existingIds, (id) => id.toLowerCase()));
  const base = slugifyCategory(label);
  if (!used.has(base)) return base;
  let suffix = 2;
  let candidate = base;
  do {
    const tail = `-${suffix}`;
    candidate = `${base.slice(0, 48 - tail.length).replace(/-+$/g, "")}${tail}`;
    suffix += 1;
  } while (used.has(candidate));
  return candidate;
}

function readCategories(value: unknown, strict: boolean): CategoryInfo[] {
  if (value === null || value === undefined) {
    if (strict) throw new Error("Список категорий пуст.");
    return cloneDefaultCategories();
  }
  if (!Array.isArray(value)) {
    if (strict) throw new Error("Некорректный формат списка категорий.");
    return cloneDefaultCategories();
  }
  if (value.length === 0) {
    if (strict) throw new Error("Нужна хотя бы одна категория.");
    return cloneDefaultCategories();
  }

  const result: CategoryInfo[] = [];
  const seenIds = new Set<string>();
  const seenLabels = new Set<string>();
  for (const raw of value) {
    if (!raw || typeof raw !== "object") {
      if (strict) throw new Error("Некорректная запись категории.");
      continue;
    }
    const record = raw as Record<string, unknown>;
    const id = typeof record.id === "string" ? record.id.trim().toLowerCase() : "";
    const label = typeof record.label === "string" ? cleanSpaces(record.label) : "";
    const description =
      typeof record.description === "string" ? cleanSpaces(record.description) : "";
    if (!CATEGORY_ID_RE.test(id)) {
      if (strict) throw new Error("Некорректный идентификатор категории.");
      continue;
    }
    if (!label) {
      if (strict) throw new Error("Укажите название категории.");
      continue;
    }
    if (label.length > CATEGORY_LABEL_MAX) {
      if (strict) throw new Error(`Название категории — не длиннее ${CATEGORY_LABEL_MAX} символов.`);
      continue;
    }
    if (description.length > CATEGORY_DESCRIPTION_MAX) {
      if (strict) {
        throw new Error(`Описание категории — не длиннее ${CATEGORY_DESCRIPTION_MAX} символов.`);
      }
      continue;
    }
    if (seenIds.has(id)) {
      if (strict) throw new Error("Идентификаторы категорий не должны повторяться.");
      continue;
    }
    const labelKey = label.toLocaleLowerCase("ru");
    if (seenLabels.has(labelKey)) {
      if (strict) throw new Error(`Категория «${label}» уже есть в списке.`);
      continue;
    }
    seenIds.add(id);
    seenLabels.add(labelKey);
    result.push({ id, label, description });
  }

  if (result.length === 0) {
    if (strict) throw new Error("Нужна хотя бы одна корректная категория.");
    return cloneDefaultCategories();
  }
  return result;
}

/** Безопасно читает категории из Supabase: при отсутствии/поломке — стартовый набор. */
export function normalizeCategories(value: unknown): CategoryInfo[] {
  return readCategories(value, false);
}

/** Проверяет категории перед сохранением в Supabase. */
export function validateCategories(value: CategoryInfo[]): CategoryInfo[] {
  return readCategories(value, true);
}

/** Подпись категории для карточки/фильтра; для неизвестного id — сам id. */
export function categoryLabel(categories: readonly CategoryInfo[], id: string): string {
  return categories.find((item) => item.id === id)?.label ?? id;
}
