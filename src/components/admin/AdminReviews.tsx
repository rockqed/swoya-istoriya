"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Info,
  Loader2,
  MessageSquareQuote,
  Pencil,
  Plus,
  Quote,
  Star,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useData } from "@/components/providers/DataProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { cn, formatDate, plural } from "@/lib/utils";
import type { ReviewItem } from "@/types";

const SOURCE_SUGGESTIONS = ["Яндекс Карты", "2ГИС", "ВКонтакте", "Отзыв с сайта"];

function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "object" && error && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return fallback;
}

function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`Оценка ${rating} из 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={cn(
            "h-4 w-4",
            value <= rating ? "fill-accent text-accent" : "text-line",
          )}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function AdminReviews() {
  const { reviews, reviewsLoading, saveReviewItem, deleteReviewItem } = useData();
  const { toast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [source, setSource] = useState("");
  const [authorError, setAuthorError] = useState<string | null>(null);
  const [textError, setTextError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ReviewItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const average = useMemo(() => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, item) => acc + (Number(item.rating) || 0), 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  }, [reviews]);

  function openCreate() {
    setEditingId(null);
    setAuthor("");
    setRating(5);
    setText("");
    setSource("");
    setAuthorError(null);
    setTextError(null);
    setFormOpen(true);
  }

  function openEdit(item: ReviewItem) {
    setEditingId(item.id);
    setAuthor(item.author);
    setRating(Math.min(5, Math.max(1, Math.round(item.rating || 5))));
    setText(item.text);
    setSource(item.source === "Покупатель" ? "" : item.source);
    setAuthorError(null);
    setTextError(null);
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;
    setFormOpen(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const cleanAuthor = author.trim();
    const cleanText = text.trim();
    const nextAuthorError = cleanAuthor ? null : "Укажите имя автора отзыва.";
    const nextTextError = cleanText ? null : "Напишите текст отзыва.";
    setAuthorError(nextAuthorError);
    setTextError(nextTextError);
    if (nextAuthorError || nextTextError) return;

    setSaving(true);
    try {
      await saveReviewItem({
        id: editingId,
        author: cleanAuthor,
        text: cleanText,
        rating,
        source: source.trim() || "Покупатель",
      });
      toast(editingId ? "Отзыв обновлён" : "Отзыв добавлен — он уже на странице «Отзывы»", "success");
      setFormOpen(false);
    } catch (error) {
      toast(errorText(error, "Не удалось сохранить отзыв."), "error");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteReviewItem(deleteTarget.id);
      toast("Отзыв удалён", "success");
      setDeleteTarget(null);
    } catch (error) {
      toast(errorText(error, "Не удалось удалить отзыв."), "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-fg sm:text-3xl">Отзывы</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Отзывы показываются на странице «Отзывы». Добавляйте сюда сообщения клиентов из Яндекс
            Карт, 2ГИС и ВКонтакте — с именем автора, оценкой и текстом.
          </p>
        </div>
        <Button onClick={openCreate} className="w-full sm:w-auto">
          <Plus className="h-5 w-5" aria-hidden="true" />
          Добавить отзыв
        </Button>
      </div>

      {reviews.length === 0 ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary/[0.06] px-4 py-3.5 text-sm leading-relaxed text-muted dark:border-accent/20 dark:bg-accent/[0.06]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-accent" aria-hidden="true" />
          <span>
            Пока отзывов нет, страница «Отзывы» на сайте показывает аккуратную заглушку «Здесь скоро
            появятся отзывы». Как только вы добавите первый отзыв, страница сразу начнёт показывать
            его вместо заглушки.
          </span>
        </div>
      ) : (
        <p className="mt-4 text-xs text-muted">
          {reviews.length} {plural(reviews.length, "отзыв", "отзыва", "отзывов")} · средняя оценка{" "}
          {String(average).replace(".", ",")} из 5
        </p>
      )}

      {reviewsLoading && reviews.length === 0 ? (
        <div className="mt-5 flex items-center justify-center gap-3 rounded-3xl border border-dashed border-line px-6 py-14 text-sm text-muted">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          Загружаем отзывы…
        </div>
      ) : reviews.length === 0 ? (
        <div className="mt-5 flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-14 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
            <MessageSquareQuote className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-4 font-display text-lg font-bold text-fg">Отзывов пока нет</p>
          <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">
            Добавьте первый отзыв — он сразу появится на странице «Отзывы» и заменит заглушку.
          </p>
          <Button className="mt-5" onClick={openCreate}>
            <Plus className="h-5 w-5" aria-hidden="true" />
            Добавить отзыв
          </Button>
        </div>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {reviews.map((item) => (
            <li key={item.id} className="surface-card flex h-full flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <Quote className="h-6 w-6 text-primary/40 dark:text-accent/50" aria-hidden="true" />
                <Stars rating={Math.min(5, Math.max(1, Math.round(item.rating || 5)))} />
              </div>
              <p className="mt-3 flex-1 whitespace-pre-line text-[15px] leading-relaxed text-fg/90">
                {item.text}
              </p>
              <div className="mt-4 border-t border-line pt-3">
                <p className="font-display text-base font-bold text-fg">{item.author}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {item.source || "Покупатель"}
                  {item.created_at ? ` · ${formatDate(item.created_at)}` : ""}
                </p>
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(item)}>
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Изменить
                </Button>
                <Button variant="danger" size="sm" className="flex-1" onClick={() => setDeleteTarget(item)}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Удалить
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Форма */}
      <Modal
        open={formOpen}
        onClose={closeForm}
        size="lg"
        title={editingId ? "Редактировать отзыв" : "Новый отзыв"}
      >
        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6">
          <div>
            <span className="label">Оценка</span>
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Оценка от 1 до 5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  aria-label={`${value} ${plural(value, "звезда", "звезды", "звёзд")} из 5`}
                  aria-pressed={rating === value}
                  className={cn(
                    "grid h-12 w-12 place-items-center rounded-xl border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent",
                    value <= rating
                      ? "border-accent/60 bg-accent/10"
                      : "border-line bg-surface/50 hover:border-accent/40",
                  )}
                >
                  <Star
                    className={cn(
                      "h-6 w-6",
                      value <= rating ? "fill-accent text-accent" : "text-line",
                    )}
                    aria-hidden="true"
                  />
                </button>
              ))}
              <span className="ml-1 text-sm text-muted">
                {rating} из 5{rating === 5 ? " — отлично!" : ""}
              </span>
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="review-author" className="label">
              Имя автора <span className="text-red-500">*</span>
            </label>
            <input
              id="review-author"
              type="text"
              value={author}
              onChange={(event) => {
                setAuthor(event.target.value);
                if (authorError) setAuthorError(null);
              }}
              maxLength={80}
              placeholder="Например, «Екатерина» или «Компания „Вектор“»"
              aria-invalid={authorError ? true : undefined}
              className={cn("field", authorError && "border-red-500/70 focus:border-red-500")}
            />
            {authorError ? (
              <p role="alert" className="mt-1.5 text-sm text-red-500">
                {authorError}
              </p>
            ) : null}
          </div>

          <div className="mt-4">
            <label htmlFor="review-text" className="label">
              Текст отзыва <span className="text-red-500">*</span>
            </label>
            <textarea
              id="review-text"
              rows={5}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                if (textError) setTextError(null);
              }}
              maxLength={1500}
              placeholder="Что понравилось, что заказывали, как прошла работа"
              aria-invalid={textError ? true : undefined}
              className={cn(
                "field min-h-[132px] resize-y",
                textError && "border-red-500/70 focus:border-red-500",
              )}
            />
            {textError ? (
              <p role="alert" className="mt-1.5 text-sm text-red-500">
                {textError}
              </p>
            ) : null}
          </div>

          <div className="mt-4">
            <label htmlFor="review-source" className="label">
              Откуда отзыв
            </label>
            <input
              id="review-source"
              type="text"
              list="review-source-options"
              value={source}
              onChange={(event) => setSource(event.target.value)}
              maxLength={60}
              placeholder="Покупатель"
              className="field"
            />
            <datalist id="review-source-options">
              {SOURCE_SUGGESTIONS.map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
            <p className="mt-1.5 text-xs text-muted">
              Покажется под именем автора: «Яндекс Карты», «2ГИС», «ВКонтакте»… Если оставить пустым —
              будет «Покупатель».
            </p>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={closeForm} disabled={saving} className="w-full sm:w-auto">
              Отмена
            </Button>
            <Button type="submit" disabled={saving} className="w-full sm:w-auto">
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
              )}
              {saving ? "Сохраняем…" : editingId ? "Сохранить изменения" : "Опубликовать отзыв"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Удаление */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        size="md"
        title="Удалить отзыв?"
      >
        <div className="p-5 sm:p-6">
          {deleteTarget ? (
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red-500/10 text-red-500">
                <TriangleAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm leading-relaxed text-fg">
                  Отзыв автора <span className="font-semibold">{deleteTarget.author}</span> исчезнет
                  со страницы «Отзывы». Это действие нельзя отменить.
                </p>
                {reviews.length === 1 ? (
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    Это последний отзыв — страница снова покажет заглушку «Здесь скоро появятся
                    отзывы».
                  </p>
                ) : null}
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
              {deleting ? "Удаляем…" : "Удалить"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
