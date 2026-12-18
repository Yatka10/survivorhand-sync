/* Survivorhand Chat \u2014 burbuja de chat en vivo para la tienda Shopify (Survivor Hand).
   Se carga con un ScriptTag que instala el panel del chat. Textos para el cliente en ingl\u00e9s. */
(function () {
  "use strict";
  if (window.__shChatLoaded) return;
  window.__shChatLoaded = true;
  if (/\/(checkouts?|thank_you|orders)\b/.test(location.pathname)) return;

  var FN = "https://rydozqmsujpkfvrgovok.supabase.co/functions/v1/chat";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ5ZG96cW1zdWpwa2Z2cmdvdm9rIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ5NDQwMDAsImV4cCI6MjExMDUyMDAwMH0.DIV9BD5fVPkTIpuspAVFpKrDESHRWlHyzc2kkoROkvQ";
  var WS = "wss://rydozqmsujpkfvrgovok.supabase.co/realtime/v1/websocket?apikey=" + ANON + "&vsn=1.0.0";

  // ---------- utilidades ----------
  function ls(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; }
  }
  function post(body) {
    return fetch(FN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.error) throw new Error(j.error || "Something went wrong. Please try again."); return j; }); });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function rich(s) {
    return esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, '<a href="$1" target="_blank" rel="noopener nofollow">$1</a>').replace(/\n/g, "<br>");
  }
  function hhmm(iso) { try { return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); } catch (e) { return ""; } }
  function vt() {
    var v = ls("shChatVt");
    if (!v || !/^[a-f0-9]{32,64}$/.test(v)) {
      var a = new Uint8Array(20); (window.crypto || window.msCrypto).getRandomValues(a);
      v = Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
      ls("shChatVt", v);
    }
    return v;
  }
  function beep() {
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      var ctx = beep.ctx || (beep.ctx = new C());
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(880, ctx.currentTime); o.frequency.setValueAtTime(1320, ctx.currentTime + 0.09);
      g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.3);
    } catch (e) {}
  }

  // ---------- tiempo real (Supabase Realtime, canal privado por conversaci\u00f3n) ----------
  function RT(topic, on) {
    // conexi\u00f3n en vivo que se repara sola (conexiones muertas, internet que vuelve, pesta\u00f1a que vuelve)
    var ws, ref = 0, joined = false, hb, wd, closed = false, retry = 0, lastRx = 0, timer = null, everJoined = false, T = "realtime:" + topic;
    function send(o) { if (ws && ws.readyState === 1) { try { ws.send(JSON.stringify(o)); } catch (e) {} } }
    function later(ms) { clearTimeout(timer); if (!closed) timer = setTimeout(connect, ms); }
    function connect() {
      clearTimeout(timer);
      if (closed) return;
      if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
      try { ws = new WebSocket(WS); } catch (e) { return later(3000); }
      var me = ws;
      me.onopen = function () {
        lastRx = Date.now();
        send({ topic: T, event: "phx_join", payload: { config: { broadcast: { self: false, ack: false }, presence: { key: "" }, private: false }, access_token: ANON }, ref: String(++ref), join_ref: "1" });
        hb = setInterval(function () { send({ topic: "phoenix", event: "heartbeat", payload: {}, ref: String(++ref) }); }, 20000);
        wd = setInterval(function () { if (Date.now() - lastRx > 60000) { try { me.close(); } catch (e) {} } }, 10000);
      };
      me.onmessage = function (e) {
        lastRx = Date.now();
        var m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (m.topic !== T) return;
        if (m.event === "phx_reply" && m.payload && m.payload.status === "ok" && !joined) { joined = true; retry = 0; on("_joined", { again: everJoined }); everJoined = true; }
        else if (m.event === "phx_error" || m.event === "phx_close") { try { me.close(); } catch (x) {} }
        else if (m.event === "broadcast" && m.payload) on(m.payload.event, m.payload.payload);
      };
      me.onclose = function () { if (ws !== me) return; joined = false; clearInterval(hb); clearInterval(wd); on("_left"); later(Math.min(10000, 800 * Math.pow(2, retry++))); };
      me.onerror = function () { try { me.close(); } catch (x) {} };
    }
    function wake() { if (closed) return; if (!ws || ws.readyState > 1) { retry = 0; connect(); } }
    function onVis() { if (!document.hidden) wake(); }
    window.addEventListener("online", wake);
    document.addEventListener("visibilitychange", onVis);
    connect();
    return {
      ok: function () { return joined; },
      say: function (ev, p) { if (joined) send({ topic: T, event: "broadcast", payload: { type: "broadcast", event: ev, payload: p }, ref: String(++ref), join_ref: "1" }); },
      close: function () { closed = true; clearTimeout(timer); window.removeEventListener("online", wake); document.removeEventListener("visibilitychange", onVis); clearInterval(hb); clearInterval(wd); try { ws && ws.close(); } catch (x) {} },
    };
  }

  // ---------- estado ----------
  var cfg = null, conv = ls("shChatConv"), topic = null, msgs = [], lastId = 0, status = "open", rt = null;
  var pick = null, ATT_SRC = ((document.currentScript && document.currentScript.src) || "https://yatka10.github.io/survivorhand-sync/chat/chat-widget.js").replace(/chat-widget\.js.*$/, "attach.js?v=2");
  var isOpen = false, unread = 0, pollT = null, agentTypingT = null, lastTypingSent = 0, sending = false;
  var host, sr, $ = function (s) { return sr.querySelector(s); };

  var ICON_CHAT = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.8 7L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" stroke-width="2.6"/></svg>';
  var ICON_X = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var ICON_DOWN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  var ICON_SEND = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3.4 20.4l17.45-7.48a1 1 0 0 0 0-1.84L3.4 3.6a.99.99 0 0 0-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z"/></svg>';

  function css(c) {
    var a = /^#[0-9a-f]{6}$/i.test(cfg.accent || "") ? cfg.accent : "#ff931e";
    return [
      ":host{all:initial}",
      "*{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Roboto,Helvetica,Arial,sans-serif}",
      ".wrap{position:fixed;bottom:64px;" + (cfg.position === "left" ? "left:20px" : "right:20px") + ";z-index:2147483000;display:flex;flex-direction:column;align-items:" + (cfg.position === "left" ? "flex-start" : "flex-end") + ";gap:14px;pointer-events:none}",
      ".wrap>*{pointer-events:auto}",
      ".fab{position:relative;width:60px;height:60px;border-radius:50%;border:0;background:" + a + ";color:" + c + ";display:grid;place-items:center;cursor:pointer;box-shadow:0 10px 28px rgba(0,0,0,.24),0 2px 6px rgba(0,0,0,.16);transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s}",
      ".fab:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 14px 34px rgba(0,0,0,.28)}",
      ".fab:focus-visible{outline:3px solid " + a + "66;outline-offset:3px}",
      ".fab .i{position:absolute;display:grid;place-items:center;transition:transform .25s,opacity .2s}",
      ".fab .i2{opacity:0;transform:rotate(-90deg) scale(.6)}",
      ".open .fab .i1{opacity:0;transform:rotate(90deg) scale(.6)}.open .fab .i2{opacity:1;transform:none}",
      ".fab .dot{position:absolute;right:3px;bottom:3px;width:14px;height:14px;border-radius:50%;background:#22c55e;border:2.5px solid #fff}",
      ".fab .dot.off{background:#9ca3af}",
      ".badge{position:absolute;top:-4px;right:-4px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#ef4444;color:#fff;font-size:12px;font-weight:700;display:none;align-items:center;justify-content:center;border:2px solid #fff}",
      ".badge.on{display:flex}",
      ".teaser{max-width:260px;background:#fff;color:#111827;border-radius:16px;padding:12px 14px;font-size:14px;line-height:1.4;box-shadow:0 10px 30px rgba(0,0,0,.16);cursor:pointer;position:absolute;bottom:74px;" + (cfg.position === "left" ? "left" : "right") + ":0;width:max-content;animation:pop .35s cubic-bezier(.2,.8,.2,1)}",
      ".teaser .x{position:absolute;top:-8px;" + (cfg.position === "left" ? "right" : "left") + ":-8px;width:22px;height:22px;border-radius:50%;border:0;background:#374151;color:#fff;font-size:13px;line-height:22px;cursor:pointer;padding:0}",
      ".open .teaser{display:none}",
      ".panel{width:380px;height:min(620px,calc(100vh - 160px));background:#fff;border-radius:20px;overflow:hidden;display:none;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,.25),0 4px 14px rgba(0,0,0,.08);transform-origin:bottom " + (cfg.position === "left" ? "left" : "right") + "}",
      ".open .panel{display:flex;animation:pop .28s cubic-bezier(.2,.8,.2,1)}",
      "@keyframes pop{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:none}}",
      ".hd{background:linear-gradient(135deg," + c + "," + shade(c, -28) + ");color:#fff;padding:18px 18px 16px;display:flex;gap:12px;align-items:center;flex-shrink:0}",
      ".av{width:44px;height:44px;border-radius:50%;background:" + a + ";color:" + c + ";display:grid;place-items:center;font-weight:800;font-size:15px;letter-spacing:.5px;position:relative;flex-shrink:0;border:1.5px solid rgba(255,255,255,.35)}",
      ".av .s{position:absolute;right:-1px;bottom:-1px;width:13px;height:13px;border-radius:50%;background:#22c55e;border:2.5px solid " + c + "}",
      ".av .s.off{background:#9ca3af}",
      ".hd .t{flex:1;min-width:0}.hd b{display:block;font-size:16px;font-weight:700;letter-spacing:-.1px}",
      ".hd small{display:block;font-size:12.5px;opacity:.88;margin-top:2px;line-height:1.35}",
      ".hd .cl{width:36px;height:36px;border-radius:10px;border:0;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;display:grid;place-items:center;flex-shrink:0}",
      ".hd .cl:hover{background:rgba(255,255,255,.22)}",
      ".hd{border-bottom:3px solid " + a + "}",
      ".hours{display:flex;align-items:center;gap:8px;font-size:12px;color:#4b5563;background:#f9fafb;border-bottom:1px solid #f0f0f0;padding:8px 16px;flex-shrink:0}",
      ".hours i{width:7px;height:7px;border-radius:50%;background:#22c55e;flex-shrink:0}.hours i.off{background:#f59e0b}",
      ".body{flex:1;overflow-y:auto;padding:16px 14px 8px;background:#f6f7f9;scroll-behavior:smooth;overscroll-behavior:contain}",
      ".row{display:flex;margin:3px 0;gap:8px;align-items:flex-end}",
      ".row.me{justify-content:flex-end}",
      ".row .mav{width:28px;height:28px;border-radius:50%;background:" + c + ";color:" + a + ";font-size:11px;font-weight:700;display:grid;place-items:center;flex-shrink:0}",
      ".row .mav.h{visibility:hidden}",
      ".b{max-width:78%;padding:9px 13px;border-radius:18px;font-size:14.5px;line-height:1.42;word-wrap:break-word;overflow-wrap:anywhere;white-space:normal}",
      ".them .b{background:#fff;color:#111827;border-bottom-left-radius:6px;box-shadow:0 1px 2px rgba(0,0,0,.06)}",
      ".me .b{background:" + c + ";color:#fff;border-bottom-right-radius:6px}",
      ".b a{color:inherit;text-decoration:underline}",
      ".meta{font-size:11px;color:#9ca3af;margin:2px 6px 8px;}",
      ".meta.me{text-align:right}.meta.them{margin-left:42px}",
      ".sys{text-align:center;font-size:12px;color:#6b7280;margin:10px 18px;line-height:1.45}",
      ".typing{display:none;align-items:center;gap:8px;margin:4px 0 8px}.typing.on{display:flex}",
      ".typing .b{display:flex;gap:4px;padding:12px 14px}",
      ".typing span{width:7px;height:7px;border-radius:50%;background:#9ca3af;animation:bl 1.2s infinite}",
      ".typing span:nth-child(2){animation-delay:.15s}.typing span:nth-child(3){animation-delay:.3s}",
      "@keyframes bl{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}",
      ".start{padding:4px 2px}",
      ".card{background:#fff;border-radius:16px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,.07);margin-top:10px}",
      ".card h4{margin:0 0 4px;font-size:15px;color:#111827}.card p{margin:0 0 12px;font-size:13px;color:#6b7280;line-height:1.45}",
      "label{display:block;font-size:12px;font-weight:600;color:#374151;margin:10px 0 5px}",
      "label em{font-style:normal;font-weight:400;color:#9ca3af}",
      "input,textarea{width:100%;border:1.5px solid #e5e7eb;border-radius:12px;padding:10px 12px;font-size:16px;color:#111827;background:#fff;outline:none;transition:border-color .15s,box-shadow .15s}",
      "input:focus,textarea:focus{border-color:" + a + ";box-shadow:0 0 0 3px " + a + "33}",
      "textarea{resize:none;min-height:84px;line-height:1.4}",
      ".go{margin-top:14px;width:100%;height:48px;border:0;border-radius:999px;background:" + a + ";color:" + c + ";text-transform:uppercase;letter-spacing:.4px;font-size:15px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}",
      ".go:disabled{opacity:.6;cursor:default}",
      ".who{display:flex;align-items:center;gap:10px;background:#f3f6f9;border-radius:12px;padding:10px 12px;margin-bottom:4px}",
      ".who i{width:34px;height:34px;border-radius:50%;background:" + c + ";color:" + a + ";display:grid;place-items:center;font-style:normal;font-weight:800;font-size:13px;flex-shrink:0}",
      ".who b{display:block;font-size:13.5px;color:#111827}.who span{display:block;font-size:12px;color:#6b7280;word-break:break-all}",
      ".chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 2px 36px}",
      ".chips button{border:1.5px solid " + a + ";background:#fff;color:" + c + ";border-radius:999px;padding:7px 12px;font-size:13px;font-weight:600;cursor:pointer;line-height:1.2;transition:background .15s}",
      ".chips button:hover{background:" + a + "22}",
      ".cchips{display:flex;gap:6px;overflow-x:auto;padding:8px 12px 0;background:#fff;border-top:1px solid #f0f0f0;scrollbar-width:none}",
      ".cchips::-webkit-scrollbar{display:none}",
      ".cchips button{flex-shrink:0;border:1.5px solid #e5e7eb;background:#fff;color:#374151;border-radius:999px;padding:6px 11px;font-size:12.5px;font-weight:600;cursor:pointer}",
      ".cchips button:hover{border-color:" + a + ";color:" + c + "}",
      ".cchips + .comp{border-top:0}",
      ".row .mav.bot{background:" + a + ";color:" + c + "}",
      ".err{color:#b91c1c;font-size:12.5px;margin-top:8px;display:none}.err.on{display:block}",
      ".hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}",
      ".comp{display:flex;gap:8px;align-items:flex-end;padding:10px 12px 12px;border-top:1px solid #f0f0f0;background:#fff;flex-shrink:0}",
      ".comp textarea{min-height:44px;max-height:120px;border-radius:22px;padding:11px 16px;font-size:15px}",
      ".comp button{width:44px;height:44px;border-radius:50%;border:0;background:" + a + ";color:" + c + ";cursor:pointer;display:grid;place-items:center;flex-shrink:0;transition:transform .15s,opacity .15s}",
      ".comp button:disabled{opacity:.4;cursor:default}",
      ".clipw{position:relative;flex-shrink:0;display:flex}",
      ".comp .clip{background:transparent;color:#6b7280;width:38px}",
      ".comp .clip:hover{color:" + c + "}",
      ".trayw{background:#fff;border-top:1px solid #f0f0f0;padding:0 14px;flex-shrink:0}.trayw:not(.on){display:none}.trayw.on+.comp{border-top:0}",
      ".addf{position:relative;display:flex;align-items:center;gap:8px;margin-top:8px}",
      ".addf .clip{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;border:1.5px solid #e5e7eb;background:#fff;color:" + c + ";cursor:pointer;flex-shrink:0}",
      ".addf span{font-size:13px;color:#6b7280}",
      ".comp button:not(:disabled):hover{transform:scale(1.06)}",
      ".foot{text-align:center;font-size:10.5px;color:#b0b5bd;padding:0 0 8px;background:#fff;flex-shrink:0}",
      ".foot .mlink{color:" + c + ";font-weight:700;font-size:11.5px;text-decoration:underline}",
      ".closed{background:#fff;border-top:1px solid #f0f0f0;padding:12px;text-align:center;font-size:13px;color:#6b7280;flex-shrink:0}",
      ".closed button{margin-top:8px;border:0;background:" + a + ";color:" + c + ";border-radius:999px;padding:8px 14px;font-weight:700;cursor:pointer;font-size:13px}",
      "@media (max-width:520px){",
      ".wrap{bottom:56px;" + (cfg.position === "left" ? "left:14px" : "right:14px") + "}",
      ".fab{width:56px;height:56px}",
      ".open.wrap{inset:0;bottom:0;left:0;right:0;gap:0}",
      ".open .fab{display:none}",
      ".panel{width:100vw;height:100%;max-height:none;border-radius:0}",
      ".open .panel{animation:none}",
      ".hd{padding-top:max(16px,env(safe-area-inset-top))}",
      ".comp{padding-bottom:max(12px,env(safe-area-inset-bottom))}",
      "}",
    ].join("");
  }
  function shade(hex, pct) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var f = function (x) { return Math.max(0, Math.min(255, Math.round(x + (pct < 0 ? x : 255 - x) * pct / 100))); };
    return "#" + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
  }

  var TOPICS = [["Shipping", "How long does shipping take?"], ["Track my order", "Where is my order?"], ["Returns", "How do I return an item?"], ["Talk to a person", "I'd like to talk to a person."]];
  function chipsHtml(cls) {
    return '<div class="' + cls + '">' + TOPICS.map(function (t, i) { return '<button type="button" data-topic="' + i + '">' + esc(t[0]) + "</button>"; }).join("") + "</div>";
  }
  var BOT_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9z"/></svg>';
  function statusLine() {
    if (cfg.open) return "We're online \u00b7 We typically reply in a few minutes";
    return "We're away right now" + (cfg.next_text ? " \u00b7 " + cfg.next_text : "");
  }

  function txt() {
    var o = cfg.open;
    return {
      hello: rich(o ? cfg.welcome : cfg.offline_msg),
      h: o ? "Start a conversation" : "Leave us a message",
      p: o ? "Our team is here to help with products, shipping and orders." : esc(cfg.next_text || "We'll reply by email as soon as we're back."),
      em: o ? "Email <em>(so we can follow up)</em>" : "Email ",
      go: (o ? "Start chat" : "Send message") + " " + ICON_SEND,
      teaser: o ? "Questions about a knife or your order? We're online \u2014 chat with us! \ud83d\udcac" : "Have a question? Leave us a message and we'll get back to you.",
    };
  }

  function build() {
    host = document.createElement("div");
    host.id = "survivorhand-chat";
    sr = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    var c = cfg.color || "#14532d";
    sr.innerHTML = "<style>" + css(c) + "</style>" +
      '<div class="wrap" part="wrap">' +
      '<div class="panel" role="dialog" aria-label="' + esc(cfg.title) + '">' +
      '<div class="hd"><div class="av">SH<i class="s' + (cfg.open ? "" : " off") + '"></i></div>' +
      '<div class="t"><b>' + esc(cfg.title) + '</b><small class="st">' + esc(statusLine()) + "</small></div>" +
      '<button class="cl" aria-label="Minimize chat">' + ICON_DOWN + "</button></div>" +
      '<div class="hours"><i class="' + (cfg.open ? "" : "off") + '"></i><span>Live chat hours: ' + esc(cfg.hours_text) + "</span></div>" +
      '<div class="body" aria-live="polite"></div>' +
      '<div class="cwrap"></div>' +
      "</div>" +
      (ls("shChatTeaser") || conv ? "" : '<div class="teaser" role="button" tabindex="0"><button class="x" aria-label="Dismiss">\u00d7</button>' + "<span>" + txt().teaser + "</span></div>") +
      '<button class="fab" aria-label="Open chat"><span class="i i1">' + ICON_CHAT + '</span><span class="i i2">' + ICON_X + '</span><i class="dot' + (cfg.open ? "" : " off") + '"></i><span class="badge"></span></button>' +
      "</div>";
    document.body.appendChild(host);
    $(".fab").addEventListener("click", function () { toggle(); });
    $(".cl").addEventListener("click", function () { toggle(false); });
    var t = $(".teaser");
    if (t) {
      t.style.display = "none";
      setTimeout(function () { if (!isOpen && t.parentNode) { t.style.display = ""; } }, 6000);
      t.addEventListener("click", function (e) { if (e.target.classList.contains("x")) { ls("shChatTeaser", "1"); t.remove(); e.stopPropagation(); return; } toggle(true); });
    }
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen) toggle(false); });
    render();
  }

  var scrollY0 = 0, mobileLock = false;
  function toggle(force) {
    isOpen = force === undefined ? !isOpen : force;
    $(".wrap").classList.toggle("open", isOpen);
    $(".fab").setAttribute("aria-label", isOpen ? "Close chat" : "Open chat");
    var t = $(".teaser"); if (t && isOpen) { ls("shChatTeaser", "1"); t.remove(); }
    var mobile = window.matchMedia("(max-width:520px)").matches;
    if (isOpen && mobile && !mobileLock) { mobileLock = true; scrollY0 = window.scrollY; document.documentElement.style.overflow = "hidden"; }
    if (!isOpen && mobileLock) { mobileLock = false; document.documentElement.style.overflow = ""; window.scrollTo(0, scrollY0); }
    if (isOpen) {
      loadAttach();
      unread = 0; badge();
      if (conv) { poll(true); }
      setTimeout(function () { var f = $(".cwrap textarea"); if (f && !mobile) f.focus(); if (conv) scrollDown(); else $(".body").scrollTop = 0; }, 60);
    }
    schedulePoll();
  }
  function badge() {
    var b = $(".badge"); if (!b) return;
    b.textContent = unread > 9 ? "9+" : String(unread);
    b.classList.toggle("on", unread > 0 && !isOpen);
  }
  function scrollDown() { var b = $(".body"); if (b) b.scrollTop = b.scrollHeight + 999; }

  // ---------- fotos y documentos (attach.js se carga al abrir el chat) ----------
  var attP = null;
  function loadAttach() {
    if (attP) return attP;
    attP = new Promise(function (res) {
      var s = document.createElement("script"); s.src = ATT_SRC; s.async = true;
      s.onload = function () { if (conv) render(); mountPick(); res(); };
      s.onerror = function () { attP = null; res(); };
      document.head.appendChild(s);
    });
    return attP;
  }
  function mountPick() {
    var btn = sr && $(".clip"), tray = sr && $(".tray");
    if (!window.SHAttach || !btn || btn.__m) return;
    if (!pick) pick = SHAttach.create({ onChange: syncComp, onError: function (t) {
      var er = $(".card .err");
      if (er) { er.textContent = t; er.classList.add("on"); } else { msgs.push({ id: -2, sender: "system", body: "\u26a0\ufe0f " + t }); render(); }
    } });
    btn.__m = 1;
    pick.mount(tray, btn, $(".card textarea") || $(".comp textarea"));
    btn.parentNode.style.display = "";
    syncComp();
  }
  function syncComp() {
    var ta = $(".comp textarea"), b = $(".comp .snd"), tw = $(".trayw");
    if (tw) tw.classList.toggle("on", !!(pick && !sending && (pick.count() || pick.working())));
    if (b && ta) b.disabled = sending || !!(pick && pick.working()) || !(ta.value.trim() || (pick && pick.count()));
  }

  // ---------- vistas ----------
  function render() {
    var body = $(".body"), cw = $(".cwrap");
    if (!conv) {
      var tx = txt();
      body.innerHTML = '<div class="start">' +
        '<div class="row them"><div class="mav">SH</div><div class="b">' + tx.hello + "</div></div>" +
        (cfg.bot && cfg.topics ? chipsHtml("chips") : "") +
        '<form class="card" novalidate>' +
        "<h4>" + tx.h + "</h4>" +
        "<p>" + tx.p + "</p>" +
        (me ? '<div class="who"><i>' + esc(((me.first_name || me.name || me.email || "?") + "").slice(0, 1).toUpperCase()) + "</i><div><b>Signed in as " + esc(me.first_name || me.name || "customer") + "</b><span>" + esc(me.email) + "</span></div></div>"
          : '<label>Name <em>(optional)</em></label><input name="cname" autocomplete="name" maxlength="80">' +
        '<label class="lem">' + tx.em + '</label><input name="cemail" type="email" autocomplete="email" inputmode="email" maxlength="120"' + (cfg.open ? "" : " required") + ">") +
        '<label>Message</label><textarea name="cmsg" maxlength="2000" required placeholder="How can we help?"></textarea>' +
        '<div class="tray"></div><div class="addf" style="display:none"><button class="clip" type="button" aria-label="Attach photos or files"></button><span>Add photos or files</span></div>' +
        '<input class="hp" name="cweb" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<div class="err"></div><button class="go" type="submit">' + tx.go + "</button></form></div>";
      cw.innerHTML = '<div class="foot">Survivor Hand \u00b7 Live support</div>';
      var f = body.querySelector("form");
      f.addEventListener("submit", function (e) { e.preventDefault(); start(f); });
      mountPick();
      Array.prototype.forEach.call(body.querySelectorAll(".chips button"), function (b) {
        b.addEventListener("click", function () {
          var msg = f.querySelector("[name=cmsg]"), em = f.querySelector("[name=cemail]");
          msg.value = TOPICS[+b.getAttribute("data-topic")][1];
          if (!cfg.open && em && !em.value.trim()) { em.focus(); var er = f.querySelector(".err"); er.textContent = "Please enter your email so we can reply."; er.classList.add("on"); return; }
          start(f);
        });
      });
      f.querySelector("[name=cmsg]").addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); start(f); } });
      return;
    }
    var h = "";
    if (!cfg.open) h += '<div class="sys">We\'re away right now. ' + esc(cfg.next_text || "") + " You'll see our reply here and by email.</div>";
    var prev = null;
    msgs.forEach(function (m, i) {
      if (m.sender === "system") { h += '<div class="sys">' + rich(m.body) + "</div>"; prev = null; return; }
      var me = m.sender === "visitor";
      var next = msgs[i + 1];
      var lastOfGroup = !next || next.sender !== m.sender || next.name !== m.name;
      var isBot = m.sender === "bot";
      h += '<div class="row ' + (me ? "me" : "them") + '">' + (me ? "" : '<div class="mav' + (isBot ? " bot" : "") + (lastOfGroup ? "" : " h") + '">' + (isBot ? BOT_ICON : esc((m.name || "S").slice(0, 1).toUpperCase())) + "</div>") +
        '<div class="b">' + rich(m.body) + (m.files && window.SHAttach ? SHAttach.html(m.files, !!m.body) : "") + "</div></div>";
      if (lastOfGroup) h += '<div class="meta ' + (me ? "me" : "them") + '">' + (me ? "" : esc(m.name || "Support") + " \u00b7 ") + (m.id === "tmp" && m.files ? "Sending\u2026" : hhmm(m.created_at)) + "</div>";
      prev = m;
    });
    h += '<div class="typing"><div class="mav">\u2026</div><div class="b"><span></span><span></span><span></span></div></div>';
    body.innerHTML = h;
    if (status === "closed") {
      cw.innerHTML = '<div class="closed">This conversation was closed.<br><button type="button">Send another message</button></div>';
      cw.querySelector("button").addEventListener("click", function () { status = "open"; render(); var t = $(".cwrap textarea"); if (t) t.focus(); });
    } else if (!cw.querySelector(".comp")) {
      cw.innerHTML = (cfg.bot && cfg.topics ? chipsHtml("cchips") : "") + '<div class="trayw"><div class="tray"></div></div><div class="comp"><div class="clipw" style="display:none"><button class="clip" type="button" aria-label="Attach photos or files"></button></div><textarea rows="1" maxlength="2000" placeholder="' + (window.innerWidth < 360 ? "Message" : "Type your message") + '\u2026" aria-label="Message"></textarea><button class="snd" type="button" aria-label="Send" disabled>' + ICON_SEND + '</button></div><div class="foot">Survivor Hand \u00b7 <a class="mlink" href="' + MSG_URL + '">View all your messages</a></div>';
      var ta = cw.querySelector("textarea"), bt = cw.querySelector(".snd");
      var grow = function () { ta.style.height = "auto"; ta.style.height = Math.min(120, ta.scrollHeight + 2) + "px"; syncComp(); };
      ta.addEventListener("input", function () { grow(); if (rt && Date.now() - lastTypingSent > 2500 && ta.value.trim()) { lastTypingSent = Date.now(); rt.say("typing", { who: "visitor", text: ta.value.slice(0, 200) }); } });
      ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
      bt.addEventListener("click", send);
      mountPick();
      Array.prototype.forEach.call(cw.querySelectorAll(".cchips button"), function (b) {
        b.addEventListener("click", function () { ta.value = TOPICS[+b.getAttribute("data-topic")][1]; send(); });
      });
    }
    var cc = cw.querySelector(".cchips");
    if (cc) cc.style.display = msgs.some(function (m) { return m.sender === "agent"; }) ? "none" : "";
    scrollDown();
  }

  function start(f) {
    var err = f.querySelector(".err"), go = f.querySelector(".go");
    var q = function (n) { return f.querySelector("[name=" + n + "]"); };
    var name = me ? (me.name || "") : q("cname").value.trim(), email = me ? me.email : q("cemail").value.trim(), message = q("cmsg").value.trim();
    err.classList.remove("on");
    var fail = function (t) { err.textContent = t; err.classList.add("on"); };
    if (!message) return fail("Please type a message.");
    if (pick && pick.working()) return fail("One moment, your photo is almost ready.");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("Please enter a valid email.");
    if (!cfg.open && !email) return fail("Please enter your email so we can reply.");
    go.disabled = true;
    post({ action: "w_start", vt: vt(), name: name, email: email, message: message, page: location.href, referrer: document.referrer, hp: q("cweb").value, cust: me })
      .then(function (r) {
        conv = r.conv; ls("shChatConv", conv); topic = r.channel; status = "open";
        msgs = r.messages; lastId = msgs.length ? msgs[msgs.length - 1].id : 0;
        // la primera respuesta llega del servidor como un mensaje normal (burbuja)
        render(); connect(); botTyping();
        if (pick && pick.count()) send();
      })
      .catch(function (e) { go.disabled = false; fail(e.message); });
  }

  function send() {
    var ta = $(".cwrap textarea"), bt = $(".cwrap .snd");
    if (!ta || sending || (pick && pick.working())) return;
    var text = ta.value.trim(), withFiles = !!(pick && pick.count()); if (!text && !withFiles) return;
    sending = true; bt.disabled = true;
    var tmp = { id: "tmp", sender: "visitor", body: text, created_at: new Date().toISOString(), files: withFiles ? pick.local() : undefined };
    msgs = msgs.filter(function (m) { return m.id !== -2; });
    msgs.push(tmp); ta.value = ""; ta.style.height = "auto"; render();
    (withFiles ? pick.send(function (meta) { return post({ action: "w_files", vt: vt(), conv: conv, files: meta }); }) : Promise.resolve())
      .then(function (files) { return post({ action: "w_send", vt: vt(), conv: conv, text: text, files: files, page: location.href, cust: me }); })
      .then(function (r) {
        if (withFiles) pick.done(true);
        msgs = msgs.filter(function (m) { return m !== tmp; });
        add([r.message]);
      })
      .catch(function (e) {
        if (withFiles) pick.done(false);
        msgs = msgs.filter(function (m) { return m !== tmp; });
        if (/not found/i.test(e.message)) { reset(); return; }
        msgs.push({ id: -2, sender: "system", body: "\u26a0\ufe0f " + e.message });
        var t2 = $(".cwrap textarea"); if (t2) t2.value = text;
        render();
      })
      .then(function () { sending = false; syncComp(); });
  }
  function reset() { conv = null; ls("shChatConv", null); msgs = []; lastId = 0; if (rt) { rt.close(); rt = null; } render(); }

  function add(list, fromAgent) {
    var added = 0;
    (list || []).forEach(function (m) {
      if (typeof m.id === "number" && m.id > 0 && msgs.some(function (x) { return x.id === m.id; })) return;
      msgs.push(m); added++;
      if (m.id > lastId) lastId = m.id;
      if (m.sender === "agent" || m.sender === "bot") {
        typingOff();
        if (!isOpen || document.hidden) { unread++; badge(); }
        if (fromAgent !== false) beep();
      }
    });
    if (added) {
      msgs.sort(function (x, y) { var a = typeof x.id === "number" && x.id > 0 ? x.id : 1e15, b = typeof y.id === "number" && y.id > 0 ? y.id : 1e15; return a - b; });
      render();
    }
  }
  // mientras el asistente prepara su respuesta se ven los puntos de "escribiendo"
  function botTyping() {
    if (status === "closed" || msgs.some(function (m) { return m.sender === "agent" || m.sender === "bot"; })) return;
    setTimeout(function () {
      var t = $(".typing"); if (!t) return;
      t.classList.add("on"); var av = t.querySelector(".mav"); if (av) { av.className = "mav bot"; av.innerHTML = BOT_ICON; }
      scrollDown(); clearTimeout(agentTypingT); agentTypingT = setTimeout(typingOff, 5000);
    }, 250);
  }
  function typingOff() { var t = $(".typing"); if (t) t.classList.remove("on"); clearTimeout(agentTypingT); }

  function connect() {
    if (!topic || rt) return;
    rt = RT(topic, function (ev, p) {
      if (ev === "msg" && p) { if (p.sender === "visitor" && msgs.some(function (x) { return x.id === "tmp"; })) return; add([p]); }
      else if (ev === "status" && p) { status = p.status; render(); }
      else if (ev === "typing" && p && p.who === "agent") {
        var t = $(".typing"); if (t) { t.classList.add("on"); var a = t.querySelector(".mav"); if (a) { a.className = "mav"; a.textContent = (p.name || "S").slice(0, 1).toUpperCase(); } scrollDown(); }
        clearTimeout(agentTypingT); agentTypingT = setTimeout(typingOff, 6000);
      } else if (ev === "_joined") { poll(); }
      schedulePoll();
    });
  }
  function catchUp() { if (conv && !document.hidden) { poll(isOpen); schedulePoll(true); } }
  document.addEventListener("visibilitychange", catchUp);
  window.addEventListener("online", catchUp);
  // respaldo por si el tiempo real no conecta (redes que bloquean WebSocket)
  var pollAt = 0;
  function schedulePoll(force) {
    if (!conv) { clearTimeout(pollT); pollAt = 0; return; }
    var ms = rt && rt.ok() ? 60000 : isOpen ? 5000 : 20000;
    var due = Date.now() + ms;
    if (!force && pollAt && pollAt <= due) return; // ya hay una revisi\u00f3n pendiente igual o m\u00e1s pronto
    clearTimeout(pollT);
    pollAt = due;
    pollT = setTimeout(function () { pollAt = 0; poll().then(schedulePoll, schedulePoll); }, ms);
  }
  function poll(seen) {
    if (!conv) return Promise.resolve();
    var ids = msgs.filter(function (m) { return typeof m.id === "number" && m.id > 0; }).map(function (m) { return m.id; });
    var since = ids.length > 30 ? ids[ids.length - 31] : 0;
    return post({ action: "w_poll", vt: vt(), conv: conv, after: since, seen: !!(seen || isOpen) })
      .then(function (r) { if (r.status !== status && r.status) { status = r.status; render(); } add(r.messages, true); })
      .catch(function (e) { if (/not found/i.test(e.message)) reset(); });
  }

  // ---------- cliente con sesi\u00f3n iniciada en la tienda (Shopify lo firma a trav\u00e9s del app proxy) ----------
  var me = null;
  function whoami() {
    var root = (window.Shopify && Shopify.routes && Shopify.routes.root) || "/";
    var t = new Promise(function (res) { setTimeout(function () { res(null); }, 4000); });
    var f = fetch(root + "apps/ofertas/chat_me", { credentials: "same-origin", headers: { Accept: "application/json" } })
      .then(function (r) { return r.ok ? r.text() : ""; })
      .then(function (t2) { var j = JSON.parse(String(t2 || "").trim() || "{}"); return j && j.logged_in && j.email && /^[a-f0-9]{64}$/.test(j.sig || "") ? j : null; })
      .catch(function () { return null; });
    return Promise.race([f, t]);
  }

  // ---------- "Messages" del cliente: enlace y punto de no le\u00eddos en el men\u00fa de la cuenta ----------
  var MSG_URL = ((window.Shopify && Shopify.routes && Shopify.routes.root) || "/") + "apps/ofertas/messages";
  function msgBadges() {
    var v = ls("shChatVt");
    if (!me && !(v && /^[a-f0-9]{32,64}$/.test(v))) return;
    var body = { action: "m_list" }; if (me) body.cust = me; if (v) body.vt = v;
    post(body).then(function (r) {
      var n = r.unread || 0;
      var hc = document.querySelector(".sh-hmsg-count");
      if (hc) { hc.textContent = n > 9 ? "9+" : String(n); hc.style.display = n ? "" : "none"; }
      Array.prototype.forEach.call(document.querySelectorAll('a[href*="apps/ofertas/messages"]'), function (a) {
        if (a.hasAttribute("data-sh-hmsg")) return;
        var b = a.querySelector(".sh-msg-count");
        if (!n) { if (b) b.remove(); return; }
        if (!b) { b = document.createElement("span"); b.className = "sh-msg-count"; b.style.cssText = "display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;margin-left:6px;border-radius:9px;background:#ff931e;color:#fff;font-size:11px;font-weight:800;line-height:1;vertical-align:middle"; a.appendChild(b); }
        b.textContent = n > 9 ? "9+" : String(n);
      });
      if (n) replyToast(r.convs || [], n);
    }).catch(function () {});
  }
  // aviso en la tienda: "You have a new reply" (una vez por respuesta nueva; se puede cerrar)
  function replyToast(convs, n) {
    if (/\/apps\/ofertas\/messages/.test(location.pathname) || document.getElementById("sh-reply-toast")) return;
    var last = convs.filter(function (c) { return c.unread; }).map(function (c) { return c.last_msg_at; }).sort().pop() || "";
    if (!last || ls("shReplyToast") === last) return;
    var c = (cfg && cfg.color) || "#172e43", a = (cfg && cfg.accent) || "#ff931e", left = cfg && cfg.position === "left";
    var t = document.createElement("div");
    t.id = "sh-reply-toast";
    t.setAttribute("role", "status");
    t.style.cssText = "position:fixed;z-index:2147483000;bottom:136px;" + (left ? "left:20px;" : "right:20px;") + "width:320px;max-width:calc(100vw - 32px);background:#fff;border-radius:16px;box-shadow:0 14px 40px rgba(0,0,0,.2);padding:16px 16px 14px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#1f2937;border-top:4px solid " + a + ";opacity:0;transform:translateY(10px);transition:opacity .25s,transform .25s";
    t.innerHTML = '<button type="button" aria-label="Close" style="position:absolute;top:8px;' + (left ? "right" : "right") + ':8px;width:28px;height:28px;border:0;background:transparent;color:#9ca3af;font-size:20px;line-height:1;cursor:pointer">&times;</button>' +
      '<div style="font-weight:700;font-size:15px;color:' + c + ';padding-right:24px">You have ' + (n > 1 ? n + " new replies" : "a new reply") + ' from Survivor Hand</div>' +
      '<div style="font-size:13.5px;color:#6b7280;margin:4px 0 12px">Our team answered your message.</div>' +
      '<a href="' + MSG_URL + '" style="display:inline-block;background:' + a + ';color:#fff;text-decoration:none;font-weight:700;font-size:14px;padding:9px 18px;border-radius:999px">View message</a>';
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.style.opacity = "1"; t.style.transform = "none"; });
    var close = function () { ls("shReplyToast", last); t.style.opacity = "0"; setTimeout(function () { t.remove(); }, 250); };
    t.querySelector("button").addEventListener("click", close);
    t.querySelector("a").addEventListener("click", function () { ls("shReplyToast", last); });
    if (window.innerWidth < 600) { t.style.bottom = "124px"; t.style.left = "16px"; t.style.right = "16px"; t.style.width = "auto"; }
  }
  window.addEventListener("shchat-messages-read", function () { setTimeout(msgBadges, 500); });
  // bot\u00f3n "Messages" en la cabecera de la tienda, junto a Wishlist y Cart (con el n\u00famero de respuestas sin leer)
  function headerBtn() {
    if (document.querySelector(".header__action-item--messages")) return;
    var list = document.querySelector(".header__action-list");
    if (!list) return;
    var ref = list.querySelector(".header__action-item--wishlist") || list.querySelector(".header__action-item--cart");
    var it = document.createElement("div");
    it.className = "header__action-item header__action-item--messages";
    it.innerHTML = '<a class="header__action-item-link" data-sh-hmsg href="' + MSG_URL + '" aria-label="Messages" title="Your messages">' +
      '<div class="header__action-item-content"><div class="header__cart-icon icon-state"><span class="icon-state__primary">' +
      '<svg viewBox="0 0 24 22" width="21" height="19" aria-hidden="true" style="display:block"><path d="M4 2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8.5L6 20.5V16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M7 7.5h10M7 11h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
      '<span class="header__cart-count sh-hmsg-count" style="display:none">0</span></span></div></div></a>';
    if (ref) list.insertBefore(it, ref); else list.appendChild(it);
    // mismo estilo que los botones Wishlist y Cart del tema
    var st = document.createElement("style");
    st.textContent = "header.header .header__action-item--messages .header__cart-icon{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:#f6f2ee;transition:background-color .2s,transform .2s;position:relative}" +
      "header.header .header__action-item--messages:hover .header__cart-icon{background:rgba(255,147,30,.16);transform:translateY(-1px)}" +
      "@media (min-width:1000px) and (max-width:1699px){header.header .header__action-list>.header__action-item{padding-left:22px;padding-right:22px}header.header .header__action-list>.header__action-item:last-child{padding-right:0}header.header .header__action-list>.header__action-item--messages{padding-left:10px;padding-right:10px}}" +
      "header.header .header__action-item--messages .header__action-item-link{color:inherit}" +
      "header.header .header__search-bar-wrapper{flex-shrink:1;min-width:0}" +
      "@media (max-width:640px){header.header .header__action-list{margin-left:10px}header.header .header__logo{min-width:0}header.header .header__logo-image{max-width:112px!important}header.header .header__action-list>.header__action-item{padding-left:2px;padding-right:2px}header.header .header__action-item--messages .header__cart-icon,header.header .header__action-item--wishlist .header__cart-icon,header.header .header__action-item--cart .header__cart-icon{width:32px;height:32px}}" +
      "@media (max-width:360px){header.header .header__logo-image{max-width:92px!important}}";
    document.head.appendChild(st);
  }

  // ---------- arranque ----------
  // la barra de anuncios dice "Shop N brands": usa el mismo n\u00famero que el buscador del men\u00fa Brands
  function syncBrands() {
    var tries = 0, n = null, watched = [];
    var fix = function (el) {
      if (!n || el.children.length) return;
      var t = el.textContent, t2 = t.replace(/\b\d[\d,]*\+?(\s+brands)\b/i, n + "$1");
      if (t2 !== t) el.textContent = t2;
    };
    (function go() {
      var inp = document.querySelector('.bm__search input[placeholder]');
      var m = inp && /(\d[\d,]*)\s+brands/i.exec(inp.getAttribute("placeholder") || "");
      if (m) n = m[1].replace(/,/g, "");
      if (n) Array.prototype.forEach.call(document.querySelectorAll(".announcement-bar__content"), function (el) {
        fix(el);
        // la barra rota mensajes (vuelve a poner el texto original): se corrige cada vez, antes de pintarse
        if (watched.indexOf(el) < 0 && window.MutationObserver) { watched.push(el); new MutationObserver(function () { fix(el); }).observe(el, { childList: true, characterData: true, subtree: true }); }
      });
      if (++tries < 24) setTimeout(go, tries < 10 ? 300 : 1000);
    })();
  }

  function boot() {
    var dom = function () { headerBtn(); syncBrands(); };
    if (document.body) dom(); else document.addEventListener("DOMContentLoaded", dom);
    Promise.all([post({ action: "w_config" }), whoami()]).then(function (x) {
      cfg = x[0]; me = x[1]; cfgAt = Date.now();
      if (cfg.enabled) mount();
      if (!document.hidden) goLive();
    }).catch(function () {});
  }
  function mount() {
    if (mounted) return;
    mounted = true;
    var go = function () {
      build(); msgBadges();
      if (!cfg.enabled) host.style.display = "none";
      if (!conv) return;
      post({ action: "w_resume", vt: vt() }).then(function (r) {
        if (!r.conv) { reset(); return; }
        conv = r.conv; ls("shChatConv", conv); topic = r.channel; status = r.status;
        msgs = r.messages || []; lastId = msgs.length ? msgs[msgs.length - 1].id : 0;
        unread = r.unread || 0; badge(); render(); connect(); schedulePoll();
        if (isOpen || msgs.some(function (m) { return m.files; })) loadAttach();
      }).catch(function () {});
    };
    if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
  }

  // ---------- estado en vivo: si el equipo cambia online/offline, horario, textos o colores, se ve sin recargar ----------
  // La base avisa por el canal "shchat-status"; el aviso no trae datos, solo hace volver a pedir la configuraci\u00f3n al servidor.
  var mounted = false, live = null, liveOk = false, cfgAt = 0, cfgReq = 0, cfgGot = 0, soonT = null, tickT = null, hideT = null;
  function refreshCfg() {
    var n = ++cfgReq; cfgAt = Date.now();
    return post({ action: "w_config" }).then(function (d) { if (n > cfgGot) { cfgGot = n; applyCfg(d); } }).catch(function () {});
  }
  function refreshSoon() {
    if (soonT) return;
    soonT = setTimeout(function () { soonT = null; refreshCfg(); }, Math.max(100 + Math.random() * 400, 2000 - (Date.now() - cfgAt)));
  }
  function applyCfg(d) {
    if (!d || typeof d.enabled !== "boolean") return;
    var key = function (c) { return JSON.stringify(c, function (k, v) { return k === "agents_online" ? undefined : v; }); };
    if (cfg && key(cfg) === key(d)) return;
    cfg = d;
    if (!sr) { if (cfg.enabled) mount(); return; }
    if (!cfg.enabled && isOpen) toggle(false);
    host.style.display = cfg.enabled ? "" : "none";
    if (cfg.enabled) paint();
  }
  // cambia solo lo necesario: no borra lo que el cliente est\u00e9 escribiendo
  function paint() {
    var t = txt(), off = !cfg.open;
    var put = function (sel, html) { var e = $(sel); if (e) e.innerHTML = html; };
    var dot = function (sel) { var e = $(sel); if (e) e.classList.toggle("off", off); };
    $("style").textContent = css(cfg.color || "#14532d");
    $(".panel").setAttribute("aria-label", cfg.title);
    put(".hd .t b", esc(cfg.title)); put(".st", esc(statusLine())); put(".hours span", "Live chat hours: " + esc(cfg.hours_text)); put(".teaser span", t.teaser);
    dot(".av .s"); dot(".hours i"); dot(".fab .dot");
    if (conv) {
      var b = $(".body"), y = b.scrollTop, end = b.scrollHeight - y - b.clientHeight < 80;
      render();
      if (!end) b.scrollTop = y;
      return;
    }
    put(".start > .row .b", t.hello); put(".card h4", t.h); put(".card p", t.p); put(".card .lem", t.em); put(".card .go", t.go);
    var em = $(".card [name=cemail]"), er = $(".card .err");
    if (em) em.required = off;
    if (er) er.classList.remove("on");
  }
  function goLive() {
    clearTimeout(hideT);
    if (!live) live = RT("shchat-status", function (ev, p) {
      if (ev === "config") refreshSoon();
      else if (ev === "_joined") { if ((p && p.again) || Date.now() - cfgAt > 3000) refreshSoon(); liveOk = true; tick(); }
      else if (ev === "_left" && liveOk) { liveOk = false; tick(); } // solo al caerse: los reintentos no reinician el respaldo
    });
    tick();
  }
  // respaldo: cada 5 min en punto (para la hora de abrir y cerrar), o cada minuto si la conexi\u00f3n en vivo no entra
  function tick() {
    clearTimeout(tickT);
    if (document.hidden) return;
    var five = 300000, ms = live && live.ok() ? five - (Date.now() % five) + 1000 + Math.random() * 4000 : 60000;
    tickT = setTimeout(function () { refreshCfg(); tick(); }, ms);
  }
  document.addEventListener("visibilitychange", function () {
    if (!cfg) return;
    if (document.hidden) { clearTimeout(tickT); clearTimeout(hideT); hideT = setTimeout(function () { if (live) { live.close(); live = null; } }, 30000); return; }
    if (Date.now() - cfgAt > 2000) refreshCfg();
    goLive();
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted && cfg) refreshCfg(); });

  // API m\u00ednima para abrir el chat desde un bot\u00f3n del tema: <a href="#chat" onclick="SurvivorhandChat.open()">
  window.SurvivorhandChat = { open: function () { if (sr) toggle(true); }, close: function () { if (sr) toggle(false); } };
  if (location.hash === "#chat") setTimeout(function () { window.SurvivorhandChat.open(); }, 800);
  boot();
})();
