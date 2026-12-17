/* Survivorhand Chat - "Messages" page for customers (survivorhand.com/apps/ofertas/messages).
   Shows the customer's conversations with the team and lets them reply here, without the floating chat.
   Customer-facing text in English. */
(function () {
  "use strict";
  var root = document.getElementById("sh-messages");
  if (!root || root.__shm) return;
  root.__shm = true;

  var FN = "https://rydozqmsujpkfvrgovok.supabase.co/functions/v1/chat";
  var ME = window.SH_MSG_ME && window.SH_MSG_ME.logged_in ? window.SH_MSG_ME : null;
  var LOGIN = window.SH_MSG_LOGIN || "/account/login";
  var ATT_SRC = ((document.currentScript && document.currentScript.src) || "https://yatka10.github.io/survivorhand-sync/chat/messages.js").replace(/messages\.js.*$/, "attach.js?v=2");
  var pick = null;
  var NAVY = "#172e43", ORANGE = "#ff931e";

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function vt() { var v = ls("shChatVt"); return v && /^[a-f0-9]{32,64}$/.test(v) ? v : ""; }
  // secure link from the reply email (?c=<conversation>&t=<token>): access to that conversation only
  var LINK = null;
  try {
    var qs = new URLSearchParams(location.search);
    if (/^[0-9a-f-]{36}$/.test(qs.get("c") || "") && /^[a-f0-9]{32}$/.test(qs.get("t") || "")) { LINK = { c: qs.get("c"), t: qs.get("t") }; sessionStorage.setItem("shmLink", JSON.stringify(LINK)); }
    else LINK = JSON.parse(sessionStorage.getItem("shmLink") || "null");
  } catch (e) {}
  function auth(o) { o = o || {}; if (ME) o.cust = ME; var v = vt(); if (v) o.vt = v; if (LINK) { o.lc = LINK.c; o.lt = LINK.t; } return o; }
  function post(body) {
    return fetch(FN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.error) throw new Error(j.error || "Something went wrong. Please try again."); return j; }); });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function rich(s) { return esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, '<a href="$1" target="_blank" rel="noopener nofollow">$1</a>').replace(/\n/g, "<br>"); }
  function when(iso) {
    var d = new Date(iso), now = new Date(), s = (now - d) / 1000;
    if (s < 60) return "just now";
    if (s < 3600) return Math.round(s / 60) + " min ago";
    if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    var y = new Date(); y.setDate(now.getDate() - 1);
    if (d.toDateString() === y.toDateString()) return "Yesterday";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: d.getFullYear() === now.getFullYear() ? undefined : "numeric" });
  }
  function stamp(iso) { return new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }
  function openChat() { if (window.SurvivorhandChat) window.SurvivorhandChat.open(); else location.hash = "chat"; }

  var css = [
    "#sh-messages{color:#1f2937;font-size:15px;line-height:1.5}",
    "#sh-messages *{box-sizing:border-box}",
    ".shm-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:20px}",
    ".shm-head h1{margin:0;font-size:30px;line-height:1.15;letter-spacing:-.4px;color:" + NAVY + "}",
    ".shm-head p{margin:6px 0 0;color:#6b7280;font-size:15px}",
    ".shm-btn{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px;border:0;border-radius:999px;background:" + ORANGE + ";color:#fff;font-weight:700;font-size:14.5px;cursor:pointer;text-decoration:none;white-space:nowrap}",
    ".shm-btn:hover{filter:brightness(.95)}",
    ".shm-btn.ghost{background:#fff;color:" + NAVY + ";box-shadow:inset 0 0 0 1.5px #d6dbe2}",
    ".shm-box{display:grid;grid-template-columns:340px 1fr;background:#fff;border:1px solid #e5e8ec;border-radius:18px;overflow:hidden;box-shadow:0 6px 24px rgba(23,46,67,.07);height:min(680px,calc(100vh - 220px));min-height:440px}",
    ".shm-list{border-right:1px solid #eef0f3;overflow-y:auto;background:#fafbfc}",
    ".shm-item{display:block;width:100%;text-align:left;border:0;background:transparent;padding:16px 18px;border-bottom:1px solid #eef0f3;cursor:pointer;position:relative;font:inherit;color:inherit}",
    ".shm-item:hover{background:#f3f5f8}",
    ".shm-item.sel{background:#fff4e6;box-shadow:inset 3px 0 0 " + ORANGE + "}",
    ".shm-item .t{display:flex;gap:8px;align-items:baseline}",
    ".shm-item b{flex:1;min-width:0;font-size:14.5px;color:" + NAVY + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".shm-item time{font-size:12px;color:#9ca3af;white-space:nowrap}",
    ".shm-item .p{font-size:13.5px;color:#6b7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px;padding-right:26px}",
    ".shm-item.unread b,.shm-item.unread .p{color:#111827;font-weight:700}",
    ".shm-dot{position:absolute;right:18px;bottom:18px;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:" + ORANGE + ";color:#fff;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center}",
    ".shm-tag{display:inline-block;margin-top:7px;font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:6px;background:#eef1f5;color:#4b5563}",
    ".shm-tag.new{background:#fff1dc;color:#b45309}.shm-tag.ok{background:#dcfce7;color:#166534}",
    ".shm-thread{display:flex;flex-direction:column;min-width:0;min-height:0;background:#f6f7f9}",
    ".shm-th{display:flex;align-items:center;gap:12px;padding:14px 18px;background:#fff;border-bottom:1px solid #eef0f3}",
    ".shm-th .x{flex:1;min-width:0}",
    ".shm-th b{display:block;color:" + NAVY + ";font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".shm-th span{font-size:12.5px;color:#6b7280}",
    ".shm-back{display:none;width:38px;height:38px;border-radius:10px;border:0;background:#f3f4f6;cursor:pointer;align-items:center;justify-content:center;color:" + NAVY + "}",
    ".shm-msgs{flex:1;overflow-y:auto;padding:20px 18px 8px}",
    ".shm-m{display:flex;margin:4px 0}",
    ".shm-m.me{justify-content:flex-end}",
    ".shm-b{max-width:min(560px,80%);padding:10px 14px;border-radius:18px;overflow-wrap:anywhere;font-size:14.5px;line-height:1.45}",
    ".shm-m.me .shm-b{background:" + NAVY + ";color:#fff;border-bottom-right-radius:6px}",
    ".shm-m.them .shm-b{background:#fff;color:#1f2937;border:1px solid #e9ecf0;border-bottom-left-radius:6px}",
    ".shm-b a{color:inherit;text-decoration:underline}",
    ".shm-meta{font-size:11.5px;color:#9ca3af;margin:2px 4px 10px}",
    ".shm-meta.me{text-align:right}",
    ".shm-meta b{color:#4b5563;font-weight:700}",
    ".shm-comp{background:#fff;border-top:1px solid #eef0f3;padding:12px 14px}",
    ".shm-cbox{display:flex;gap:8px;align-items:flex-end;border:1.5px solid #e5e7eb;border-radius:16px;padding:6px 6px 6px 14px;background:#fff}",
    ".shm-cbox:focus-within{border-color:" + ORANGE + ";box-shadow:0 0 0 3px rgba(255,147,30,.18)}",
    ".shm-cbox textarea{flex:1;border:0;outline:none;resize:none;font:inherit;font-size:15px;line-height:1.45;min-height:38px;max-height:160px;padding:8px 0;background:transparent;color:#111827;box-shadow:none}",
    ".shm-send{width:42px;height:42px;border-radius:12px;border:0;background:" + ORANGE + ";color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0}",
    ".shm-send:disabled{background:#e5e7eb;color:#9ca3af;cursor:default}",
    ".shm-clipw{position:relative;flex-shrink:0;display:flex;margin-left:-8px}",
    ".shm-clip{width:38px;height:42px;border:0;border-radius:12px;background:transparent;color:#6b7280;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}",
    ".shm-clip:hover{color:" + NAVY + ";background:#f3f4f6}",
    ".shm-note{font-size:12.5px;color:#92400e;background:#fef3c7;padding:8px 12px;border-radius:10px;margin-bottom:8px}",
    ".shm-err{font-size:13px;color:#b91c1c;margin-top:6px;min-height:0}",
    ".shm-empty{display:flex;flex:1;align-items:center;justify-content:center;text-align:center;color:#6b7280;padding:30px}",
    ".shm-empty .ic{width:68px;height:68px;border-radius:20px;background:#fff4e6;color:" + ORANGE + ";display:flex;align-items:center;justify-content:center;margin:0 auto 14px}",
    ".shm-empty h2{margin:0 0 6px;font-size:19px;color:" + NAVY + "}",
    ".shm-empty p{margin:0 auto 18px;max-width:380px}",
    ".shm-card{background:#fff;border:1px solid #e5e8ec;border-radius:18px;padding:40px 24px;box-shadow:0 6px 24px rgba(23,46,67,.07)}",
    ".shm-banner{display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap;background:#eef4fb;color:#1e3a5f;border-radius:12px;padding:10px 14px;margin-bottom:14px;font-size:14px}",
    ".shm-banner a{color:" + NAVY + ";font-weight:700}",
    ".shm-loading{padding:60px;text-align:center;color:#9ca3af}",
    "@media (max-width:820px){",
    " .shm-head h1{font-size:25px}",
    " .shm-box{grid-template-columns:1fr;height:calc(100vh - 170px);min-height:420px}",
    " .shm-box.open .shm-list{display:none}",
    " .shm-box:not(.open) .shm-thread{display:none}",
    " .shm-back{display:flex}",
    " .shm-list{border-right:0}",
    " .shm-b{max-width:86%}",
    " .shm-btn{height:40px;padding:0 14px;font-size:14px}",
    "}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var I_CHAT = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.8 7L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/></svg>';
  var I_SEND = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4l17.45-7.48a1 1 0 0 0 0-1.84L3.4 3.6a.99.99 0 0 0-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z"/></svg>';
  var I_BACK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
  var I_PLUS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';

  var S = { convs: [], sel: null, thread: null, sending: false };
  var hello = ME && ME.first_name ? "Hi " + esc(ME.first_name) + "! " : "";

  root.innerHTML =
    '<div class="shm-head"><div><h1>Messages</h1><p>' + hello + 'Your conversations with the Survivor Hand team.</p></div>' +
    '<button class="shm-btn" type="button" id="shm-ask">' + I_PLUS + ' Ask a question</button></div>' +
    '<div id="shm-body"><div class="shm-loading">Loading your messages\u2026</div></div>';
  document.getElementById("shm-ask").addEventListener("click", openChat);
  try { document.title = "Messages \u2013 Survivor Hand"; } catch (e) {}

  function loadList(keepSel) {
    if (!ME && !vt() && !LINK) return renderEmpty();
    return post(auth({ action: "m_list" })).then(function (r) {
      S.convs = r.convs || [];
      if (!S.convs.length) return renderEmpty();
      if (!document.getElementById("shm-box")) renderShell();
      renderList();
      var want = keepSel && S.sel ? S.sel : ((location.hash.match(/^#c=([0-9a-f-]{36})/) || [])[1] || (LINK && LINK.c));
      if (!S.sel) {
        var first = want && S.convs.some(function (c) { return c.id === want; }) ? want : (window.innerWidth > 820 ? S.convs[0].id : null);
        if (first) openConv(first);
      }
    }).catch(function (e) {
      document.getElementById("shm-body").innerHTML = '<div class="shm-card shm-empty"><div><h2>We couldn\'t load your messages</h2><p>' + esc(e.message) + '</p><button class="shm-btn ghost" type="button" id="shm-retry">Try again</button></div></div>';
      document.getElementById("shm-retry").onclick = function () { loadList(); };
    });
  }
  function renderEmpty() {
    var body = document.getElementById("shm-body");
    if (!ME) {
      body.innerHTML = '<div class="shm-card shm-empty"><div><div class="ic">' + I_CHAT + '</div><h2>Sign in to see your messages</h2><p>Replies from our team show up here. Sign in with the email you used on Survivor Hand.</p>' +
        '<a class="shm-btn" href="' + esc(LOGIN) + '?return_url=' + encodeURIComponent(location.pathname) + '">Sign in</a> &nbsp; <button class="shm-btn ghost" type="button" id="shm-ask2">Ask a question</button></div></div>';
    } else {
      body.innerHTML = '<div class="shm-card shm-empty"><div><div class="ic">' + I_CHAT + '</div><h2>No messages yet</h2><p>Have a question about a product, shipping or an order? Send us a message and our team\'s replies will show up here.</p><button class="shm-btn" type="button" id="shm-ask2">' + I_PLUS + ' Ask a question</button></div></div>';
    }
    document.getElementById("shm-ask2").addEventListener("click", openChat);
  }
  function renderShell() {
    document.getElementById("shm-body").innerHTML =
      (!ME ? '<div class="shm-banner"><span>You\'re seeing the messages sent from this browser.</span><a href="' + esc(LOGIN) + '?return_url=' + encodeURIComponent(location.pathname) + '">Sign in to see all your messages</a></div>' : "") +
      '<div class="shm-box" id="shm-box"><div class="shm-list" id="shm-list"></div><div class="shm-thread" id="shm-thread"><div class="shm-empty"><div><div class="ic">' + I_CHAT + '</div><h2>Select a conversation</h2><p>Pick a conversation to read our replies.</p></div></div></div></div>';
  }
  function renderList() {
    var box = document.getElementById("shm-list"); if (!box) return;
    box.innerHTML = S.convs.map(function (c) {
      var tag = c.status === "closed" ? '<span class="shm-tag ok">Resolved</span>' : c.from_team ? '<span class="shm-tag new">Team replied</span>' : '<span class="shm-tag">Waiting for reply</span>';
      return '<button type="button" class="shm-item' + (c.id === S.sel ? " sel" : "") + (c.unread ? " unread" : "") + '" data-id="' + c.id + '">' +
        '<div class="t"><b>' + esc(c.subject) + '</b><time>' + esc(when(c.last_msg_at)) + '</time></div>' +
        '<div class="p">' + (c.from_team ? "Survivor Hand: " : "You: ") + esc(c.last_preview || "") + '</div>' + tag +
        (c.unread ? '<span class="shm-dot">' + c.unread + '</span>' : "") + '</button>';
    }).join("");
    Array.prototype.forEach.call(box.querySelectorAll(".shm-item"), function (b) { b.addEventListener("click", function () { openConv(b.getAttribute("data-id")); }); });
  }
  function openConv(id) {
    if (pick && S.sel !== id) pick.clear();
    S.sel = id;
    try { history.replaceState(null, "", "#c=" + id); } catch (e) {}
    var bx = document.getElementById("shm-box"); if (bx) bx.classList.add("open");
    renderList();
    var th = document.getElementById("shm-thread");
    if (!S.thread || S.thread.id !== id) th.innerHTML = '<div class="shm-loading">Loading\u2026</div>';
    return post(auth({ action: "m_get", conv: id })).then(function (r) {
      if (S.sel !== id) return;
      var fresh = !S.thread || S.thread.id !== id || r.messages.length !== S.thread.messages.length;
      S.thread = r;
      var c = S.convs.filter(function (x) { return x.id === id; })[0];
      if (c && c.unread) { c.unread = 0; renderList(); badgeRefresh(); }
      if (fresh) renderThread();
    }).catch(function (e) { th.innerHTML = '<div class="shm-empty"><div><h2>Couldn\'t open this conversation</h2><p>' + esc(e.message) + '</p></div></div>'; });
  }
  function renderThread() {
    var t = S.thread, th = document.getElementById("shm-thread"); if (!t || !th) return;
    var c = S.convs.filter(function (x) { return x.id === t.id; })[0] || {};
    var keep = (document.getElementById("shm-ta") || {}).value || "";
    var html = "";
    t.messages.forEach(function (m, i) {
      if (m.sender === "system") return;
      var me = m.sender === "visitor";
      var nx = t.messages[i + 1];
      var last = !nx || nx.sender !== m.sender;
      html += '<div class="shm-m ' + (me ? "me" : "them") + '"><div class="shm-b">' + rich(m.body) + (m.files && window.SHAttach ? SHAttach.html(m.files, !!m.body) : "") + '</div></div>';
      if (last) html += '<div class="shm-meta' + (me ? " me" : "") + '">' + (me ? "You" : "<b>" + esc(m.name || "Survivor Hand") + "</b>") + " \u00b7 " + esc(stamp(m.created_at)) + '</div>';
    });
    th.innerHTML =
      '<div class="shm-th"><button class="shm-back" type="button" id="shm-back" aria-label="Back">' + I_BACK + '</button><div class="x"><b>' + esc(c.subject || "Conversation") + '</b><span>Started ' + esc(stamp(t.created_at)) + (t.status === "closed" ? " \u00b7 Resolved" : "") + '</span></div></div>' +
      '<div class="shm-msgs" id="shm-msgs">' + html + '</div>' +
      '<div class="shm-comp">' + (t.status === "closed" ? '<div class="shm-note">This conversation was marked as resolved. Send a message to reopen it.</div>' : "") +
      '<div id="shm-tray"></div><div class="shm-cbox">' + (window.SHAttach ? '<div class="shm-clipw"><button class="shm-clip" type="button" id="shm-clip" aria-label="Attach photos or files" title="Attach photos or files"></button></div>' : "") + '<textarea id="shm-ta" rows="1" maxlength="2000" placeholder="Write a reply\u2026" aria-label="Reply"></textarea><button class="shm-send" type="button" id="shm-send" disabled aria-label="Send">' + I_SEND + '</button></div><div class="shm-err" id="shm-err"></div></div>';
    var ta = document.getElementById("shm-ta"), sb = document.getElementById("shm-send");
    ta.value = keep;
    var grow = function () { ta.style.height = "auto"; ta.style.height = Math.min(160, ta.scrollHeight) + "px"; syncSend(); };
    if (window.SHAttach) {
      if (!pick) pick = SHAttach.create({ onChange: syncSend, onError: function (t) { var er = document.getElementById("shm-err"); if (er) er.textContent = t; } });
      pick.mount(document.getElementById("shm-tray"), document.getElementById("shm-clip"), ta);
    }
    grow();
    ta.addEventListener("input", grow);
    ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && window.innerWidth > 820) { e.preventDefault(); send(); } });
    sb.addEventListener("click", send);
    document.getElementById("shm-back").addEventListener("click", function () {
      S.sel = null; S.thread = null;
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
      document.getElementById("shm-box").classList.remove("open"); renderList();
    });
    var m = document.getElementById("shm-msgs"); m.scrollTop = m.scrollHeight;
  }
  function syncSend() {
    var ta = document.getElementById("shm-ta"), sb = document.getElementById("shm-send"); if (!ta || !sb) return;
    sb.disabled = S.sending || !!(pick && pick.working()) || !(ta.value.trim() || (pick && pick.count()));
  }
  function send() {
    var ta = document.getElementById("shm-ta"); if (!ta || S.sending || (pick && pick.working())) return;
    var text = ta.value.trim(), withFiles = !!(pick && pick.count()); if (!text && !withFiles) return;
    S.sending = true; document.getElementById("shm-send").disabled = true; document.getElementById("shm-err").textContent = "";
    var id = S.thread.id;
    if (withFiles) document.getElementById("shm-err").textContent = "Sending your files\u2026";
    (withFiles ? pick.send(function (meta) { return post(auth({ action: "m_files", conv: id, files: meta })); }) : Promise.resolve()).then(function (files) {
      return post(auth({ action: "m_send", conv: id, text: text, files: files, page: location.href }));
    }).then(function (r) {
      S.sending = false;
      if (withFiles) pick.done(true);
      if (S.thread && S.thread.id === id) {
        S.thread.messages.push(r.message); S.thread.status = "open";
        var c = S.convs.filter(function (x) { return x.id === id; })[0];
        if (c) { c.last_preview = text || "Attachment"; c.from_team = false; c.last_msg_at = r.message.created_at; c.status = "open"; }
        document.getElementById("shm-ta").value = "";
        renderThread(); renderList();
        var t2 = document.getElementById("shm-ta"); if (t2) t2.focus();
      }
    }).catch(function (e) {
      S.sending = false;
      if (withFiles) pick.done(false);
      var er = document.getElementById("shm-err"); if (er) er.textContent = e.message;
      syncSend();
    });
  }
  // the unread dot on the account menu link (added by the chat bubble script) refreshes when messages are read here
  function badgeRefresh() { try { window.dispatchEvent(new Event("shchat-messages-read")); } catch (e) {} }

  // keep up to date while the page is open
  setInterval(function () {
    if (document.hidden || S.sending) return;
    if (S.sel) openConv(S.sel);
    loadList(true);
  }, 15000);

  var as = document.createElement("script");
  as.src = ATT_SRC; as.onload = as.onerror = function () { loadList(); };
  document.head.appendChild(as);
})();
