// Frontend API client for Vercel Serverless + Neon Postgres backend

const CLIENT_ID_KEY = 'photocardbd_client_id_v1';
const ADMIN_TOKEN_KEY = 'photocardbd_admin_token_v1';

export function getClientId() {
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY);
    if (!id) {
      id = `usr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
      localStorage.setItem(CLIENT_ID_KEY, id);
    }
    return id;
  } catch {
    return 'usr-anonymous';
  }
}

export function getAdminToken() {
  try {
    return localStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAdminToken(token) {
  try {
    if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
    else localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // ignore
  }
}

async function requestJson(path, options = {}, withAdminAuth = false) {
  try {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (withAdminAuth) {
      const token = getAdminToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(path, { ...options, headers });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const data = await res.json();
    if (!res.ok) return { ok: false, status: res.status, error: data?.error || `HTTP ${res.status}` };
    return data;
  } catch {
    return null;
  }
}

/* ---------- Public APIs ---------- */
export async function fetchSiteSettings() {
  return requestJson('/api/settings');
}

export async function fetchPoll() {
  return requestJson('/api/poll');
}

export async function submitPollVote(optionId) {
  return requestJson('/api/poll', {
    method: 'POST',
    body: JSON.stringify({ optionId }),
  });
}

export async function fetchFramesAndStats() {
  return requestJson('/api/frames');
}

export async function publishCreatorFrame(payload) {
  return requestJson('/api/frames', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function trackFrameEvent(frameId, action = 'view') {
  return requestJson('/api/frames', {
    method: 'PATCH',
    body: JSON.stringify({ frameId, action }),
  });
}

export async function fetchSavedCreations() {
  const clientId = getClientId();
  return requestJson(`/api/creations?clientId=${encodeURIComponent(clientId)}`);
}

export async function saveCreationToDb({ type, title, templateId, thumbnail, payload }) {
  const clientId = getClientId();
  return requestJson('/api/creations', {
    method: 'POST',
    body: JSON.stringify({ clientId, type, title, templateId, thumbnail, payload }),
  });
}

export async function deleteCreationFromDb(id) {
  const clientId = getClientId();
  return requestJson(`/api/creations?id=${encodeURIComponent(id)}&clientId=${encodeURIComponent(clientId)}`, {
    method: 'DELETE',
  });
}

/* ---------- Admin-Only Protected APIs ---------- */
export async function checkAdminSession() {
  return requestJson('/api/admin-auth', { method: 'GET' }, true);
}

export async function adminLogin(username, password) {
  return requestJson('/api/admin-auth', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function adminLogout() {
  const res = await requestJson('/api/admin-auth', { method: 'DELETE' }, true);
  setAdminToken('');
  return res;
}

export async function adminChangeCredentials({ currentPassword, newUsername, newPassword }) {
  return requestJson(
    '/api/admin-auth',
    {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newUsername, newPassword }),
    },
    true
  );
}

export async function fetchAdminOverview() {
  return requestJson('/api/admin-overview', { method: 'GET' }, true);
}

export async function adminSaveSiteSetting(key, value) {
  return requestJson(
    '/api/settings',
    {
      method: 'PUT',
      body: JSON.stringify({ key, value }),
    },
    true
  );
}

export async function adminDeleteResource(resource, id) {
  return requestJson(
    `/api/admin-overview?resource=${encodeURIComponent(resource)}&id=${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    true
  );
}

export async function adminUpdatePoll(pollOptions) {
  return requestJson(
    '/api/admin-overview',
    {
      method: 'PUT',
      body: JSON.stringify({ action: 'update_poll', pollOptions }),
    },
    true
  );
}

export function createCanvasThumbnail(canvas, maxWidth = 360) {
  if (!canvas) return '';
  try {
    const scale = Math.min(1, maxWidth / canvas.width);
    const tmp = document.createElement('canvas');
    tmp.width = Math.max(1, Math.round(canvas.width * scale));
    tmp.height = Math.max(1, Math.round(canvas.height * scale));
    const ctx = tmp.getContext('2d');
    ctx.drawImage(canvas, 0, 0, tmp.width, tmp.height);
    return tmp.toDataURL('image/jpeg', 0.72);
  } catch {
    return '';
  }
}
