const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}/api${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

export const api = {
  start: (moves) => request("/game/start", { method: "POST", body: JSON.stringify({ moves }) }),
  finish: (roundId, playerMove) => request("/game/finish", { method: "POST", body: JSON.stringify({ roundId, playerMove }) }),
  chat: (question, moves) => request("/chat", { method: "POST", body: JSON.stringify({ question, moves }) })
};
