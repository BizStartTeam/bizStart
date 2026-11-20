import { useMemo } from "react";
import type { Entry, Scenario } from "../lib/db";
import type { Language } from "../lib/copy";
import { kes, planCopy } from "../lib/planCopy";
import {
  TRADING_DAYS_PER_MONTH,
  monthlyBaseline,
  project,
  signed,
  verdict,
} from "../lib/scenarioMath";
import "./Plan.css";

/** Small bar-chart icon for the navigation (the shared Icon set has none). */
export function PlanIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 20h16" />
      <path d="M7 16v-3" />
      <path d="M12 16V9" />
      <path d="M17 16V5" />
    </svg>
  );
}

type Props = {
  language: Language;
  entries: Entry[];
  scenarios: Scenario[];
  loading: boolean;
  onEdit: (scenario: Scenario | "new") => void;
  onBusiness: () => void;
};

export function PlanPage({ language, entries, scenarios, loading, onEdit, onBusiness }: Props) {
  const text = planCopy[language];
  const base = useMemo(() => monthlyBaseline(entries), [entries]);

  if (loading) return <section className="plan-page" aria-busy="true" />;

  return (
    <section className="plan-page" aria-labelledby="plan-title">
      <h1 id="plan-title">{text.title}</h1>
      <p className="plan-intro">{text.intro}</p>

      {base ? (
        <div className="plan-now">
          <h2>{text.nowTitle}</h2>
          <dl>
            <div>
              <dt>{text.sales}</dt>
              <dd>{kes(language, base.revenue)}</dd>
            </div>
            <div>
              <dt>{text.costs}</dt>
              <dd>{kes(language, base.costs)}</dd>
            </div>
            <div className="plan-profit">
              <dt>{text.profit}</dt>
              <dd>{kes(language, base.profit)}</dd>
            </div>
          </dl>
          <p className="plan-basis">{text.basis(base.days, TRADING_DAYS_PER_MONTH)}</p>
        </div>
      ) : (
        <div className="plan-notice">
          <p>{text.noData}</p>
          <button type="button" className="plan-primary" onClick={onBusiness}>
            {text.goBusiness}
          </button>
        </div>
      )}

      {scenarios.length > 0 && (
        <ul className="plan-list">
          {scenarios.map((scenario) => {
            const result = base ? project(base, scenario) : null;
            const tone = result && base ? verdict(result.profit, base.profit) : "same";
            return (
              <li key={scenario.id}>
                <button
                  type="button"
                  className={`plan-card tone-${tone}`}
                  onClick={() => onEdit(scenario)}
                >
                  <span className="plan-card-name">{scenario.name}</span>
                  <span className="plan-chips">
                    <span>
                      {text.sales} {signed(scenario.salesChange)}
                    </span>
                    <span>
                      {text.costs} {signed(scenario.costChange)}
                    </span>
                    <span>
                      {text.savings} {scenario.savings}%
                    </span>
                  </span>
                  {result && (
                    <span className="plan-card-result">
                      <strong>{kes(language, result.profit)}</strong> {text.perMonth}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {base && scenarios.length === 0 && <p className="plan-hint">{text.empty}</p>}
      {base && (
        <button type="button" className="plan-add" onClick={() => onEdit("new")}>
          + {text.newScenario}
        </button>
      )}
    </section>
  );
}