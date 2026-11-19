import { Icon, IconTile } from "./Icon";
import { Say } from "./Say";
import { businessTypeInfo, businessTypes, type BusinessTypeId } from "../lib/catalog";
import type { Language, Text } from "../lib/copy";
import type { Budget } from "../lib/db";
import { availableCents, formatMoney, totalBudget } from "../lib/money";

/** Start-up planning: pick a business picture, then see saved plans. */
export function IdeaPage({
  t,
  language,
  budgets,
  loading,
  storageError,
  onStart,
  onOpen,
  loggedIn,
  onSignIn,
  onSignOut,
}: {
  t: Text;
  language: Language;
  budgets: Budget[];
  loading: boolean;
  storageError: boolean;
  onStart: (kind: BusinessTypeId) => void;
  onOpen: (budget: Budget) => void;
  loggedIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}) {
  return (
    <div className="idea-page">
      <div className="page-title">
        <IconTile name="bulb" tone="green" size="lg" />
        <h1>{t.idea}</h1>
      </div>

      <section className="panel" aria-labelledby="types-title">
        <div className="panel-head">
          <h2 id="types-title">{t.pickType}</h2>
          <Say text={t.pickType} language={language} label={t.listen} />
        </div>
        <div className="type-grid">
          {businessTypes.map((type) => (
            <button
              key={type.id}
              className={`type-card tone-soft-${type.tone}`}
              onClick={() => onStart(type.id)}
            >
              <IconTile name={type.icon} tone={type.tone} size="lg" />
              <span>{t.types[type.id]}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel" aria-labelledby="plans-title">
        <div className="panel-head">
          <h2 id="plans-title">{t.myPlans}</h2>
        </div>
        {loading ? (
          <p role="status">{t.loading}</p>
        ) : storageError ? (
          <p className="error-message" role="alert">
            {t.storageError}
          </p>
        ) : budgets.length === 0 ? (
          <div className="empty-state">
            <IconTile name="sprout" tone="green" size="md" />
            <p>{t.noPlans}</p>
          </div>
        ) : (
          <div className="plan-list">
            {budgets.map((budget) => {
              const info = businessTypeInfo(budget.kind);
              const total = totalBudget(budget.items);
              const have = availableCents(budget.available);
              const ratio = total > 0 ? Math.min(1, have / total) : 1;
              const ready = have >= total;
              return (
                <button
                  className="plan-card"
                  key={budget.id}
                  onClick={() => onOpen(budget)}
                >
                  <IconTile name={info.icon} tone={info.tone} size="lg" />
                  <span className="plan-body">
                    <strong>{budget.name}</strong>
                    <span className="plan-meter" aria-hidden="true">
                      <span
                        className={ready ? "meter-ready" : ""}
                        style={{ width: `${ratio * 100}%` }}
                      />
                    </span>
                    <span className="plan-numbers">
                      <span>
                        <Icon name="wallet" size={16} />
                        {formatMoney(have, language)}
                      </span>
                      <span>
                        <Icon name="tag" size={16} />
                        {formatMoney(total, language)}
                      </span>
                    </span>
                  </span>
                  <span className={`plan-status ${ready ? "status-ready" : ""}`} aria-hidden="true">
                    <Icon name={ready ? "check" : "arrow"} size={22} stroke={2.6} />
                  </span>
                </button>
              );
            })}
          </div>
        )}
        <div className="account-row">
          <p className="device-note">
            <Icon name="device" size={16} />
            {loggedIn ? t.savedOnline : t.savedHere}
          </p>
          <button
            type="button"
            className="link-button"
            onClick={loggedIn ? onSignOut : onSignIn}
          >
            {loggedIn ? t.signOut : t.signIn}
          </button>
        </div>
      </section>
    </div>
  );
}
