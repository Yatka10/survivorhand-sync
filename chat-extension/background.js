// Survivor Hand Chat Alerts — revisa los chats que esperan respuesta y los pasa a las páginas del admin
const FN = "https://rydozqmsujpkfvrgovok.supabase.co/functions/v1/chat";
const APP = "https://admin.shopify.com/store/my-free-knives/apps/survivorhand-chat";

const get = (k) => new Promise((r) => chrome.storage.local.get(k, (v) => r(v)));
const set = (o) => new Promise((r) => chrome.storage.local.set(o, r));

async function poll() {
  const { token } = await get("token");
  if (!token) { await badge(null); return { needLogin: true, rows: [] }; }
  try {
    const r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", "x-chat-token": token }, body: JSON.stringify({ action: "list", filter: "unanswered" }) });
    if (r.status === 401) { await chrome.storage.local.remove("token"); await badge(null); return { needLogin: true, rows: [] }; }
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

chrome.runtime.onMessage.addListener((m, sender, reply) => {
  (async () => {
    if (m.t === "token" && /^[a-f0-9]{64}$/.test(String(m.token || ""))) {
      const { token } = await get("token");
      if (token !== m.token) await set({ token: m.token });
      reply({ ok: true });
      poll();
    } else if (m.t === "poll") {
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
chrome.alarms.onAlarm.addListener((a) => { if (a.name === "poll") poll(); });
chrome.runtime.onInstalled.addListener(() => poll());
chrome.runtime.onStartup.addListener(() => poll());
