import type { MediaFileItem } from './types';

export class ApiError extends Error {
  status: number;
  data: Record<string, unknown>;

  constructor(message: string, status: number, data: Record<string, unknown> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const SESSION_TOKEN_STORAGE_KEY = 'sa_admin_bearer_token';
let inMemorySessionToken: string | null = null;

export function getSessionToken(): string | null {
  if (inMemorySessionToken) return inMemorySessionToken;
  try {
    const saved = sessionStorage.getItem(SESSION_TOKEN_STORAGE_KEY);
    if (saved) {
      inMemorySessionToken = saved;
      return saved;
    }
  } catch {
    // ignore storage access errors
  }
  return null;
}

export function setSessionToken(token: string | null): void {
  inMemorySessionToken = token || null;
  try {
    if (token) {
      sessionStorage.setItem(SESSION_TOKEN_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(SESSION_TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage access errors
  }
}

export async function apiRequest<T = Record<string, unknown>>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof ArrayBuffer) && !(options.body instanceof Uint8Array) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = getSessionToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include'
  });

  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    json = {};
  }

  if (!res.ok) {
    if (res.status === 401 && url.startsWith('/api/admin')) {
      setSessionToken(null);
    }
    const msg = typeof json.error === 'string' && json.error ? json.error : `Request failed (${res.status})`;
    throw new ApiError(msg, res.status, json);
  }

  return json as T;
}

export async function uploadMediaFile(
  file: File,
  folder = 'general',
  altText = '',
  replaceId = 0
): Promise<MediaFileItem & { ok: boolean }> {
  const buf = await file.arrayBuffer();
  const token = getSessionToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/octet-stream',
    'x-filename': file.name,
    'x-folder': folder,
    'x-alt-text': altText || file.name.replace(/\.[^.]+$/, '')
  };
  if (replaceId > 0) {
    headers['x-replace-id'] = String(replaceId);
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch('/api/admin/media/upload', {
    method: 'POST',
    credentials: 'include',
    headers,
    body: buf
  });

  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    if (res.status === 401) {
      setSessionToken(null);
    }
    const msg = typeof json.error === 'string' && json.error ? json.error : `Upload failed (${res.status})`;
    throw new ApiError(msg, res.status, json);
  }
  return json as unknown as MediaFileItem & { ok: boolean };
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return 'Asset';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
