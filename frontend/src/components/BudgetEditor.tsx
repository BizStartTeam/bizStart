import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Icon } from "./Icon";
import { copy, type Language } from "../lib/copy";
import type { Budget, BudgetItem } from "../lib/db";
import {
  availableCents,
  formatMoney,
  itemTotal,
  totalBudget,
} from "../lib/money";

function blankItem(): BudgetItem {
  return {
    id: crypto.randomUUID(),
    name: "",
    unitPrice: "",
    quantity: "1",
    unit: "",
  };
}

export function BudgetEditor({
  budget,
  businessType,
  language,
  onClose,
  onSave,
  onDelete,
}: {
  budget?: Budget;
  businessType: string;
  language: Language;
  onClose: () => void;
  onSave: (budget: Budget) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(budget?.name ?? businessType);
  const [available, setAvailable] = useState(budget?.available ?? "0");
  const [items, setItems] = useState<BudgetItem[]>(() => budget?.items ?? [blankItem()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [dirty, setDirty] = useState(false);
  const t = copy[language];
  const total = totalBudget(items);
  const gap = Math.max(0, total - availableCents(available));

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog?.showModal();
    dialog?.querySelector('input')?.focus();
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  function close() {
    if (!saving && (!dirty || window.confirm(t.discard))) onClose();
  }
  function updateItem(id: string, field: keyof BudgetItem, value: string) {
    setDirty(true);
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(false);
    try {
      await onSave({
        id: budget?.id ?? crypto.randomUUID(),
        name: name.trim(),
        available,
        currency: "KES",
        items: items.map((item) => ({
          ...item,
          name: item.name.trim(),
          unit: item.unit.trim(),
        })),
        updatedAt: Date.now(),
      });
    } catch {
      setError(true);
      setSaving(false);
    }
  }
  async function removeBudget() {
    if (!budget || !window.confirm(t.deleteConfirm)) return;
    setSaving(true);
    setError(false);
    try {
      await onDelete(budget.id);
    } catch {
      setError(true);
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="budget-dialog"
      aria-labelledby="editor-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <form onSubmit={submit}>
        <div className="editor-heading">
          <div>
            <p className="eyebrow">{t.firstStep}</p>
            <h2 id="editor-title">{t.editorTitle}</h2>
            <p>{t.editorIntro}</p>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label={t.close}
            onClick={close}
            disabled={saving}
          >
            <Icon name="close" size={22} />
          </button>
        </div>
        <fieldset disabled={saving} className="editor-fields">
          <div className="business-fields">
            <label>
              {t.name}
              <input
                required
                autoFocus
                maxLength={100}
                value={name}
                placeholder={t.namePlaceholder}
                onChange={(event) => {
                  setName(event.target.value.trimStart());
                  setDirty(true);
                }}
              />
            </label>
            <label>
              {t.available}
              <input
                required
                type="number"
                inputMode="decimal"
                min="0"
                max="10000000"
                step="0.01"
                value={available}
                onChange={(event) => {
                  setAvailable(event.target.value);
                  setDirty(true);
                }}
              />
            </label>
          </div>
          <div className="items-heading">
            <h3>{t.needed}</h3>
            <span>KES</span>
          </div>
          <p className="field-help">{t.decimalHelp}</p>
          <div className="editor-items">
            {items.map((item, index) => (
              <div className="editor-item" key={item.id}>
                <span className="item-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <label className="item-name">
                  {t.itemName}
                  <input
                    required
                    maxLength={100}
                    value={item.name}
                    onChange={(event) =>
                      updateItem(
                        item.id,
                        "name",
                        event.target.value.trimStart(),
                      )
                    }
                  />
                </label>
                <label>
                  {t.price}
                  <input
                    required
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max="1000000"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(event) =>
                      updateItem(item.id, "unitPrice", event.target.value)
                    }
                  />
                </label>
                <label>
                  {t.quantity}
                  <input
                    required
                    type="number"
                    inputMode="decimal"
                    min="0.001"
                    max="1000"
                    step="0.001"
                    value={item.quantity}
                    onChange={(event) =>
                      updateItem(item.id, "quantity", event.target.value)
                    }
                  />
                </label>
                <label className="item-unit">
                  {t.unit}
                  <input
                    required
                    maxLength={30}
                    placeholder={t.unitPlaceholder}
                    value={item.unit}
                    onChange={(event) =>
                      updateItem(
                        item.id,
                        "unit",
                        event.target.value.trimStart(),
                      )
                    }
                  />
                </label>
                <div className="item-bottom">
                  <span>{formatMoney(itemTotal(item), language)}</span>
                  <button
                    type="button"
                    className="remove-button"
                    disabled={items.length === 1}
                    aria-label={`${t.remove} ${index + 1}`}
                    onClick={() => {
                      setItems(items.filter((entry) => entry.id !== item.id));
                      setDirty(true);
                    }}
                  >
                    <Icon name="trash" size={17} />
                    {t.remove}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="text-button add-item"
            disabled={items.length >= 100}
            onClick={() => {
              setItems([...items, blankItem()]);
              setDirty(true);
            }}
          >
            <Icon name="plus" size={18} />
            {t.add}
          </button>
        </fieldset>
        <div className="budget-summary" aria-live="polite">
          <div>
            <span>{t.estimated}</span>
            <strong>{formatMoney(total, language)}</strong>
          </div>
          <div>
            <span>{gap > 0 ? t.gap : t.covered}</span>
            <strong>{formatMoney(gap, language)}</strong>
          </div>
          <p>{t.estimateNotice}</p>
        </div>
        {error && (
          <p className="error-message" role="alert">
            {t.saveError}
          </p>
        )}
        <div className="editor-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={close}
            disabled={saving}
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            className="button button-primary"
            disabled={saving}
          >
            <Icon name="check" size={18} />
            {saving ? t.saving : t.save}
          </button>
        </div>
        {budget && (
          <button
            type="button"
            className="remove-button delete-plan"
            onClick={removeBudget}
            disabled={saving}
          >
            <Icon name="trash" size={17} />
            {t.deletePlan}
          </button>
        )}
      </form>
    </dialog>
  );
}
