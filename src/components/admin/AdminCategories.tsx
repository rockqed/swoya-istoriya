"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Reorder, useDragControls } from "framer-motion";
import {
  ArrowDown,
  ArrowRightLeft,
  ArrowUp,
  GripVertical,
  Loader2,
  Pencil,
  Plus,
  Save,
  Tags,
  Trash2,
  TriangleAlert,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useData } from "@/components/providers/DataProvider";
import { useToast } from "@/components/providers/ToastProvider";
import {
  CATEGORY_DESCRIPTION_MAX,
  CATEGORY_LABEL_MAX,
  makeCategoryId,
  validateCategories,
} from "@/lib/categories";
import { cn, plural } from "@/lib/utils";
import type { CategoryInfo } from "@/types";

function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "object" && error && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return fallback;
}

const ICON_BUTTON =
  "grid h-11 w-11 place-items-center rounded-full border border-line bg-surface/50 text-muted transition hover:border-primary/40 hover:text-fg disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:border-accent/40 dark:focus-visible:ring-accent";

type CategoryRowProps = {
  item: CategoryInfo;
  index: number;
  total: number;
  worksCount: number;
  saving: boolean;
  transferring: boolean;
  canTransfer: boolean;
  onMove: (id: string, direction: -1 | 1) => void;
  onEdit: (category: CategoryInfo) => void;
  onTransfer: (category: CategoryInfo) => void;
  onDelete: (category: CategoryInfo) => void;
};

function CategoryRow({
  item,
  index,
  total,
  worksCount,
  saving,
  transferring,
  canTransfer,
  onMove,
  onEdit,
  onTransfer,
  onDelete,
}: CategoryRowProps) {
  const dragControls = useDragControls();
  const [dragging, setDragging] = useState(false);

  const worksText =
    worksCount > 0
      ? `${worksCount} ${plural(worksCount, "работа", "работы", "работ")}`
      : "нет работ";

  /* На компьютере строку можно тянуть целиком (кроме кнопок), на тач-экранах — за значок слева,
     чтобы обычная прокрутка списка пальцем продолжала работать. */
  function startRowDrag(event: ReactPointerEvent<HTMLLIElement>) {
    if (saving || event.button !== 0 || event.pointerType !== "mouse") return;
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest("button, a, input, textarea, select, [data-drag-handle]")
    ) {
      return;
    }
    dragControls.start(event);
  }

  function startHandleDrag(event: ReactPointerEvent<HTMLSpanElement>) {
    if (saving || event.button !== 0) return;
    event.stopPropagation();
    dragControls.start(event);
  }

  return (
    <Reorder.Item
      as="li"
      value={item.id}
      drag={saving ? false : "y"}
      dragListener={false}
      dragControls={dragControls}
      onPointerDown={startRowDrag}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      whileDrag={{ scale: 1.015 }}
      transition={{ type: "spring", stiffness: 620, damping: 42, mass: 0.6 }}
      className={cn(
        "surface-card relative flex flex-col gap-4 p-4 transition-[box-shadow,border-color,background-color] duration-200 sm:flex-row sm:items-center sm:p-5",
        dragging
          ? "z-10 cursor-grabbing select-none border-primary bg-surface shadow-[0_22px_48px_-18px_rgba(123,44,191,0.55)] ring-2 ring-primary/20 dark:border-accent dark:ring-accent/25"
          : "sm:cursor-grab",
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span
          data-drag-handle
          onPointerDown={startHandleDrag}
          className="mt-0.5 grid h-10 w-7 shrink-0 cursor-grab touch-none select-none place-items-center rounded-xl text-muted transition-colors hover:bg-surface-2 hover:text-fg active:cursor-grabbing"
          title="Потяните, чтобы изменить порядок"
          aria-hidden="true"
        >
          <GripVertical className="h-5 w-5" />
        </span>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-bold tabular-nums text-primary dark:bg-accent/10 dark:text-accent">
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <h2 className="font-display text-base font-bold leading-snug text-fg">
              {item.label}
            </h2>
            <code className="hidden rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] text-muted sm:inline">
              {item.id}
            </code>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                worksCount > 0
                  ? "bg-accent/25 text-accent-700 dark:bg-accent/15 dark:text-accent"
                  : "bg-surface-2 text-muted",
              )}
            >
              {worksText}
            </span>
          </div>
          <p className="mt-1 break-words text-sm leading-relaxed text-muted">
            {item.description || "Без описания"}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5 border-t border-line pt-3 sm:border-0 sm:pt-0">
        <button
          type="button"
          onClick={() => onMove(item.id, -1)}
          disabled={index === 0 || saving}
          aria-label={`Переместить «${item.label}» выше`}
          title="Выше"
          className={ICON_BUTTON}
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onMove(item.id, 1)}
          disabled={index === total - 1 || saving}
          aria-label={`Переместить «${item.label}» ниже`}
          title="Ниже"
          className={ICON_BUTTON}
        >
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onEdit(item)}
          disabled={saving}
          aria-label={`Редактировать «${item.label}»`}
          title="Редактировать"
          className={ICON_BUTTON}
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
        {worksCount > 0 ? (
          <button
            type="button"
            onClick={() => onTransfer(item)}
            disabled={saving || transferring || !canTransfer}
            aria-label={`Перенести работы из «${item.label}»`}
            title="Перенести работы в другую категорию"
            className={ICON_BUTTON}
          >
            <ArrowRightLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => onDelete(item)}
          disabled={saving}
          aria-label={`Удалить «${item.label}»`}
          title={
            worksCount > 0
              ? "Удалить категорию вместе с переносом работ"
              : "Удалить категорию"
          }
          className={cn(ICON_BUTTON, "hover:border-red-400/60 hover:text-red-500")}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </Reorder.Item>
  );
}

