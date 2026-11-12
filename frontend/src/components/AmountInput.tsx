import { quickAmounts } from "../lib/catalog";
import { availableCents } from "../lib/money";

/** Big number field plus colourful "banknote" buttons that add to it. */
export function AmountInput({
  value,
  onChange,
  label,
  clearLabel,
  id,
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  clearLabel: string;
  id: string;
  autoFocus?: boolean;
}) {
  function add(amount: number) {
    const cents = (value ? availableCents(value) : 0) + amount * 100;
    onChange(String(Math.min(cents, 1_000_000_000) / 100));
  }
  return (
    <div className="amount-input">
      <div className="amount-field">
        <input
          id={id}
          aria-label={label}
          required
          type="number"
          inputMode="decimal"
          min="0.01"
          max="10000000"
          step="0.01"
          placeholder="0"
          autoFocus={autoFocus}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <span className="amount-currency">KES</span>
      </div>
      <div className="banknotes">
        {quickAmounts.map((note) => (
          <button
            type="button"
            key={note.value}
            className={`banknote tone-${note.tone}`}
            onClick={() => add(note.value)}
          >
            +{note.value}
          </button>
        ))}
        <button
          type="button"
          className="banknote banknote-clear"
          onClick={() => onChange("")}
          aria-label={clearLabel}
        >
          0
        </button>
      </div>
    </div>
  );
}
