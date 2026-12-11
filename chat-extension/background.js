// Survivor Hand Chat Alerts — revisa los chats que esperan respuesta y los pasa a las páginas del admin
const FN = "https://rydozqmsujpkfvrgovok.supabase.co/functions/v1/chat";
const APP = "https://admin.shopify.com/store/my-free-knives/apps/survivorhand-chat";
const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ5ZG96cW1zdWpwa2Z2cmdvdm9rIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ5NDQwMDAsImV4cCI6MjExMDUyMDAwMH0.DIV9BD5fVPkTIpuspAVFpKrDESHRWlHyzc2kkoROkvQ";
const WS = "wss://rydozqmsujpkfvrgovok.supabase.co/realtime/v1/websocket?apikey=" + ANON + "&vsn=1.0.0";

const get = (k) => new Promise((r) => chrome.storage.local.get(k, (v) => r(v)));
const set = (o) => new Promise((r) => chrome.storage.local.set(o, r));

async function poll() {
  const { token } = await get("token");
  if (!token) { await badge(null); return { needLogin: true, rows: [] }; }
  try {
    const r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", "x-chat-token": token }, body: JSON.stringify({ action: "list", filter: "unanswered" }) });
    if (r.status === 401) { await chrome.storage.local.remove(["token", "topic"]); try { ws && ws.close(); } catch (e) {} await badge(null); return { needLogin: true, rows: [] }; }
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || "error");
    const rows = (j.rows || []).filter((x) => x.status === "open" && x.last_sender === "visitor")
      .map((x) => ({ id: x.id, name: x.name || x.email || "Customer", preview: x.last_preview || "", at: x.last_msg_at }));
    const { ack = {} } = await get("ack");
    const pending = rows.filter((x) => new Date(x.at) > new Date(ack[x.id] || 0)).length;
    await set({ rows, checkedAt: Date.now() });
    await badge(rows.length, pending);
    return { rows, ack };
  } catch (e) {
    const { rows = [], ack = {} } = await get(["rows", "ack"]);
    return { rows, ack, offline: true };
  }
}
async function badge(n, pending) {
  try {
    if (n == null) { await chrome.action.setBadgeText({ text: "!" }); await chrome.action.setBadgeBackgroundColor({ color: "#64748b" }); return; }
    await chrome.action.setBadgeText({ text: n ? String(n) : "" });
    await chrome.action.setBadgeBackgroundColor({ color: pending ? "#e8590c" : "#dc2626" });
  } catch (e) {}
}

// ---- conexión en vivo con el chat: cada mensaje nuevo llega al instante (no espera la revisión periódica)
let ws = null, wsTopic = null, hb = null, lastRx = 0, joined = false, pollT = null;
function soon() { clearTimeout(pollT); pollT = setTimeout(poll, 250); }
async function ensureLive() {
  const { token } = await get("token");
  if (!token) { if (ws) { try { ws.close(); } catch (e) {} ws = null; } return; }
  let { topic } = await get("topic");
  if (!topic) {
    try {
      const r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", "x-chat-token": token }, body: JSON.stringify({ action: "me" }) });
      if (!r.ok) return;
      topic = (await r.json()).topic;
      if (!topic) return;
      await set({ topic });
    } catch (e) { return; }
  }
  if (ws && ws.readyState <= 1 && wsTopic === topic && Date.now() - lastRx < 60000) return;
  try { ws && ws.close(); } catch (e) {}
  const T = "realtime:" + topic;
  let ref = 0;
  const me = new WebSocket(WS);
  ws = me; wsTopic = topic; joined = false; lastRx = Date.now();
  const send = (o) => { try { if (me.readyState === 1) me.send(JSON.stringify(o)); } catch (e) {} };
  me.onopen = () => {
    send({ topic: T, event: "phx_join", payload: { config: { broadcast: { self: false, ack: false }, presence: { key: "" }, private: false }, access_token: ANON }, ref: String(++ref), join_ref: "1" });
    clearInterval(hb);
    // el latido cada 20 s también mantiene despierta la extensión mientras está conectada
    hb = setInterval(() => { send({ topic: "phoenix", event: "heartbeat", payload: {}, ref: String(++ref) }); if (Date.now() - lastRx > 60000) { try { me.close(); } catch (e) {} } }, 20000);
  };
  me.onmessage = (e) => {
    lastRx = Date.now();
    let m; try { m = JSON.parse(e.data); } catch (x) { return; }
    if (m.topic !== T) return;
    if (m.event === "phx_reply" && m.payload?.status === "ok" && !joined) { joined = true; soon(); }
    else if (m.event === "broadcast" && m.payload?.event === "update") soon();
  };
  me.onclose = () => { if (ws !== me) return; clearInterval(hb); ws = null; joined = false; setTimeout(ensureLive, 3000); };
  me.onerror = () => { try { me.close(); } catch (x) {} };
}

chrome.runtime.onMessage.addListener((m, sender, reply) => {
  (async () => {
    if (m.t === "token" && /^[a-f0-9]{64}$/.test(String(m.token || ""))) {
      const { token } = await get("token");
      if (token !== m.token) { await set({ token: m.token }); await chrome.storage.local.remove("topic"); }
      reply({ ok: true });
      poll(); ensureLive();
    } else if (m.t === "poll") {
      ensureLive();
      reply(await poll());
    } else if (m.t === "ack") {
      const { ack = {} } = await get("ack");
      for (const x of m.items || []) ack[x.id] = x.at || new Date().toISOString();
      const keys = Object.keys(ack); if (keys.length > 300) keys.slice(0, keys.length - 300).forEach((k) => delete ack[k]);
      await set({ ack });
      reply({ ok: true });
    } else if (m.t === "open") {
      await set({ pendingOpen: { id: m.id || null, ts: Date.now() } });
      reply({ url: APP });
    } else if (m.t === "getAck") {
      const { ack = {} } = await get("ack");
      reply(ack);
    } else if (m.t === "takeOpen") {
      const { pendingOpen } = await get("pendingOpen");
      await chrome.storage.local.remove("pendingOpen");
      reply(pendingOpen && Date.now() - pendingOpen.ts < 120000 ? pendingOpen.id : null);
    } else reply(null);
  })();
  return true;
});

chrome.action.onClicked.addListener(() => { chrome.tabs.create({ url: APP }); });
chrome.alarms.create("poll", { periodInMinutes: 0.5 });
chrome.alarms.onAlarm.addListener((a) => { if (a.name === "poll") { poll(); ensureLive(); } });
chrome.runtime.onInstalled.addListener(() => { poll(); ensureLive(); });
chrome.runtime.onStartup.addListener(() => { poll(); ensureLive(); });
ensureLive();