export function AdminCategories() {
  const { categories, portfolio, loading, saveCategories, movePortfolioCategory } = useData();
  const { toast } = useToast();

  const [draft, setDraft] = useState<CategoryInfo[]>(() => categories.map((item) => ({ ...item })));
  const [dirty, setDirtyState] = useState(false);
  const dirtyRef = useRef(false);
  function setDirty(value: boolean) {
    dirtyRef.current = value;
    setDirtyState(value);
  }
  const [saving, setSaving] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<CategoryInfo | null>(null);
  const [transferSource, setTransferSource] = useState<CategoryInfo | null>(null);
  const [transferMode, setTransferMode] = useState<"move" | "delete">("move");
  const [transferTo, setTransferTo] = useState("");
  const [transferring, setTransferring] = useState(false);
  const orderedIds = useMemo(() => draft.map((item) => item.id), [draft]);

  // Синхронизируем черновик с сохранёнными данными, пока пользователь ничего не менял
  useEffect(() => {
    if (dirtyRef.current) return;
    setDraft(categories.map((item) => ({ ...item })));
  }, [categories]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of portfolio) {
      map.set(item.category, (map.get(item.category) ?? 0) + 1);
    }
    return map;
  }, [portfolio]);

  const previewId = useMemo(() => {
    if (editingId) return editingId;
    if (!label.trim()) return null;
    return makeCategoryId(label, draft.map((item) => item.id));
  }, [editingId, label, draft]);

  const transferTargets = useMemo(
    () => (transferSource ? draft.filter((item) => item.id !== transferSource.id) : []),
    [draft, transferSource],
  );
  const transferSourceCount = transferSource ? (counts.get(transferSource.id) ?? 0) : 0;

  /* ------------------------------- add / edit ------------------------------ */

  function openCreate() {
    setEditingId(null);
    setLabel("");
    setDescription("");
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(category: CategoryInfo) {
    setEditingId(category.id);
    setLabel(category.label);
    setDescription(category.description);
    setFormError(null);
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;
    setFormOpen(false);
    setFormError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const cleanLabel = label.trim().replace(/\s+/g, " ");
    const cleanDescription = description.trim().replace(/\s+/g, " ");

    if (!cleanLabel) {
      setFormError("Укажите название категории — оно показывается в фильтрах и на карточках работ.");
      return;
    }
    if (cleanLabel.length > CATEGORY_LABEL_MAX) {
      setFormError(`Название категории — не длиннее ${CATEGORY_LABEL_MAX} символов.`);
      return;
    }
    if (cleanDescription.length > CATEGORY_DESCRIPTION_MAX) {
      setFormError(`Описание категории — не длиннее ${CATEGORY_DESCRIPTION_MAX} символов.`);
      return;
    }
    const duplicate = draft.some(
      (item) =>
        item.id !== editingId &&
        item.label.toLocaleLowerCase("ru") === cleanLabel.toLocaleLowerCase("ru"),
    );
    if (duplicate) {
      setFormError(`Категория «${cleanLabel}» уже есть в списке.`);
      return;
    }

    if (editingId) {
      setDraft((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? { ...item, label: cleanLabel, description: cleanDescription }
            : item,
        ),
      );
      setFormOpen(false);
      setDirty(true);
      toast("Изменения категории внесены — сохраните список", "info");
    } else {
      const id = makeCategoryId(cleanLabel, draft.map((item) => item.id));
      setDraft((prev) => [...prev, { id, label: cleanLabel, description: cleanDescription }]);
      setFormOpen(false);
      setDirty(true);
      toast(`Категория «${cleanLabel}» добавлена — сохраните список`, "info");
    }
  }

  /* -------------------------------- reorder -------------------------------- */

  function moveCategory(id: string, direction: -1 | 1) {
    if (saving) return;
    const from = draft.findIndex((item) => item.id === id);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= draft.length) return;
    setDraft((prev) => {
      const next = [...prev];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
    setDirty(true);
  }

  function handleReorder(nextIds: string[]) {
    if (saving) return;
    setDraft((prev) => {
      if (nextIds.length !== prev.length) return prev;
      const byId = new Map(prev.map((item) => [item.id, item]));
      const next = nextIds.map((id) => byId.get(id));
      if (next.some((item) => !item)) return prev;
      if (next.every((item, index) => item!.id === prev[index].id)) return prev;
      return next as CategoryInfo[];
    });
    setDirty(true);
  }

  /* -------------------------------- delete --------------------------------- */

  function requestDelete(category: CategoryInfo) {
    if (saving) return;
    if (draft.length <= 1) {
      toast("В портфолио должна остаться хотя бы одна категория.", "error");
      return;
    }
    const count = counts.get(category.id) ?? 0;
    if (count > 0) {
      openTransfer(category, "delete");
      return;
    }
    setDeleteTarget(category);
  }

  function confirmDelete() {
    if (!deleteTarget || saving) return;
    const targetLabel = deleteTarget.label;
    setDraft((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    setDeleteTarget(null);
    setDirty(true);
    toast(`Категория «${targetLabel}» удалена из списка — сохраните изменения`, "info");
  }

  /* ------------------------- перенос работ между категориями ------------------------- */

  function openTransfer(category: CategoryInfo, mode: "move" | "delete") {
    if (saving || transferring) return;
    const targets = draft.filter((item) => item.id !== category.id);
    if (targets.length === 0) {
      toast("В портфолио должна остаться хотя бы одна категория — переносить работы некуда.", "error");
      return;
    }
    const index = draft.findIndex((item) => item.id === category.id);
    const preferred =
      draft.slice(index + 1).find((item) => item.id !== category.id) ?? targets[0];
    setTransferSource(category);
    setTransferMode(mode);
    setTransferTo(preferred.id);
  }

  function closeTransfer() {
    if (transferring) return;
    setTransferSource(null);
  }

  async function confirmTransfer() {
    if (!transferSource || !transferTo || transferring) return;
    if (transferTo === transferSource.id || !draft.some((item) => item.id === transferTo)) {
      toast("Выберите другую категорию для переноса.", "error");
      return;
    }
    const source = transferSource;
    const mode = transferMode;
    const targetLabel = draft.find((item) => item.id === transferTo)?.label ?? transferTo;
    setTransferring(true);
    try {
      const moved = await movePortfolioCategory(source.id, transferTo);
      if (mode === "delete") {
        setDraft((prev) => prev.filter((item) => item.id !== source.id));
        setDirty(true);
        toast(
          `Работы (${moved}) перенесены в «${targetLabel}». Категория «${source.label}» убрана из списка — сохраните изменения`,
          "success",
        );
      } else {
        toast(`Работы (${moved}) перенесены в «${targetLabel}»`, "success");
      }
      setTransferSource(null);
    } catch (error) {
      toast(errorText(error, "Не удалось перенести работы."), "error");
    } finally {
      setTransferring(false);
    }
  }

  /* --------------------------------- save ---------------------------------- */

  function cancelDraft() {
    if (saving) return;
    setDraft(categories.map((item) => ({ ...item })));
    setDirty(false);
  }

  async function handleSave() {
    if (saving || !dirty) return;
    let clean: CategoryInfo[];
    try {
      clean = validateCategories(draft);
    } catch (error) {
      toast(errorText(error, "Проверьте список категорий."), "error");
      return;
    }
    setSaving(true);
    try {
      await saveCategories(clean);
      setDraft(clean.map((item) => ({ ...item })));
      setDirty(false);
      toast("Категории сохранены", "success");
    } catch (error) {
      toast(errorText(error, "Не удалось сохранить категории."), "error");
    } finally {
      setSaving(false);
    }
  }

  /* -------------------------------- render --------------------------------- */

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-fg sm:text-3xl">Категории портфолио</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Добавляйте, переименовывайте и удаляйте категории, меняйте их порядок. Категории
            показываются в фильтрах портфолио, на карточках работ и в форме добавления работы.
          </p>
        </div>
        <Button onClick={openCreate} disabled={loading || saving} className="w-full sm:w-auto">
          <Plus className="h-5 w-5" aria-hidden="true" />
          Добавить категорию
        </Button>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-3xl border border-line bg-gradient-to-br from-primary/[0.07] via-transparent to-accent/[0.08] p-5 sm:p-6">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary text-white">
          <Tags className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-base font-bold text-fg">Как это работает</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Порядок меняется стрелками или перетаскиванием: на компьютере можно тянуть строку
            целиком, на телефоне — за значок слева. Когда строка накладывается на соседнюю,
            категории плавно меняются местами. Изменения вступают в силу после нажатия «Сохранить
            изменения» — тогда же они сразу появятся на сайте. Работы из одной категории можно
            перенести в другую: кнопкой переноса в строке категории, кнопкой «Перенести в другую
            категорию» у работы или сразу при удалении категории с работами.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-5 flex items-center justify-center gap-3 rounded-3xl border border-dashed border-line px-6 py-14 text-sm text-muted">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          Загружаем категории…
        </div>
      ) : (
        <Reorder.Group
          as="ul"
          axis="y"
          values={orderedIds}
          onReorder={handleReorder}
          className="mt-5 flex flex-col gap-3"
          aria-label="Список категорий портфолио"
        >
          {draft.map((item, index) => (
            <CategoryRow
              key={item.id}
              item={item}
              index={index}
              total={draft.length}
              worksCount={counts.get(item.id) ?? 0}
              saving={saving}
              transferring={transferring}
              canTransfer={draft.length > 1}
              onMove={moveCategory}
              onEdit={openEdit}
              onTransfer={(category) => openTransfer(category, "move")}
              onDelete={requestDelete}
            />
          ))}
        </Reorder.Group>
      )}

      {/* Панель сохранения */}
      <div className="sticky bottom-2 z-30 mt-5 flex flex-col gap-2 rounded-2xl border border-line bg-bg/95 px-3 py-2.5 shadow-soft backdrop-blur-xl sm:bottom-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3">
        <p className="flex items-center gap-2 text-xs leading-snug sm:text-sm">
          <span
            className={cn("h-2 w-2 shrink-0 rounded-full", dirty ? "bg-amber-400" : "bg-accent")}
            aria-hidden="true"
          />
          <span className={dirty ? "font-medium text-fg" : "text-muted"}>
            {dirty ? "Есть несохранённые изменения" : "Все изменения сохранены"}
          </span>
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={cancelDraft}
            disabled={!dirty || saving}
            className="flex-1 sm:h-12 sm:flex-none sm:px-5"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            Отменить
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={!dirty || saving}
            className="flex-1 sm:h-12 sm:flex-none sm:px-5"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            {saving ? "Сохраняем…" : "Сохранить изменения"}
          </Button>
        </div>
      </div>

      {/* Добавление / редактирование */}
      <Modal
        open={formOpen}
        onClose={closeForm}
        size="md"
        title={editingId ? "Редактировать категорию" : "Новая категория"}
      >
        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6">
          <div>
            <label htmlFor="category-label" className="label">
              Название <span className="text-red-500">*</span>
            </label>
            <input
              id="category-label"
              type="text"
              value={label}
              onChange={(event) => {
                setLabel(event.target.value);
                if (formError) setFormError(null);
              }}
              maxLength={CATEGORY_LABEL_MAX}
              placeholder="Например, «Кепки»"
              aria-invalid={formError ? true : undefined}
              className={cn("field", formError && "border-red-500/70 focus:border-red-500")}
            />
            <p className="mt-1.5 text-xs text-muted">
              Показывается в фильтрах, на карточках работ и в выпадающем списке категорий.
            </p>
          </div>

          <div className="mt-4">
            <label htmlFor="category-description" className="label">
              Описание
            </label>
            <textarea
              id="category-description"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={CATEGORY_DESCRIPTION_MAX}
              placeholder="Коротко объясните, какие работы сюда относятся"
              className="field min-h-[90px] resize-y"
            />
            <p className="mt-1.5 text-xs text-muted">
              Показывается подсказкой в форме добавления работы. Можно оставить пустым.
            </p>
          </div>

          <div className="mt-4 rounded-2xl border border-line bg-surface/50 px-4 py-3 text-xs leading-relaxed text-muted">
            {editingId ? (
              <>
                ID категории:{" "}
                <code className="rounded bg-surface-2 px-1.5 py-0.5 text-[11px] text-fg">
                  {editingId}
                </code>
                . Он не меняется при переименовании, чтобы работы остались привязаны к категории.
              </>
            ) : previewId ? (
              <>
                ID категории:{" "}
                <code className="rounded bg-surface-2 px-1.5 py-0.5 text-[11px] text-fg">
                  {previewId}
                </code>{" "}
                — создаётся автоматически из названия.
              </>
            ) : (
              "ID категории создаётся автоматически из названия."
            )}
          </div>

          {formError ? (
            <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-red-500">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {formError}
            </p>
          ) : null}

          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={closeForm} className="w-full sm:w-auto">
              Отмена
            </Button>
            <Button type="submit" className="w-full sm:w-auto">
              {editingId ? (
                <Pencil className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              {editingId ? "Применить" : "Добавить в список"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Удаление категории */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        size="md"
        title="Удалить категорию?"
      >
        <div className="p-5 sm:p-6">
          {deleteTarget ? (
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red-500/10 text-red-500">
                <TriangleAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm leading-relaxed text-fg">
                  Категория <span className="font-semibold">«{deleteTarget.label}»</span> будет
                  удалена из списка.
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  Она исчезнет с сайта после нажатия «Сохранить изменения». Это действие нельзя
                  отменить после сохранения.
                </p>
              </div>
            </div>
          ) : null}
          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={saving}
              className="w-full sm:w-auto"
            >
              Отмена
            </Button>
            <Button variant="danger" onClick={confirmDelete} disabled={saving} className="w-full sm:w-auto">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Удалить из списка
            </Button>
          </div>
        </div>
      </Modal>

      {/* Перенос работ в другую категорию (в т.ч. при удалении категории) */}
      <Modal
        open={Boolean(transferSource)}
        onClose={closeTransfer}
        size="md"
        title={
          transferMode === "delete"
            ? "Удалить категорию с работами?"
            : "Перенести работы в другую категорию"
        }
      >
        <div className="p-5 sm:p-6">
          {transferSource ? (
            <>
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
                  <ArrowRightLeft className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  {transferMode === "delete" ? (
                    <p className="text-sm leading-relaxed text-fg">
                      В категории{" "}
                      <span className="font-semibold">«{transferSource.label}»</span>{" "}
                      {transferSourceCount}{" "}
                      {plural(transferSourceCount, "работа", "работы", "работ")}. Чтобы удалить
                      категорию, перенесите работы в другую — они останутся на сайте, но будут
                      показываться в другой подборке.
                    </p>
                  ) : (
                    <p className="text-sm leading-relaxed text-fg">
                      Все работы из категории{" "}
                      <span className="font-semibold">«{transferSource.label}»</span> ({transferSourceCount}{" "}
                      {plural(transferSourceCount, "работа", "работы", "работ")}) переедут в
                      выбранную категорию. Сама категория останется в списке.
                    </p>
                  )}
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    {transferMode === "delete"
                      ? "После переноса категория исчезнет из списка — нажмите «Сохранить изменения», чтобы применить это на сайте."
                      : "Фото, названия и описания работ не изменятся — обновится только категория."}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="transfer-target" className="label">
                  Куда перенести работы
                </label>
                <select
                  id="transfer-target"
                  value={transferTo}
                  onChange={(event) => setTransferTo(event.target.value)}
                  disabled={transferring}
                  className="field appearance-none bg-bg"
                >
                  {transferTargets.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label} ({counts.get(item.id) ?? 0})
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  Работы сразу переедут в выбранную категорию и появятся в её фильтре на сайте.
                </p>
              </div>
            </>
          ) : null}

          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={closeTransfer}
              disabled={transferring}
              className="w-full sm:w-auto"
            >
              Отмена
            </Button>
            <Button
              variant={transferMode === "delete" ? "danger" : "primary"}
              onClick={confirmTransfer}
              disabled={transferring || !transferTo || transferTargets.length === 0}
              className="w-full sm:w-auto"
            >
              {transferring ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ArrowRightLeft className="h-4 w-4" aria-hidden="true" />
              )}
              {transferring
                ? "Переносим…"
                : transferMode === "delete"
                  ? "Перенести и удалить из списка"
                  : "Перенести работы"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
