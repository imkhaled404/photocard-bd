// Frontend API client for Vercel Serverless + Neon Postgres backend
// Gracefully falls back when /api is unavailable during standalone Vite dev

const CLIENT_ID_KEY = 'photocardbd_client_id_v1';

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

async function requestJson(path, options = {}) {
  try {
    const res = await fetch(path, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data?.error || `HTTP ${res.status}` };
    return data;
  } catch {
    return null;
  }
}

export async function fetchSiteSettings() {
  return requestJson('/api/settings');
}

export async function saveSiteSetting(key, value) {
  return requestJson('/api/settings', {
    method: 'PUT',
    body: JSON.stringify({ key, value }),
  });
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

export async function checkDbHealth() {
  return requestJson('/api/health');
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
