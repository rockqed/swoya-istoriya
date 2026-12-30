"use client";

import { useState, type FormEvent } from "react";
import {
  HelpCircle,
  Info,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useData } from "@/components/providers/DataProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { cn, plural } from "@/lib/utils";
import type { FaqItem } from "@/types";

function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "object" && error && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return fallback;
}

export function AdminFaq() {
  const { faq, faqLoading, saveFaqItem, deleteFaqItem } = useData();
  const { toast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [questionError, setQuestionError] = useState<string | null>(null);
  const [answerError, setAnswerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<FaqItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  function openCreate() {
    setEditingId(null);
    setQuestion("");
    setAnswer("");
    setQuestionError(null);
    setAnswerError(null);
    setFormOpen(true);
  }

  function openEdit(item: FaqItem) {
    setEditingId(item.id);
    setQuestion(item.question);
    setAnswer(item.answer);
    setQuestionError(null);
    setAnswerError(null);
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;
    setFormOpen(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const cleanQuestion = question.trim();
    const cleanAnswer = answer.trim();
    const nextQuestionError = cleanQuestion ? null : "Напишите вопрос.";
    const nextAnswerError = cleanAnswer ? null : "Напишите ответ.";
    setQuestionError(nextQuestionError);
    setAnswerError(nextAnswerError);
    if (nextQuestionError || nextAnswerError) return;

    setSaving(true);
    try {
      await saveFaqItem({ id: editingId, question: cleanQuestion, answer: cleanAnswer });
      toast(editingId ? "Вопрос обновлён" : "Вопрос добавлен", "success");
      setFormOpen(false);
    } catch (error) {
      toast(errorText(error, "Не удалось сохранить вопрос."), "error");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteFaqItem(deleteTarget.id);
      toast("Вопрос удалён", "success");
      setDeleteTarget(null);
    } catch (error) {
      toast(errorText(error, "Не удалось удалить вопрос."), "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-fg sm:text-3xl">Вопросы и ответы</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Вопросы из этого списка показываются на странице «FAQ». Первый вопрос в списке
            раскрыт по умолчанию. Отвечайте коротко и по делу — так гостям проще читать.
          </p>
        </div>
        <Button onClick={openCreate} className="w-full sm:w-auto">
          <Plus className="h-5 w-5" aria-hidden="true" />
          Добавить вопрос
        </Button>
      </div>

      <p className="mt-4 text-xs text-muted">
        {faq.length} {plural(faq.length, "вопрос", "вопроса", "вопросов")} · новые добавляются в
        конец списка
      </p>

      {faqLoading && faq.length === 0 ? (
        <div className="mt-5 flex items-center justify-center gap-3 rounded-3xl border border-dashed border-line px-6 py-14 text-sm text-muted">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          Загружаем вопросы…
        </div>
      ) : faq.length === 0 ? (
        <div className="mt-5 flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-14 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
            <HelpCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-4 font-display text-lg font-bold text-fg">Пока нет ни одного вопроса</p>
          <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">
            Добавьте первый вопрос — он сразу появится на странице FAQ. Если вопросов нет, блок на
            сайте покажет заглушку.
          </p>
          <Button className="mt-5" onClick={openCreate}>
            <Plus className="h-5 w-5" aria-hidden="true" />
            Добавить вопрос
          </Button>
        </div>
      ) : (
        <ol className="mt-4 space-y-3">
          {faq.map((item, index) => (
            <li key={item.id} className="surface-card p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 font-display text-sm font-bold text-primary dark:bg-accent/10 dark:text-accent">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-base font-bold leading-snug text-fg sm:text-lg">
                    {item.question}
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">
                    {item.answer}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2 sm:flex-col lg:flex-row">
                  <Button variant="outline" size="sm" onClick={() => openEdit(item)} className="flex-1 sm:flex-none">
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    Изменить
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteTarget(item)}
                    className="flex-1 sm:flex-none"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Удалить
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      {/* Форма */}
      <Modal
        open={formOpen}
        onClose={closeForm}
        size="lg"
        title={editingId ? "Редактировать вопрос" : "Новый вопрос"}
      >
        <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-6">
          <div>
            <label htmlFor="faq-question" className="label">
              Вопрос <span className="text-red-500">*</span>
            </label>
            <input
              id="faq-question"
              type="text"
              value={question}
              onChange={(event) => {
                setQuestion(event.target.value);
                if (questionError) setQuestionError(null);
              }}
              maxLength={200}
              placeholder="Например, «Сколько занимает изготовление заказа?»"
              aria-invalid={questionError ? true : undefined}
              className={cn("field", questionError && "border-red-500/70 focus:border-red-500")}
            />
            {questionError ? (
              <p role="alert" className="mt-1.5 text-sm text-red-500">
                {questionError}
              </p>
            ) : null}
          </div>

          <div className="mt-4">
            <label htmlFor="faq-answer" className="label">
              Ответ <span className="text-red-500">*</span>
            </label>
            <textarea
              id="faq-answer"
              rows={5}
              value={answer}
              onChange={(event) => {
                setAnswer(event.target.value);
                if (answerError) setAnswerError(null);
              }}
              maxLength={1500}
              placeholder="Понятный ответ на вопрос клиента"
              aria-invalid={answerError ? true : undefined}
              className={cn(
                "field min-h-[132px] resize-y",
                answerError && "border-red-500/70 focus:border-red-500",
              )}
            />
            {answerError ? (
              <p role="alert" className="mt-1.5 text-sm text-red-500">
                {answerError}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-muted">
                Абзацы можно разделять переносами строк — на сайте они сохранятся.
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={closeForm} disabled={saving} className="w-full sm:w-auto">
              Отмена
            </Button>
            <Button type="submit" disabled={saving} className="w-full sm:w-auto">
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
              )}
              {saving ? "Сохраняем…" : editingId ? "Сохранить изменения" : "Добавить вопрос"}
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
        title="Удалить вопрос?"
      >
        <div className="p-5 sm:p-6">
          {deleteTarget ? (
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red-500/10 text-red-500">
                <TriangleAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="text-sm leading-relaxed text-fg">
                Вопрос <span className="font-semibold">«{deleteTarget.question}»</span> исчезнет со
                страницы FAQ. Это действие нельзя отменить.
              </p>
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

          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-accent" aria-hidden="true" />
            Если нужно просто спрятать вопрос — его можно отредактировать. Полное удаление вернуть
            нельзя.
          </p>
        </div>
      </Modal>
    </div>
  );
}
