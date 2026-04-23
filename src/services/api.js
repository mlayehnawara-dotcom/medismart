/**
 * MediSmart — API Service Layer
 * Centralise tous les appels HTTP (Axios / Fetch).
 * En mode démo, simule des réponses réseau réalistes avec mock data.
 */

const BASE_URL = import.meta.env.VITE_API_URL || '/api';
const SIMULATED_DELAY = 400; // ms — latence réseau simulée

// ─── Simulateur réseau ───────────────────────────────────────────────────────
const simulate = (data, delay = SIMULATED_DELAY, failRate = 0) =>
  new Promise((resolve, reject) =>
    setTimeout(() => {
      if (Math.random() < failRate) {
        reject(new Error('ERR_NETWORK: Connexion refusée'));
      } else {
        resolve({ data, status: 200, ok: true });
      }
    }, delay)
  );

// ─── Client HTTP de base ─────────────────────────────────────────────────────
async function request(method, endpoint, body = null, opts = {}) {
  const token = localStorage.getItem('ms_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...opts.headers,
  };

  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: opts.signal,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: res.statusText }));
      throw new ApiError(err.message || 'Erreur serveur', res.status, err);
    }

    return res.status === 204 ? null : res.json();
  } catch (err) {
    if (err.name === 'AbortError') throw new ApiError('Requête annulée', 0);
    throw err;
  }
}

export const http = {
  get:    (url, opts)       => request('GET',    url, null, opts),
  post:   (url, body, opts) => request('POST',   url, body, opts),
  put:    (url, body, opts) => request('PUT',    url, body, opts),
  patch:  (url, body, opts) => request('PATCH',  url, body, opts),
  delete: (url, opts)       => request('DELETE', url, null, opts),
};

// ─── Classe d'erreur API ─────────────────────────────────────────────────────
export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export { simulate };
export default http;
