import { useEffect, useState } from "react";
import { Icon, type IconName } from "./components/Icon";
import { BudgetEditor } from "./components/BudgetEditor";
import { EntryDialog } from "./components/EntryDialog";
import { Welcome } from "./components/Welcome";
import { BusinessPage } from "./components/BusinessPage";
import { IdeaPage } from "./components/IdeaPage";
import { GuidePage } from "./components/GuidePage";
import { LoginDialog } from "./components/LoginDialog";
import { db, type Budget, type Entry } from "./lib/db";
import { isLoggedIn, login, logout } from "./lib/api";
import {
  pushBusiness,
  removeBusiness,
  stamp,
  syncBudgets,
} from "./lib/businesses";
import { copy, type Language } from "./lib/copy";
import type { BusinessTypeId } from "./lib/catalog";
import "./App.css";

type Page = "home" | "business" | "idea" | "guide";

const languages: { id: Language; short: string; name: string }[] = [
  { id: "en", short: "EN", name: "English" },
  { id: "sw", short: "SW", name: "Kiswahili" },
  { id: "fr", short: "FR", name: "Français" },
];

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
  const [entries, setEntries] = useState<Entry[]>([]);
  const [editing, setEditing] = useState<Budget | "new" | null>(null);
  const [newKind, setNewKind] = useState<BusinessTypeId>("other");
  const [adding, setAdding] = useState<Entry["kind"] | null>(null);
  const [storageError, setStorageError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(false);
  const [loggedIn, setLoggedIn] = useState(isLoggedIn);
  const [signingIn, setSigningIn] = useState(false);
  const t = copy[language];

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem("bizstart-language", language);
    } catch {
      /* Storage blocked – language just won't be remembered. */
    }
  }, [language]);

  useEffect(() => {
    let active = true;
    Promise.all([
      db.budgets.orderBy("updatedAt").reverse().toArray(),
      db.entries.orderBy("createdAt").reverse().toArray(),
    ])
      .then(([budgetRows, entryRows]) => {
        if (!active) return;
        setBudgets(budgetRows);
        setEntries(entryRows);
        if (isLoggedIn()) void syncWithServer(budgetRows);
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

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(false), 2500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  /** Pull businesses from Django, push local-only/newer ones; cache result in Dexie. */
  async function syncWithServer(local: Budget[]) {
    try {
      const merged = await syncBudgets(local);
      await db.budgets.bulkPut(merged);
      setBudgets(merged);
    } catch {
      // Offline or server down – keep working from the local copy.
      setLoggedIn(isLoggedIn());
    }
  }
  async function signIn(username: string, password: string) {
    await login(username, password);
    setLoggedIn(true);
    setSigningIn(false);
    await syncWithServer(budgets);
  }
  function signOut() {
    logout();
    setLoggedIn(false);
  }

  function go(next: Page) {
    setPage(next);
    setNotice(false);
    window.scrollTo({ top: 0 });
  }
  async function saveBudget(budget: Budget) {
    await db.budgets.put(budget);
    if (loggedIn) {
      try {
        budget = stamp(budget, await pushBusiness(budget));
        await db.budgets.put(budget);
      } catch {
        // Saved locally; it will be uploaded on the next sync.
      }
    }
    setBudgets((current) =>
      [budget, ...current.filter((item) => item.id !== budget.id)].sort(
        (a, b) => b.updatedAt - a.updatedAt,
      ),
    );
    setEditing(null);
    setNotice(true);
  }
  async function deleteBudget(id: string) {
    if (loggedIn) await removeBusiness(id);
    await db.budgets.delete(id);
    setBudgets((current) => current.filter((item) => item.id !== id));
    setEditing(null);
  }
  async function saveEntry(entry: Entry) {
    await db.entries.put(entry);
    setEntries((current) => [entry, ...current]);
    setAdding(null);
    setNotice(true);
  }
  async function deleteEntry(id: string) {
    try {
      await db.entries.delete(id);
      setEntries((current) => current.filter((item) => item.id !== id));
    } catch {
      setStorageError(true);
    }
  }

  const navigation: { id: Page; icon: IconName; label: string }[] = [
    { id: "home", icon: "home", label: t.home },
    { id: "business", icon: "shop", label: t.business },
    { id: "idea", icon: "bulb", label: t.idea },
    { id: "guide", icon: "book", label: t.guide },
  ];
  const navButtons = navigation.map((item) => (
    <button
      key={item.id}
      className={`nav-${item.id} ${page === item.id ? "active" : ""}`}
      aria-current={page === item.id ? "page" : undefined}
      onClick={() => go(item.id)}
    >
      <span className="nav-icon">
        <Icon name={item.icon} size={24} />
      </span>
      <span className="nav-label">{item.label}</span>
    </button>
  ));

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        {t.skip}
      </a>
      <header className="topbar">
        <button className="brand" onClick={() => go("home")} aria-label="BizStart">
          <img src="/brand.svg" alt="" width="44" height="44" />
          <span className="brand-name">
            <span className="b1">Biz</span>
            <span className="b2">Start</span>
          </span>
        </button>
        <nav className="top-nav" aria-label="BizStart">
          {navButtons}
        </nav>
        <div className="language-switch" role="group" aria-label={t.language}>
          <Icon name="globe" size={18} />
          {languages.map((item) => (
            <button
              key={item.id}
              lang={item.id}
              aria-label={item.name}
              aria-pressed={language === item.id}
              className={language === item.id ? "active" : ""}
              onClick={() => setLanguage(item.id)}
            >
              {item.short}
            </button>
          ))}
        </div>
      </header>

      <main id="main-content" className={`main-content page-${page}`}>
        {storageError && page !== "idea" && (
          <p className="error-message" role="alert">
            {t.storageError}
          </p>
        )}
        {page === "home" && (
          <Welcome
            t={t}
            language={language}
            onBusiness={() => go("business")}
            onIdea={() => go("idea")}
          />
        )}
        {page === "business" && (
          <BusinessPage
            t={t}
            language={language}
            entries={entries}
            loading={loading}
            onAdd={(kind) => setAdding(kind)}
            onDelete={deleteEntry}
          />
        )}
        {page === "idea" && (
          <IdeaPage
            t={t}
            language={language}
            budgets={budgets}
            loading={loading}
            storageError={storageError}
            onStart={(kind) => {
              setNewKind(kind);
              setEditing("new");
            }}
            onOpen={(budget) => setEditing(budget)}
            loggedIn={loggedIn}
            onSignIn={() => setSigningIn(true)}
            onSignOut={signOut}
          />
        )}
        {page === "guide" && (
          <GuidePage
            t={t}
            language={language}
            onBusiness={() => go("business")}
            onIdea={() => go("idea")}
          />
        )}
        <footer className="page-footer">
          <span className="footer-dots" aria-hidden="true">
            <i /><i /><i /><i />
          </span>
        </footer>
      </main>

      <nav className="bottom-nav" aria-label="BizStart">
        {navButtons}
      </nav>

      {notice && (
        <div className="toast" role="status">
          <Icon name="check" size={22} stroke={3} />
          {t.saved}
        </div>
      )}
      {adding && (
        <EntryDialog
          kind={adding}
          t={t}
          language={language}
          onClose={() => setAdding(null)}
          onSave={saveEntry}
        />
      )}
      {signingIn && (
        <LoginDialog
          t={t}
          onClose={() => setSigningIn(false)}
          onLogin={signIn}
        />
      )}
      {editing && (
        <BudgetEditor
          budget={editing === "new" ? undefined : editing}
          kind={newKind}
          t={t}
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
