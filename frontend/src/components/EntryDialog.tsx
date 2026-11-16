import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Icon, IconTile } from "./Icon";
import { Say } from "./Say";
import { AmountInput } from "./AmountInput";
import { categoryInfo, costCategories, incomeCategories } from "../lib/catalog";
import type { Language, Text } from "../lib/copy";
import type { Entry } from "../lib/db";
import { availableCents } from "../lib/money";

/** Add one sale (kind "in") or one cost (kind "out"). Costs start with a picture grid. */
export function EntryDialog({
  kind,
  t,
  language,
  onClose,
  onSave,
}: {
  kind: Entry["kind"];
  t: Text;
  language: Language;
  onClose: () => void;
  onSave: (entry: Entry) => Promise<void>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [category, setCategory] = useState<string | null>(
    kind === "in" ? "sale" : null,
  );
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const isCost = kind === "out";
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
        createdAt: Date.now(),
      });
    } catch {
      setError(true);
      setSaving(false);
    }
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
            {isCost ? t.addCost : t.addSale}
            <small>{title}</small>
          </h2>
          <Say
            text={`${isCost ? t.addCost : t.addSale}. ${title}`}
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
