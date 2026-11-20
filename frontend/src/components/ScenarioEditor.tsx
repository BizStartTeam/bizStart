import { useEffect, useState } from "react";
import type { Scenario } from "../lib/db";
import type { Language } from "../lib/copy";
import { kes, planCopy } from "../lib/planCopy";
import {
  type Baseline,
  limits,
  newScenarioId,
  project,
  signed,
  verdict,
} from "../lib/scenarioMath";
import "./Plan.css";

type StepperProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  less: string;
  more: string;
  format: (value: number) => string;
  onChange: (value: number) => void;
};

/** Big − / + buttons, like the quantity stepper in the budget form. */
function Stepper({ label, value, min, max, less, more, format, onChange }: StepperProps) {
  const step = limits.step;
  return (
    <div className="plan-field" role="group" aria-label={label}>
      <span className="plan-field-label">{label}</span>
      <div className="plan-stepper">
        <button
          type="button"
          aria-label={`${label}: ${less}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
        >
          −
        </button>
        <output aria-live="polite">{format(value)}</output>
        <button
          type="button"
          aria-label={`${label}: ${more}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
        >
          +
        </button>
      </div>
    </div>
  );
}

type Props = {
  /** Undefined = creating a new one. */
  scenario?: Scenario;
  /** Business a new scenario is attached to (the newest budget), if any. */
  budgetId?: string;
  /** Number of scenarios so far, for the automatic name. */
  count: number;
  base: Baseline | null;
  language: Language;
  onClose: () => void;
  onSave: (scenario: Scenario) => void;
  onDelete: (id: string) => void;
};

export function ScenarioEditor({
  scenario,
  budgetId,
  count,
  base,
  language,
  onClose,
  onSave,
  onDelete,
}: Props) {
  const text = planCopy[language];
  const [name, setName] = useState(scenario?.name ?? "");
  const [salesChange, setSalesChange] = useState(scenario?.salesChange ?? -20);
  const [costChange, setCostChange] = useState(scenario?.costChange ?? 0);
  const [savings, setSavings] = useState(scenario?.savings ?? 10);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const result = base ? project(base, { salesChange, costChange, savings }) : null;
  const mood = result && base ? verdict(result.profit, base.profit) : null;

  function submit() {
    onSave({
      id: scenario?.id ?? newScenarioId(),
      budgetId: scenario?.budgetId ?? budgetId,
      name: name.trim() || `${text.defaultName} ${count + 1}`,
      salesChange,
      costChange,
      savings,
      updatedAt: Date.now(),
    });
  }

  return (
    <div
      className="plan-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="plan-dialog" role="dialog" aria-modal="true" aria-labelledby="plan-dialog-title">
        <h2 id="plan-dialog-title">{scenario ? text.editTitle : text.createTitle}</h2>

        <input
          className="plan-name"
          value={name}
          maxLength={100}
          placeholder={text.namePlaceholder}
          aria-label={text.namePlaceholder}
          autoFocus={!scenario}
          onChange={(event) => setName(event.target.value)}
        />

        <Stepper
          label={text.salesChange}
          value={salesChange}
          min={limits.salesChange.min}
          max={limits.salesChange.max}
          less={text.less}
          more={text.more}
          format={signed}
          onChange={setSalesChange}
        />
        <Stepper
          label={text.costChange}
          value={costChange}
          min={limits.costChange.min}
          max={limits.costChange.max}
          less={text.less}
          more={text.more}
          format={signed}
          onChange={setCostChange}
        />
        <Stepper
          label={text.saveRate}
          value={savings}
          min={limits.savings.min}
          max={limits.savings.max}
          less={text.less}
          more={text.more}
          format={(value) => `${value}%`}
          onChange={setSavings}
        />

        {result && mood && (
          <div className={`plan-result tone-${mood}`}>
            <p className="plan-result-label">{text.result}</p>
            <p className="plan-result-amount">{kes(language, result.profit)}</p>
            <p className="plan-result-note">{text[mood]}</p>
            <dl>
              <div>
                <dt>{text.sales}</dt>
                <dd>{kes(language, result.revenue)}</dd>
              </div>
              <div>
                <dt>{text.costs}</dt>
                <dd>{kes(language, result.costs)}</dd>
              </div>
              <div>
                <dt>{text.savings}</dt>
                <dd>{kes(language, result.savings)}</dd>
              </div>
            </dl>
          </div>
        )}

        <div className="plan-actions">
          {scenario && (
            <button
              type="button"
              className="plan-danger"
              onClick={() => (confirming ? onDelete(scenario.id) : setConfirming(true))}
            >
              {confirming ? text.removeAgain : text.remove}
            </button>
          )}
          <button type="button" className="plan-secondary" onClick={onClose}>
            {text.cancel}
          </button>
          <button type="button" className="plan-primary" onClick={submit}>
            {text.save}
          </button>
        </div>
      </div>
    </div>
  );
}