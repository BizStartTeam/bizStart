/** Thin fetch wrapper for the Django REST API with JWT (simplejwt) auth. */

const API_URL = (import.meta.env.VITE_API_URL ?? "/api").replace(/\/$/, "");
// Storage keys keep the old "bizstart" prefix so existing users stay signed in.
const TOKENS_KEY = "bizstart-tokens";
const USER_KEY = "bizstart-user";

type Tokens = { access: string; refresh: string };

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, body: unknown) {
    super(`API error ${status}`);
    this.status = status;
    this.body = body;
  }
}

function readTokens(): Tokens | null {
  try {
    const raw = localStorage.getItem(TOKENS_KEY);
    return raw ? (JSON.parse(raw) as Tokens) : null;
  } catch {
    return null;
  }
}
function writeTokens(tokens: Tokens | null) {
  try {
    if (tokens) localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
    else localStorage.removeItem(TOKENS_KEY);
  } catch {
    /* Storage blocked – user will need to log in again next time. */
  }
}

function writeUser(username: string | null) {
  try {
    if (username) localStorage.setItem(USER_KEY, username);
    else localStorage.removeItem(USER_KEY);
  } catch {
    /* Storage blocked – the name just won't be shown. */
  }
}

export function isLoggedIn(): boolean {
  return readTokens() !== null;
}

/** Name of the signed-in user, if known. */
export function currentUser(): string | null {
  if (!isLoggedIn()) return null;
  try {
    return localStorage.getItem(USER_KEY);
  } catch {
    return null;
  }
}

async function requestTokens(path: string, username: string, password: string) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!response.ok) throw new ApiError(response.status, await safeJson(response));
  writeTokens((await response.json()) as Tokens);
  writeUser(username);
}

export function login(username: string, password: string): Promise<void> {
  return requestTokens("/token/", username, password);
}

/** Create a new account; the server answers with tokens, so the user is signed in. */
export function register(username: string, password: string): Promise<void> {
  return requestTokens("/auth/register/", username, password);
}

export function logout() {
  writeTokens(null);
  writeUser(null);
}

async function refreshAccess(): Promise<boolean> {
  const tokens = readTokens();
  if (!tokens) return false;
  const response = await fetch(`${API_URL}/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh: tokens.refresh }),
  });
  if (!response.ok) {
    writeTokens(null);
    return false;
  }
  const { access } = (await response.json()) as { access: string };
  writeTokens({ ...tokens, access });
  return true;
}

async function safeJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/** Authenticated request. Refreshes the access token once on 401. */
export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const send = () => {
    const tokens = readTokens();
    return fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...(tokens ? { Authorization: `Bearer ${tokens.access}` } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  };
  let response = await send();
  if (response.status === 401 && (await refreshAccess())) {
    response = await send();
  }
  if (!response.ok) throw new ApiError(response.status, await safeJson(response));
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
