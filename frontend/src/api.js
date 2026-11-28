// Fetch API wrapper: token lagata hai, access token expire ho to refresh token se naya le leta hai
const BASE = import.meta.env.VITE_API_URL || '/api';

export const tokenStore = {
  get access() { return localStorage.getItem('accessToken'); },
  get refresh() { return localStorage.getItem('refreshToken'); },
  set({ accessToken, refreshToken }) {
    if (accessToken) localStorage.setItem('accessToken', accessToken);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
  },
  clear() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  },
};

const rawRequest = async (path, { method = 'GET', body, auth = true } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && tokenStore.access) headers.Authorization = `Bearer ${tokenStore.access}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  return { res, data };
};

let refreshing = null; // ek saath kai requests fail ho to refresh sirf ek baar chale

const refreshTokens = () => {
  if (!refreshing) {
    refreshing = (async () => {
      const refreshToken = tokenStore.refresh;
      if (!refreshToken) return false;
      const { res, data } = await rawRequest('/auth/refresh', {
        method: 'POST',
        body: { refreshToken },
        auth: false,
      });
      if (!res.ok) return false;
      tokenStore.set(data);
      return true;
    })().finally(() => { refreshing = null; });
  }
  return refreshing;
};

export const api = async (path, options = {}) => {
  let { res, data } = await rawRequest(path, options);

  if (res.status === 401 && options.auth !== false && tokenStore.refresh) {
    if (await refreshTokens()) {
      ({ res, data } = await rawRequest(path, options));
    } else {
      tokenStore.clear();
      window.dispatchEvent(new Event('auth:logout'));
    }
  }

  if (!res.ok) {
    const err = new Error((data && data.message) || 'Kuch galat ho gaya');
    err.status = res.status;
    throw err;
  }
  return data;
};
