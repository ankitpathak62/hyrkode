const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

function getOrCreateLearnerKey(): string {
  if (typeof window === 'undefined') return 'guest-default';
  const storageKey = 'pf_learner_key';
  let existing = window.localStorage.getItem(storageKey);
  if (!existing || !/^[a-zA-Z0-9_-]{6,80}$/.test(existing)) {
    existing =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `guest_${Date.now()}`;
    window.localStorage.setItem(storageKey, existing);
  }
  return existing;
}

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

let inflightRefresh: Promise<boolean> | null = null;

async function attemptTokenRefresh(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!inflightRefresh) {
    inflightRefresh = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        inflightRefresh = null;
      });
  }
  return inflightRefresh;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  retryOnUnauthorized = true,
): Promise<T> {
  const learnerKey = getOrCreateLearnerKey();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-Learner-Key': learnerKey,
      ...(init.headers ?? {}),
    },
  });

  if (
    response.status === 401 &&
    retryOnUnauthorized &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/register') &&
    !path.startsWith('/auth/refresh') &&
    !path.startsWith('/auth/logout')
  ) {
    const refreshed = await attemptTokenRefresh();
    if (refreshed) {
      return apiFetch<T>(path, init, false);
    }
  }

  if (!response.ok) {
    let code = 'API_ERROR';
    let message = `Request failed with status ${response.status}`;
    try {
      const payload = (await response.json()) as {
        error?: { code?: string; message?: string };
        message?: string;
      };
      if (payload.error?.code) code = payload.error.code;
      if (payload.error?.message) message = payload.error.message;
      else if (typeof payload.message === 'string') message = payload.message;
    } catch {
      // Preserve generic HTTP status message when error body is not JSON
    }
    throw new ApiClientError(response.status, code, message);
  }

  return (await response.json()) as T;
}
