import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Icon, IconTile } from "./Icon";
import { Say } from "./Say";
import { AmountInput } from "./AmountInput";
import { categoryInfo, costCategories, incomeCategories } from "../lib/catalog";
import type { Language, Text } from "../lib/copy";
import type { Entry } from "../lib/db";
import { availableCents } from "../lib/money";

/** "YYYY-MM-DD" in local time, as used by <input type="date">. */
function dayKey(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return dayKey(date);
}

/**
 * Add one sale (kind "in") or one cost (kind "out"). Costs start with a
 * picture grid unless a category is given (e.g. "stock").
 */
export function EntryDialog({
  kind,
  initialCategory,
  t,
  language,
  onClose,
  onSave,
}: {
  kind: Entry["kind"];
  initialCategory?: string;
  t: Text;
  language: Language;
  onClose: () => void;
  onSave: (entry: Entry) => Promise<void>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [category, setCategory] = useState<string | null>(
    initialCategory ?? (kind === "in" ? "sale" : null),
  );
  const [day, setDay] = useState(() => daysAgo(0));
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const isCost = kind === "out";
  const isStock = initialCategory === "stock";
  const heading = isStock ? t.addStock : isCost ? t.addCost : t.addSale;
  const today = daysAgo(0);
  const yesterday = daysAgo(1);
  const title = category ? t.howMuch : t.whatFor;

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog?.showModal();
    dialog?.focus(); // no keyboard pop-up on phones; pictures first
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!category || availableCents(amount || "0") <= 0) return;
    setSaving(true);
    setError(false);
    try {
      await onSave({
        id: crypto.randomUUID(),
        kind,
        category,
        amount,
        note: note.trim(),
        createdAt: entryTime(day),
      });
    } catch {
      setError(true);
      setSaving(false);
    }
  }

  /** Today keeps the real time; an earlier day is stored at noon of that day. */
  function entryTime(value: string): number {
    if (!value || value >= today) return Date.now();
    const [year, month, date] = value.split("-").map(Number);
    return new Date(year, month - 1, date, 12).getTime();
  }

  const selected = category ? categoryInfo(category) : null;

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      className={`sheet entry-sheet ${isCost ? "sheet-out" : "sheet-in"}`}
      aria-labelledby="entry-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
    >
      <form onSubmit={submit}>
        <div className="sheet-head">
          <span className="sheet-sign" aria-hidden="true">
            <Icon name={isCost ? "minus" : "plus"} size={30} stroke={3} />
          </span>
          <h2 id="entry-title">
            {heading}
            <small>{title}</small>
          </h2>
          <Say
            text={`${heading}. ${title}`}
            language={language}
            label={t.listen}
          />
          <button
            type="button"
            className="icon-button"
            aria-label={t.close}
            onClick={onClose}
            disabled={saving}
          >
            <Icon name="close" size={24} />
          </button>
        </div>

        {isCost && !category ? (
          <div className="category-grid">
            {costCategories.map((item) => (
              <button
                type="button"
                key={item.id}
                className="category-button"
                onClick={() => setCategory(item.id)}
              >
                <IconTile name={item.icon} tone={item.tone} size="lg" />
                <span>{t.categories[item.id]}</span>
              </button>
            ))}
          </div>
        ) : (
          <fieldset disabled={saving} className="entry-fields">
            {isCost && selected ? (
              <button
                type="button"
                className="chosen-category"
                onClick={() => setCategory(null)}
              >
                <IconTile name={selected.icon} tone={selected.tone} size="md" />
                <span>{t.categories[selected.id as keyof Text["categories"]]}</span>
                <Icon name="back" size={18} />
              </button>
            ) : (
              <div className="category-chips" role="radiogroup">
                {incomeCategories.map((item) => (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={category === item.id}
                    key={item.id}
                    className={`chip ${category === item.id ? "chip-on" : ""}`}
                    onClick={() => setCategory(item.id)}
                  >
                    <IconTile name={item.icon} tone={item.tone} size="sm" />
                    {t.categories[item.id]}
                  </button>
                ))}
              </div>
            )}
            <AmountInput
              id="entry-amount"
              value={amount}
              onChange={setAmount}
              label={t.howMuch}
              clearLabel={t.clear}
            />
            <div className="date-row" role="group" aria-label={t.date}>
              <button
                type="button"
                aria-pressed={day === today}
                className={`chip ${day === today ? "chip-on" : ""}`}
                onClick={() => setDay(today)}
              >
                <Icon name="sun" size={18} />
                {t.today}
              </button>
              <button
                type="button"
                aria-pressed={day === yesterday}
                className={`chip ${day === yesterday ? "chip-on" : ""}`}
                onClick={() => setDay(yesterday)}
              >
                {t.yesterday}
              </button>
              <label
                className={`chip date-pick ${day !== today && day !== yesterday ? "chip-on" : ""}`}
              >
                <Icon name="calendar" size={18} />
                <span className="sr-only">{t.date}</span>
                <input
                  type="date"
                  required
                  max={today}
                  value={day}
                  onChange={(event) => setDay(event.target.value)}
                />
              </label>
            </div>
            <label className="note-field">
              <Icon name="plans" size={20} />
              <span className="sr-only">{t.note}</span>
              <input
                maxLength={80}
                value={note}
                placeholder={t.note}
                onChange={(event) => setNote(event.target.value.trimStart())}
              />
            </label>
            {error && (
              <p className="error-message" role="alert">
                {t.saveError}
              </p>
            )}
            <button
              type="submit"
              className={`big-action ${isCost ? "action-out" : "action-in"}`}
              disabled={saving || availableCents(amount || "0") <= 0}
            >
              <Icon name="check" size={30} stroke={3} />
              {saving ? t.saving : t.save}
            </button>
          </fieldset>
        )}
      </form>
    </dialog>
  );
}
