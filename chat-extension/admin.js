// Avisos del chat en todas las páginas del admin de Shopify (menos en la propia app del chat, que tiene los suyos)
(function () {
  if (window.top !== window) return;
  const APP_PATH = "/apps/survivorhand-chat";
  const host = document.createElement("div");
  host.id = "sh-chat-alerts";
  host.style.cssText = "all:initial;position:fixed;z-index:2147483000;inset:auto;";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>
    :host { all:initial; }
    * { box-sizing:border-box; font-family:Inter,-apple-system,"Segoe UI",Roboto,Arial,sans-serif; }
    .bub { position:fixed; right:22px; bottom:84px; width:56px; height:56px; border-radius:50%; border:0; cursor:pointer; display:grid; place-items:center;
      background:linear-gradient(135deg,#ff931e,#e8590c); color:#fff; box-shadow:0 10px 28px rgba(232,89,12,.45); transition:transform .15s; }
    .bub:hover { transform:translateY(-2px) scale(1.04); }
    .bub.idle { background:linear-gradient(135deg,#1b3550,#0d1c2a); box-shadow:0 10px 26px rgba(13,28,42,.35); }
    .bub .n { position:absolute; top:-4px; right:-4px; min-width:24px; height:24px; padding:0 6px; border-radius:12px; background:#dc2626; color:#fff; font-size:12.5px; font-weight:800; display:grid; place-items:center; box-shadow:0 0 0 3px #fff; }
    .bub .n[hidden] { display:none; }
    .bub.hot { animation:ring 1.4s ease-in-out infinite; }
    .bub.hot::after { content:""; position:absolute; inset:-6px; border-radius:50%; border:3px solid rgba(255,147,30,.55); animation:wave 1.4s ease-out infinite; }
    @keyframes ring { 0%,55%,100% { transform:rotate(0); } 10%,30% { transform:rotate(-12deg); } 20%,40% { transform:rotate(12deg); } }
    @keyframes wave { from { transform:scale(1); opacity:1; } to { transform:scale(1.45); opacity:0; } }
    .tip { position:fixed; right:88px; bottom:96px; background:#0f1b29; color:#fff; font-size:12.5px; padding:7px 10px; border-radius:9px; white-space:nowrap; pointer-events:none; opacity:0; transition:opacity .15s; }
    .bub:hover + .tip { opacity:1; }
    .card { position:fixed; top:72px; right:18px; width:min(380px,calc(100vw - 24px)); border-radius:18px; overflow:hidden; color:#fff; cursor:pointer;
      background:linear-gradient(135deg,#ff931e,#e8590c); box-shadow:0 22px 50px rgba(232,89,12,.45),0 0 0 4px rgba(255,147,30,.25);
      animation:cin .3s ease-out, pulse 1.6s ease-in-out .3s infinite; }
    .card[hidden] { display:none; }
    @keyframes cin { from { opacity:0; transform:translateY(-12px); } to { opacity:1; transform:none; } }
    @keyframes pulse { 50% { box-shadow:0 22px 50px rgba(232,89,12,.55),0 0 0 12px rgba(255,147,30,.12); } }
    .top { display:flex; align-items:center; gap:12px; padding:14px 12px 10px 14px; }
    .ic { width:42px; height:42px; border-radius:13px; background:rgba(255,255,255,.22); display:grid; place-items:center; flex-shrink:0; animation:ring 1.6s ease-in-out infinite; }
    .tx { flex:1; min-width:0; }
    .tx b { display:block; font-size:15.5px; font-weight:800; line-height:1.25; }
    .tx span { display:block; font-size:12px; opacity:.9; margin-top:1px; }
    .x { width:32px; height:32px; border:0; border-radius:10px; background:rgba(255,255,255,.18); color:#fff; font-size:15px; cursor:pointer; flex-shrink:0; align-self:flex-start; }
    .x:hover { background:rgba(255,255,255,.3); }
    .msg { margin:0 14px; padding:10px 12px; border-radius:12px; background:rgba(255,255,255,.16); font-size:13.5px; line-height:1.4; max-height:62px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; }
    .go { display:block; margin:12px 14px 14px; width:calc(100% - 28px); height:42px; border:0; border-radius:12px; background:#fff; color:#c2410c; font-weight:800; font-size:14.5px; cursor:pointer; }
    .go:hover { background:#fff7ed; }
    @media (max-width: 600px) { .card { top:60px; right:12px; } .bub { right:14px; bottom:80px; width:52px; height:52px; } }
  </style>
  <div class="card" id="card" hidden role="alert">
    <div class="top"><div class="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/></svg></div>
      <div class="tx"><b id="ct"></b><span id="cs">Survivor Hand Live Chat</span></div><button class="x" id="x" title="Dismiss" aria-label="Dismiss">✕</button></div>
    <div class="msg" id="cm"></div>
    <button class="go" id="go">Open chat</button>
  </div>
  <button class="bub idle" id="bub" aria-label="Survivor Hand Live Chat"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.8 7L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" stroke-width="3"/></svg><span class="n" id="n" hidden></span></button>
  <div class="tip" id="tip">Live chat</div>`;
  const $ = (id) => root.getElementById(id);
  let state = { rows: [], ack: {}, needLogin: false }, pending = [];

  const onChatPage = () => location.pathname.includes(APP_PATH);
  function send(m) { return new Promise((r) => { try { chrome.runtime.sendMessage(m, (x) => r(x)); } catch (e) { r(null); } }); }
  async function openChat(id) {
    const r = await send({ t: "open", id });
    location.href = (r && r.url) || "https://admin.shopify.com/store/my-free-knives" + APP_PATH;
  }
  function render() {
    const show = !onChatPage();
    host.style.display = show ? "" : "none";
    if (!show) return;
    const rows = state.rows || [];
    pending = rows.filter((x) => new Date(x.at) > new Date((state.ack || {})[x.id] || 0));
    const bub = $("bub"), n = $("n");
    n.hidden = !rows.length; n.textContent = rows.length > 9 ? "9+" : String(rows.length);
    bub.classList.toggle("idle", !rows.length);
    bub.classList.toggle("hot", pending.length > 0);
    $("tip").textContent = state.needLogin ? "Open Survivorhand Chat once to turn on alerts" : rows.length ? `${rows.length} customer${rows.length > 1 ? "s" : ""} waiting for a reply` : "Live chat · no one waiting";
    const card = $("card");
    if (!pending.length) { card.hidden = true; return; }
    const f = pending[0];
    $("ct").textContent = pending.length > 1 ? `${pending.length} new chat messages` : `New message from ${f.name}`;
    $("cs").textContent = pending.length > 1 ? pending.map((x) => x.name).join(", ") : "Survivor Hand Live Chat";
    $("cm").textContent = pending.length > 1 ? `${f.name}: ${f.preview}` : f.preview;
    $("go").textContent = pending.length > 1 ? "Open chat" : `Reply to ${String(f.name).split(/[\s@]/)[0]}`;
    card.hidden = false;
  }
  async function refresh() {
    const r = await send({ t: "poll" });
    if (r) { state = { rows: r.rows || [], ack: r.ack || state.ack || {}, needLogin: !!r.needLogin }; }
    render();
  }
  $("bub").onclick = () => openChat(pending[0] ? pending[0].id : null);
  $("x").onclick = async (e) => {
    e.stopPropagation();
    const items = pending.map((x) => ({ id: x.id, at: x.at }));
    items.forEach((x) => (state.ack[x.id] = x.at));
    await send({ t: "ack", items });
    render();
  };
  $("card").onclick = async (e) => {
    if (e.target.closest("#x")) return;
    const f = pending[0];
    if (!f) return;
    await send({ t: "ack", items: [{ id: f.id, at: f.at }] });
    openChat(f.id);
  };
  // si otra pestaña cerró el aviso, se actualiza aquí también
  try { chrome.storage.onChanged.addListener((c) => { if (c.ack) { state.ack = c.ack.newValue || {}; render(); } if (c.rows) { state.rows = c.rows.newValue || []; render(); } }); } catch (e) {}
  (document.body || document.documentElement).appendChild(host);
  // el admin cambia de página sin recargar
  let path = location.pathname;
  setInterval(() => { if (location.pathname !== path) { path = location.pathname; render(); } if (!document.body.contains(host)) document.body.appendChild(host); }, 800);
  refresh();
  setInterval(refresh, 15000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
})();
