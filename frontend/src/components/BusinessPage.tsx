import { useMemo, useState } from "react";
import { Icon, IconTile } from "./Icon";
import { Say } from "./Say";
import { categoryInfo } from "../lib/catalog";
import type { Language, Text } from "../lib/copy";
import type { Entry } from "../lib/db";
import { availableCents, formatMoney } from "../lib/money";

type Period = "today" | "week" | "month";
const periods: { id: Period; days: number; badge: string }[] = [
  { id: "today", days: 1, badge: "1" },
  { id: "week", days: 7, badge: "7" },
  { id: "month", days: 30, badge: "30" },
];

function periodStart(period: Period): number {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const days = periods.find((p) => p.id === period)!.days;
  start.setDate(start.getDate() - (days - 1));
  return start.getTime();
}

/** Cost control for people who already run a business. */
export function BusinessPage({
  t,
  language,
  entries,
  loading,
  onAdd,
  onDelete,
}: {
  t: Text;
  language: Language;
  entries: Entry[];
  loading: boolean;
  onAdd: (kind: Entry["kind"], category?: string) => void;
  onDelete: (id: string) => void;
}) {
  const [period, setPeriod] = useState<Period>("today");

  const stats = useMemo(() => {
    const from = periodStart(period);
    const visible = entries.filter((entry) => entry.createdAt >= from);
    let moneyIn = 0;
    let moneyOut = 0;
    const byCategory = new Map<string, number>();
    for (const entry of visible) {
      const cents = availableCents(entry.amount);
      if (entry.kind === "in") moneyIn += cents;
      else {
        moneyOut += cents;
        byCategory.set(entry.category, (byCategory.get(entry.category) ?? 0) + cents);
      }
    }
    const costs = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);
    return { visible, moneyIn, moneyOut, costs };
  }, [entries, period]);

  const result = stats.moneyIn - stats.moneyOut;
  const happy = result >= 0;
  const biggest = Math.max(stats.moneyIn, stats.moneyOut, 1);
  const maxCost = stats.costs[0]?.[1] ?? 1;
  const dateFormat = new Intl.DateTimeFormat(
    language === "sw" ? "sw-KE" : language === "fr" ? "fr-FR" : "en-KE",
    period === "today"
      ? { hour: "2-digit", minute: "2-digit" }
      : { day: "numeric", month: "short" },
  );
  const summarySpeech = `${t.moneyIn}: ${formatMoney(stats.moneyIn, language)}. ${t.moneyOut}: ${formatMoney(stats.moneyOut, language)}. ${happy ? t.leftOver : t.loss}: ${formatMoney(Math.abs(result), language)}.`;

  return (
    <div className="business-page">
      <div className="page-title">
        <IconTile name="shop" tone="orange" size="lg" />
        <h1>{t.business}</h1>
      </div>

      <div className="period-tabs" role="tablist" aria-label={t.business}>
        {periods.map((item) => (
          <button
            key={item.id}
            role="tab"
            aria-selected={period === item.id}
            className={period === item.id ? "active" : ""}
            onClick={() => setPeriod(item.id)}
          >
            <span className="period-badge" aria-hidden="true">
              <Icon name={item.id === "today" ? "sun" : "calendar"} size={18} />
              {item.id !== "today" && <b>{item.badge}</b>}
            </span>
            {t[item.id]}
          </button>
        ))}
      </div>

      <section className={`result-card ${happy ? "result-good" : "result-bad"}`} aria-live="polite">
        <div className="result-face" aria-hidden="true">
          <Icon name={happy ? "smile" : "sad"} size={64} stroke={1.8} />
        </div>
        <div className="result-main">
          <span>{happy ? t.leftOver : t.loss}</span>
          <strong>{formatMoney(Math.abs(result), language)}</strong>
        </div>
        <Say text={summarySpeech} language={language} label={t.listen} light />
        <div className="flow-bars">
          <div className="flow-row">
            <span className="flow-sign sign-in" aria-hidden="true">
              <Icon name="plus" size={18} stroke={3} />
            </span>
            <span className="sr-only">{t.moneyIn}</span>
            <span className="flow-track">
              <span
                className="flow-fill fill-in"
                style={{ width: `${(stats.moneyIn / biggest) * 100}%` }}
              />
            </span>
            <span className="flow-value">{formatMoney(stats.moneyIn, language)}</span>
          </div>
          <div className="flow-row">
            <span className="flow-sign sign-out" aria-hidden="true">
              <Icon name="minus" size={18} stroke={3} />
            </span>
            <span className="sr-only">{t.moneyOut}</span>
            <span className="flow-track">
              <span
                className="flow-fill fill-out"
                style={{ width: `${(stats.moneyOut / biggest) * 100}%` }}
              />
            </span>
            <span className="flow-value">{formatMoney(stats.moneyOut, language)}</span>
          </div>
        </div>
      </section>

      <div className="add-buttons">
        <button className="add-button add-in" onClick={() => onAdd("in")}>
          <span className="add-circle" aria-hidden="true">
            <Icon name="plus" size={44} stroke={3.2} />
          </span>
          <span className="add-label">
            <Icon name="coins" size={22} />
            {t.addSale}
          </span>
        </button>
        <button className="add-button add-out" onClick={() => onAdd("out")}>
          <span className="add-circle" aria-hidden="true">
            <Icon name="minus" size={44} stroke={3.2} />
          </span>
          <span className="add-label">
            <Icon name="wallet" size={22} />
            {t.addCost}
          </span>
        </button>
        <button className="add-button add-stock" onClick={() => onAdd("out", "stock")}>
          <span className="add-circle" aria-hidden="true">
            <Icon name="box" size={34} stroke={2.4} />
          </span>
          <span className="add-label">
            <Icon name="plus" size={22} stroke={3} />
            {t.addStock}
          </span>
        </button>
      </div>

      {stats.costs.length > 0 && (
        <section className="panel" aria-labelledby="costs-title">
          <div className="panel-head">
            <h2 id="costs-title">{t.whereMoneyGoes}</h2>
            <Say
              text={`${t.whereMoneyGoes}. ${stats.costs
                .map(([id, cents]) => `${t.categories[id as keyof Text["categories"]] ?? id}: ${formatMoney(cents, language)}`)
                .join(". ")}`}
              language={language}
              label={t.listen}
            />
          </div>
          <ul className="cost-bars">
            {stats.costs.map(([id, cents]) => {
              const info = categoryInfo(id);
              return (
                <li key={id}>
                  <IconTile name={info.icon} tone={info.tone} size="md" />
                  <div className="cost-bar-body">
                    <span className="cost-bar-label">
                      {t.categories[info.id]}
                      <b>{formatMoney(cents, language)}</b>
                    </span>
                    <span className="flow-track">
                      <span
                        className={`flow-fill bg-${info.tone}`}
                        style={{ width: `${(cents / maxCost) * 100}%` }}
                      />
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="panel" aria-labelledby="latest-title">
        <div className="panel-head">
          <h2 id="latest-title">{t.latest}</h2>
        </div>
        {loading ? (
          <p role="status">{t.loading}</p>
        ) : stats.visible.length === 0 ? (
          <div className="empty-state">
            <span className="empty-signs" aria-hidden="true">
              <span className="flow-sign sign-in"><Icon name="plus" size={20} stroke={3} /></span>
              <span className="flow-sign sign-out"><Icon name="minus" size={20} stroke={3} /></span>
            </span>
            <p>{t.noEntries}</p>
          </div>
        ) : (
          <ul className="entry-list">
            {stats.visible.slice(0, 40).map((entry) => {
              const info = categoryInfo(entry.category);
              const name = t.categories[info.id];
              return (
                <li key={entry.id} className={`entry-row entry-${entry.kind}`}>
                  <IconTile name={info.icon} tone={info.tone} size="md" />
                  <span className="entry-info">
                    <strong>{entry.note || name}</strong>
                    <span>
                      {entry.note ? `${name} · ` : ""}
                      {dateFormat.format(entry.createdAt)}
                    </span>
                  </span>
                  <span className="entry-amount">
                    {entry.kind === "in" ? "+" : "−"}
                    {formatMoney(availableCents(entry.amount), language)}
                  </span>
                  <button
                    className="icon-button small"
                    aria-label={`${t.remove}: ${name}`}
                    onClick={() => {
                      if (window.confirm(t.deleteEntryConfirm)) onDelete(entry.id);
                    }}
                  >
                    <Icon name="trash" size={18} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="device-note">
          <Icon name="device" size={16} />
          {t.savedHere}
        </p>
      </section>
    </div>
  );
}
