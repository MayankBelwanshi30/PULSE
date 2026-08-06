const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

export async function getState() {
  const res = await fetch(`${API_URL}/api/state`);
  return res.json();
}

export async function trackBrand(brand) {
  const res = await fetch(`${API_URL}/api/track`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ brand }),
  });
  return res.json();
}

export async function refreshData() {
  const res = await fetch(`${API_URL}/api/refresh`, { method: "POST" });
  return res.json();
}

export function connectSocket(onMessage) {
  const wsUrl = API_URL.replace(/^http/, "ws") + "/ws";
  let socket;
  let retryDelay = 1000;

  function open() {
    socket = new WebSocket(wsUrl);
    socket.onmessage = (evt) => onMessage(JSON.parse(evt.data));
    socket.onclose = () => {
      // simple reconnect with backoff, useful if backend restarts
      setTimeout(open, retryDelay);
      retryDelay = Math.min(retryDelay * 1.5, 10000);
    };
    socket.onopen = () => { retryDelay = 1000; };
  }

  open();
  return () => socket && socket.close();
}
