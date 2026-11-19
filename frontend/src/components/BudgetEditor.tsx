import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Icon, IconTile } from "./Icon";
import { Say } from "./Say";
import { businessTypeInfo } from "../lib/catalog";
import type { Language, Text } from "../lib/copy";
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
  kind,
  t,
  language,
  onClose,
  onSave,
  onDelete,
}: {
  budget?: Budget;
  kind?: string;
  t: Text;
  language: Language;
  onClose: () => void;
  onSave: (budget: Budget) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const type = businessTypeInfo(budget?.kind ?? kind);
  const [name, setName] = useState(
    budget?.name ?? (kind && kind !== "other" ? t.types[type.id] : ""),
  );
  const [available, setAvailable] = useState(budget?.available ?? "0");
  const [items, setItems] = useState<BudgetItem[]>(
    () => budget?.items ?? [blankItem()],
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const [dirty, setDirty] = useState(false);
  const total = totalBudget(items);
  const have = availableCents(available || "0");
  const gap = Math.max(0, total - have);
  const ratio = total > 0 ? Math.min(1, have / total) : 0;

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
        kind: type.id,
        available: available || "0",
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
    if (!budget || !window.confirm(t.deletePlanConfirm)) return;
    setSaving(true);
    setError(false);
    try {
      await onDelete(budget.id);
    } catch {
      setError(true);
      setSaving(false);
    }
  }

  const summarySpeech = `${t.total}: ${formatMoney(total, language)}. ${t.moneyIHave}: ${formatMoney(have, language)}. ${gap > 0 ? `${t.stillNeed}: ${formatMoney(gap, language)}` : t.enough}`;

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      className="sheet budget-sheet"
      aria-labelledby="editor-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <form onSubmit={submit}>
        <div className="sheet-head">
          <IconTile name={type.icon} tone={type.tone} size="lg" />
          <h2 id="editor-title" className="sr-only">
            {name || t.newPlan}
          </h2>
          <label className="plan-name-field">
            <span className="sr-only">{t.planName}</span>
            <input
              required
              maxLength={100}
              value={name}
              placeholder={t.planName}
              onChange={(event) => {
                setName(event.target.value.trimStart());
                setDirty(true);
              }}
            />
          </label>
          <button
            type="button"
            className="icon-button"
            aria-label={t.close}
            onClick={close}
            disabled={saving}
          >
            <Icon name="close" size={24} />
          </button>
        </div>

        <fieldset disabled={saving} className="editor-fields">
          <label className="have-field">
            <IconTile name="wallet" tone="green" size="md" />
            <span className="have-label">{t.moneyIHave}</span>
            <span className="have-input">
              <input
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
              <small>KES</small>
            </span>
          </label>

          <div className="items-heading">
            <IconTile name="box" tone="orange" size="sm" />
            <h3>{t.whatINeed}</h3>
            <Say text={t.whatINeed} language={language} label={t.listen} />
          </div>

          <div className="editor-items">
            {items.map((item, index) => (
              <div className="editor-item" key={item.id}>
                <span className="item-number" aria-hidden="true">
                  {index + 1}
                </span>
                <label className="item-name">
                  <span className="sr-only">{t.thing}</span>
                  <input
                    required
                    maxLength={100}
                    value={item.name}
                    placeholder={t.thing}
                    onChange={(event) =>
                      updateItem(item.id, "name", event.target.value.trimStart())
                    }
                  />
                </label>
                <label className="item-price">
                  <Icon name="tag" size={18} />
                  <span className="sr-only">{t.price} (KES)</span>
                  <input
                    required
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max="1000000"
                    step="0.01"
                    placeholder={t.price}
                    value={item.unitPrice}
                    onChange={(event) =>
                      updateItem(item.id, "unitPrice", event.target.value)
                    }
                  />
                </label>
                <span className="item-times" aria-hidden="true">
                  ×
                </span>
                <div className="item-qty">
                  <button
                    type="button"
                    className="qty-step"
                    aria-label="−1"
                    onClick={() => {
                      const next = Math.max(1, Math.floor(Number(item.quantity) || 1) - 1);
                      updateItem(item.id, "quantity", String(next));
                    }}
                  >
                    <Icon name="minus" size={16} stroke={2.6} />
                  </button>
                  <input
                    required
                    type="number"
                    inputMode="decimal"
                    min="0.001"
                    max="1000"
                    step="0.001"
                    aria-label={t.howMany}
                    value={item.quantity}
                    onChange={(event) =>
                      updateItem(item.id, "quantity", event.target.value)
                    }
                  />
                  <button
                    type="button"
                    className="qty-step"
                    aria-label="+1"
                    onClick={() => {
                      const next = Math.min(1000, Math.floor(Number(item.quantity) || 0) + 1);
                      updateItem(item.id, "quantity", String(next));
                    }}
                  >
                    <Icon name="plus" size={16} stroke={2.6} />
                  </button>
                </div>
                <span className="item-total">
                  = {formatMoney(itemTotal(item), language)}
                </span>
                <button
                  type="button"
                  className="icon-button small"
                  disabled={items.length === 1}
                  aria-label={`${t.remove} ${index + 1}`}
                  onClick={() => {
                    setItems(items.filter((entry) => entry.id !== item.id));
                    setDirty(true);
                  }}
                >
                  <Icon name="trash" size={18} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="add-thing"
            disabled={items.length >= 100}
            onClick={() => {
              setItems([...items, blankItem()]);
              setDirty(true);
            }}
          >
            <Icon name="plus" size={24} stroke={2.8} />
            {t.addThing}
          </button>
        </fieldset>

        <div className={`budget-summary ${gap > 0 ? "" : "summary-ready"}`} aria-live="polite">
          <div className="summary-row">
            <span>
              <Icon name="tag" size={20} />
              {t.total}
            </span>
            <strong>{formatMoney(total, language)}</strong>
            <Say text={summarySpeech} language={language} label={t.listen} light />
          </div>
          <div className="jar" aria-hidden="true">
            <span style={{ width: `${ratio * 100}%` }} />
          </div>
          <div className="summary-row summary-gap">
            <span>
              <Icon name={gap > 0 ? "coins" : "smile"} size={22} />
              {gap > 0 ? t.stillNeed : t.enough}
            </span>
            {gap > 0 && <strong>{formatMoney(gap, language)}</strong>}
          </div>
        </div>
        {error && (
          <p className="error-message" role="alert">
            {t.saveError}
          </p>
        )}
        <div className="editor-actions">
          {budget && (
            <button
              type="button"
              className="icon-button danger"
              onClick={removeBudget}
              disabled={saving}
              aria-label={t.deletePlan}
            >
              <Icon name="trash" size={22} />
            </button>
          )}
          <button
            type="button"
            className="button button-secondary"
            onClick={close}
            disabled={saving}
          >
            <Icon name="close" size={20} />
            {t.cancel}
          </button>
          <button type="submit" className="button button-primary" disabled={saving}>
            <Icon name="check" size={22} stroke={2.6} />
            {saving ? t.saving : t.save}
          </button>
        </div>
      </form>
    </dialog>
  );
}
