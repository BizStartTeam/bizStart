import { useEffect, useState } from "react";
import { Icon, type IconName } from "./components/Icon";
import { BudgetEditor } from "./components/BudgetEditor";
import { db, type Budget } from "./lib/db";
import { copy, type Language } from "./lib/copy";
import { formatMoney, totalBudget } from "./lib/money";
import "./App.css";

type Page = "home" | "guide";

function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const value = localStorage.getItem("bizstart-language");
      return value === "sw" || value === "fr" ? value : "en";
    } catch {
      return "en";
    }
  });
  const [page, setPage] = useState<Page>("home");
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [editing, setEditing] = useState<Budget | "new" | null>(null);
  const [businessType, setBusinessType] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(false);
  const t = copy[language];

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem("bizstart-language", language);
    } catch {
      /* Selection still works without persistent storage. */
    }
  }, [language]);
  useEffect(() => {
    let active = true;
    db.budgets
      .orderBy("updatedAt")
      .reverse()
      .toArray()
      .then((rows) => {
        if (active) setBudgets(rows);
      })
      .catch(() => {
        if (active) setStorageError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function startBudget(type = "") {
    setBusinessType(type);
    setEditing("new");
    setNotice(false);
  }
  async function saveBudget(budget: Budget) {
    await db.budgets.put(budget);
    setBudgets((current) =>
      [budget, ...current.filter((item) => item.id !== budget.id)].sort(
        (a, b) => b.updatedAt - a.updatedAt,
      ),
    );
    setEditing(null);
    setNotice(true);
  }
  async function deleteBudget(id: string) {
    await db.budgets.delete(id);
    setBudgets((current) => current.filter((item) => item.id !== id));
    setEditing(null);
  }
  const navigation: { id: Page; icon: IconName; label: string }[] = [
    { id: "home", icon: "home", label: t.home },
    { id: "guide", icon: "book", label: t.guide },
  ];
  const plans = (
    <section className="plans-section" aria-labelledby="plans-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{t.plansEyebrow}</p>
          <h2 id="plans-title">{t.plans}</h2>
        </div>
        
        {page === "home" && (
          <button
            className="button button-primary button-small"
            onClick={() => startBudget()}
          >
            <Icon name="plus" size={18} />
            {t.newPlan}
          </button>
        )}
      </div>
      {loading ? (
        <p role="status">{t.loading}</p>
      ) : storageError ? (
        <p className="error-message" role="alert">
          {t.storageError}
        </p>
      ) : budgets.length === 0 ? (
        <div className="empty-plans">
          <span className="empty-icon">
            <Icon name="plans" size={28} />
          </span>
          <div>
            <h3>{t.empty}</h3>
            <p>{t.emptyDescription}</p>
          </div>
          <button className="text-button" onClick={() => startBudget()}>
            {t.createFirst}
            <Icon name="arrow" size={18} />
          </button>
        </div>
      ) : (
        <div className="plan-list">
          {budgets.map((budget) => (
            <button
              className="plan-row"
              key={budget.id}
              onClick={() => {
                setEditing(budget);
                setNotice(false);
              }}
            >
              <span className="plan-icon">
                <Icon name="shop" size={23} />
              </span>
              <span className="plan-info">
                <strong>{budget.name}</strong>
                <span>
                  {t.local} · {budget.items.length} {t.items}
                </span>
              </span>
              <span className="plan-amount">
                {formatMoney(totalBudget(budget.items), language)}
                <Icon name="arrow" size={18} />
              </span>
            </button>
          ))}
        </div>
      )}
      <p className="device-note">
        <Icon name="device" size={15} />
        {t.localNotice}
      </p>
    </section>
  );

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        {t.skip}
      </a>
      <aside className="sidebar">
        <a
          className="brand"
          href="#"
          onClick={(event) => {
            event.preventDefault();
          }}
          aria-label="BizStart"
        >
          <span className="brand-symbol">
            <Icon name="sprout" size={26} />
          </span>
          <span>
            biz<span className="brand-light">start</span>
            <span className="brand-dot">.</span>
          </span>
        </a>
        <div className="workspace-label">{t.workspace}</div>
        <nav aria-label={t.workspace}>
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? "active" : ""}`}
              aria-current={page === item.id ? "page" : undefined}
              onClick={() => {
                setPage(item.id);
                setNotice(false);
              }}
            >
              <Icon name={item.icon} size={21} />
              {item.label}
              {page === item.id && <span className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="location">
            <Icon name="pin" size={17} />
            Kakuma, Kenya
          </div>
          <div className="foundation">
            {t.initiative}
            <strong>Unsung Heroes Foundation</strong>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <span className="breadcrumb">{t[page]}</span>
          <div className="topbar-actions">
            <label className="language-picker">
              <Icon name="globe" size={18} />
              <span className="sr-only">{t.language}</span>
              <select
                value={language}
                onChange={(event) =>
                  setLanguage(event.target.value as Language)
                }
              >
                <option value="en">English</option>
                <option value="sw">Kiswahili</option>
                <option value="fr">Français</option>
              </select>
            </label>
            <span className="currency-tag">KES</span>
          </div>
        </header>
        <main id="main-content" className={`main-content ${page}-page`}>
          {notice && (
            <div className="success-notice" role="status">
              <Icon name="check" size={18} />
              {t.saved}
            </div>
          )}
          {page === "home" && (
            <>
              <div className="page-intro">
                <p className="eyebrow">{t.plansEyebrow}</p>
                <h1>{t.plans}</h1>
                <p>{t.plansIntro}</p>
              </div>
              {plans}
            </>
          )}
          {page === "guide" && (
            <>
              <div className="page-intro">
                <p className="eyebrow">{t.howLink}</p>
                <h1>{t.guideTitle}</h1>
                <p>{t.guideIntro}</p>
              </div>
              <div className="guide-list">
                {t.steps.map((step, index) => (
                  <section className="guide-step" key={step.title}>
                    <span className="step-number">0{index + 1}</span>
                    <div>
                      <h2>{step.title}</h2>
                      <p>{step.text}</p>
                      <p>{t.guideDetails[index]}</p>
                    </div>
                  </section>
                ))}
              </div>
              <div className="guide-tip">
                <Icon name="sprout" size={25} />
                <div>
                  <h3>{t.tip}</h3>
                  <p>{t.tipText}</p>
                </div>
              </div>
              <button
                className="button button-primary"
                onClick={() => startBudget()}
              >
                {t.create}
                <Icon name="arrow" size={19} />
              </button>
            </>
          )}
          <footer className="page-footer">
            <span>{t.footer}</span>
            <span>{t.currency}</span>
          </footer>
        </main>
      </div>
      <nav className="mobile-nav" aria-label={t.workspace}>
        {navigation.map((item) => (
          <button
            key={item.id}
            className={page === item.id ? "active" : ""}
            aria-current={page === item.id ? "page" : undefined}
            onClick={() => {
              setPage(item.id);
              setNotice(false);
            }}
          >
            <Icon name={item.icon} size={21} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      {editing && (
        <BudgetEditor
          budget={editing === "new" ? undefined : editing}
          businessType={businessType}
          language={language}
          onClose={() => setEditing(null)}
          onSave={saveBudget}
          onDelete={deleteBudget}
        />
      )}
    </div>
  );
}
export default App;
