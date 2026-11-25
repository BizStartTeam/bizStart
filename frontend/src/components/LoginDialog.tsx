import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Icon } from "./Icon";
import { ApiError } from "../lib/api";
import type { Text } from "../lib/copy";

export type AuthMode = "login" | "register";

/** Log in or create an account (Django JWT). The app also works without one. */
export function LoginDialog({
  t,
  initialMode,
  onClose,
  onSubmit,
}: {
  t: Text;
  initialMode: AuthMode;
  onClose: () => void;
  onSubmit: (mode: AuthMode, username: string, password: string) => Promise<void>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const registering = mode === "register";

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    return () => {
      dialog?.close();
      previousFocus?.focus();
    };
  }, []);

  function switchMode(next: AuthMode) {
    setMode(next);
    setError(null);
    setRepeat("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (registering && password !== repeat) {
      setError(t.passwordMismatch);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(mode, username.trim(), password);
    } catch (problem) {
      const body = problem instanceof ApiError ? problem.body : null;
      const nameTaken =
        registering && typeof body === "object" && body !== null && "username" in body;
      setError(registering ? (nameTaken ? t.usernameTaken : t.registerError) : t.signInError);
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="sheet login-sheet"
      aria-labelledby="login-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <form onSubmit={submit}>
        <div className="sheet-head">
          <h2 id="login-title">{registering ? t.createAccount : t.signIn}</h2>
          <button
            type="button"
            className="icon-button"
            aria-label={t.close}
            onClick={onClose}
            disabled={busy}
          >
            <Icon name="close" size={24} />
          </button>
        </div>

        <div className="auth-tabs" role="group" aria-label={t.account}>
          <button
            type="button"
            aria-pressed={!registering}
            className={!registering ? "active" : ""}
            onClick={() => switchMode("login")}
            disabled={busy}
          >
            {t.signIn}
          </button>
          <button
            type="button"
            aria-pressed={registering}
            className={registering ? "active" : ""}
            onClick={() => switchMode("register")}
            disabled={busy}
          >
            {t.createAccount}
          </button>
        </div>

        <p className="auth-why">{t.accountWhy}</p>

        <fieldset disabled={busy} className="login-fields">
          <label className="note-field">
            <Icon name="people" size={20} />
            <span className="sr-only">{t.username}</span>
            <input
              required
              autoComplete="username"
              autoCapitalize="none"
              placeholder={t.username}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </label>
          <label className="note-field">
            <Icon name="check" size={20} />
            <span className="sr-only">{t.password}</span>
            <input
              required
              type="password"
              autoComplete={registering ? "new-password" : "current-password"}
              placeholder={t.password}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {registering && (
            <label className="note-field">
              <Icon name="check" size={20} />
              <span className="sr-only">{t.passwordAgain}</span>
              <input
                required
                type="password"
                autoComplete="new-password"
                placeholder={t.passwordAgain}
                value={repeat}
                onChange={(event) => setRepeat(event.target.value)}
              />
            </label>
          )}
        </fieldset>
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
        <div className="editor-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={onClose}
            disabled={busy}
          >
            {t.noAccount}
          </button>
          <button type="submit" className="button button-primary" disabled={busy}>
            <Icon name="check" size={22} stroke={2.6} />
            {busy ? t.loading : registering ? t.createAccount : t.signIn}
          </button>
        </div>
      </form>
    </dialog>
  );
}
