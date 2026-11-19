import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Icon } from "./Icon";
import type { Text } from "../lib/copy";

/** Sign in with an existing Django account (JWT). No sign-up in the app yet. */
export function LoginDialog({
  t,
  onClose,
  onLogin,
}: {
  t: Text;
  onClose: () => void;
  onLogin: (username: string, password: string) => Promise<void>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    return () => {
      dialog?.close();
      previousFocus?.focus();
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(false);
    try {
      await onLogin(username.trim(), password);
    } catch {
      setError(true);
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
          <h2 id="login-title">{t.signIn}</h2>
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
        <fieldset disabled={busy} className="login-fields">
          <label className="note-field">
            <Icon name="people" size={20} />
            <span className="sr-only">{t.username}</span>
            <input
              required
              autoComplete="username"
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
              autoComplete="current-password"
              placeholder={t.password}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
        </fieldset>
        {error && (
          <p className="error-message" role="alert">
            {t.signInError}
          </p>
        )}
        <div className="editor-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={onClose}
            disabled={busy}
          >
            {t.cancel}
          </button>
          <button type="submit" className="button button-primary" disabled={busy}>
            <Icon name="check" size={22} stroke={2.6} />
            {busy ? t.loading : t.signIn}
          </button>
        </div>
      </form>
    </dialog>
  );
}
