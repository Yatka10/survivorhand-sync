(() => {
  const FN = window.EBP_FN || "https://rydozqmsujpkfvrgovok.supabase.co/functions/v1/ebay-precios";
  const $ = (id) => document.getElementById(id), esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const store = { get: () => { try { return localStorage.getItem("ebp") || ""; } catch { return mem; } }, set: (v) => { mem = v; try { v ? localStorage.setItem("ebp", v) : localStorage.removeItem("ebp"); } catch { /* */ } } }; let mem = "";
  const fmt = (n) => Number(n ?? 0).toLocaleString("es-CO"), m = (n) => n == null ? "–" : (n < 0 ? "−$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const when = (d) => d ? new Date(d).toLocaleString("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "–";
  let tt; const toast = (t, bad) => { const e = $("toast"); e.textContent = t; e.className = bad ? "ba" : ""; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => (e.hidden = true), bad ? 6500 : 3200); };
  const S = { s: null, page: "res", run: null, t: null, sel: new Set(), a: { g: "", q: "", off: 0 }, i: { f: "", q: "", off: 0 }, r: { g: "", q: "", off: 0 } };
  const K = { price_up: ["Sube", "ok"], price_down: ["Baja", "wa"], price_ext: ["Cambiado por fuera", "ba"], bo_up: ["Best Offer sube", "in"], bo_down: ["Best Offer baja", "in"], bo_set: ["Best Offer sin límite", "in"], bo_off: ["Quitar Best Offer", "ba"], bo_on: ["Activar Best Offer", "in"] };
  const E = { proposed: ["Por aprobar", "wa"], held: ["Cambio grande", "wa"], pending: ["En cola", "in"], applied: ["Aplicado", "ok"], error: ["Falló", "ba"], skipped: ["No se cambió", ""], info: ["Aviso", ""] };
  const R = { read: ["Leyendo eBay", "in"], apply: ["Cambiando en eBay", "in"], preview: ["Por aprobar", "wa"], done: ["Terminada", "ok"], error: ["Falló", "ba"], cancelada: ["Cancelada", ""], reemplazada: ["Reemplazada", ""] };
  const ST = { ok: "Precio correcto", subir: "Debe subir", bajar: "Debe bajar", revisar: "Por revisar", noexiste: "No está en BRK", omitido: "No se toca" };
  const BT = { ok: "Correcto", subir: "Acepta por debajo de la ganancia", bajar: "Puede aceptar menos", quitar: "No alcanza: hay que quitarlo", falta: "Activo sin límite correcto", apagado: "Aplica, pero está apagado", no: "No aplica", sinmap: "Activo sin MAP" };
  const pill = ([t, c]) => `<span class="pill ${c}">${t}</span>`, busy = (r) => r && ["read", "apply"].includes(r.status), n = (o, k) => Number(o?.[k] ?? 0), adm = () => S.s?.me.role === "admin";

  async function call(action, x = {}) {
    let r; try { r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", ...(store.get() ? { Authorization: "Bearer " + store.get() } : {}) }, body: JSON.stringify({ action, ...x }) }); } catch { throw new Error("No hay conexión. Revisa tu internet."); }
    const j = await r.json().catch(() => ({ error: "El servidor no respondió bien. Intenta otra vez." }));
    if (j.login) { store.set(""); gate(j.error); }
    if (!r.ok || j.error) throw new Error(j.error || "Error " + r.status);
    return j;
  }
  const act = (b, f) => b && (b.onclick = async () => { b.disabled = true; try { await f(b); } catch (e) { toast(e.message, true); } b.disabled = false; });
  // acciones que cambian eBay: se confirman tocando dos veces
  const arm = (b, txt, f) => { if (!b) return; const o = b.textContent; let t = null; const back = () => { t = null; b.textContent = o; b.classList.remove("red"); }; b.onclick = async () => { if (!t) { b.textContent = txt; b.classList.add("red"); t = setTimeout(back, 6000); return; } clearTimeout(t); back(); b.disabled = true; try { await f(); } catch (e) { toast(e.message, true); } b.disabled = false; }; };
  const pager = (el, c, off, go, L = 50) => { el.innerHTML = c ? `<span class="mut num">${fmt(off + 1)} a ${fmt(Math.min(off + L, c))} de ${fmt(c)}</span><div class="row"><button class="btn b2" ${off ? "" : "disabled"}>Anterior</button><button class="btn b2" ${off + L < c ? "" : "disabled"}>Siguiente</button></div>` : ""; const b = el.querySelectorAll("button"); if (b.length) { b[0].onclick = () => go(off - L); b[1].onclick = () => go(off + L); } };
  const deb = (f) => { let t; return () => { clearTimeout(t); t = setTimeout(f, 350); }; };

  // ---------- entrada ----------
  function gate(msg) {
    clearTimeout(S.t); const code = new URLSearchParams(location.hash.slice(1)).get("activar"), first = code != null;
    $("app").hidden = true; $("gate").hidden = false; $("gC").hidden = !first; $("gT").textContent = first ? "Activar la app" : "Precios eBay"; $("gD").textContent = first ? "Crea tu usuario de administrador." : "Entra con tu usuario."; $("gB").textContent = first ? "Crear y entrar" : "Entrar"; if (code) $("gc").value = code;
    $("gp").autocomplete = first ? "new-password" : "current-password"; $("gE").hidden = !msg; $("gE").textContent = msg || "";
    $("gF").onsubmit = async (e) => { e.preventDefault(); $("gB").disabled = true; $("gE").hidden = true; try { const j = await call(first ? "setup" : "login", { name: $("gn").value, pass: $("gp").value, code: $("gc").value }); store.set(j.token); $("gp").value = ""; history.replaceState(null, "", location.pathname); start(); } catch (x) { $("gE").textContent = x.message; $("gE").hidden = false; } $("gB").disabled = false; };
  }
  async function start() {
    const h = new URLSearchParams(location.hash.slice(1)), back = h.get("ebay");
    if (!store.get()) return gate();
    try { await load(); } catch (e) { if (!store.get()) return; $("gate").hidden = true; $("app").hidden = false; $("p-res").innerHTML = `<div class="ban ba"><b>No se pudo cargar</b><p>${esc(e.message)}</p><button class="btn b2 mt" onclick="location.reload()">Reintentar</button></div>`; return; }
    $("gate").hidden = true; $("app").hidden = false;
    if (back) { history.replaceState(null, "", location.pathname); go(back === "ok" ? "res" : "aju"); toast({ ok: "Cuenta de eBay conectada", cancelado: "No se dio el permiso en eBay", vencido: "El intento venció. Toca Conectar otra vez.", error: "eBay no completó la conexión: " + (S.s.ebay.error || "") }[back] || "", back !== "ok"); } else go(S.page);
  }
  async function load() {
    clearTimeout(S.t); S.s = await call("status"); const r = S.s.runs[0], o = r?.status === "preview" || r?.status === "apply" ? n(r.stats.es, "proposed") + n(r.stats.es, "held") : 0;
    $("nA").hidden = !o; $("nA").textContent = o > 999 ? "999+" : o; $("sub").textContent = S.s.ebay.connected ? "Cuenta " + (S.s.ebay.seller || "conectada") : "eBay sin conectar";
    if (S.s.runs.some(busy)) S.t = setTimeout(async () => { try { await load(); if (["res"].includes(S.page)) draw(); if (S.page === "apr" && !S.s.runs.some(busy)) draw(); } catch { /* se reintenta al tocar */ } }, 8000);
  }
  function go(p) { S.page = p; document.querySelectorAll("#nav button").forEach((b) => { b.classList.toggle("on", b.dataset.p === p); b.toggleAttribute("aria-current", b.dataset.p === p); }); ["res", "apr", "art", "rep", "aju"].forEach((x) => ($("p-" + x).hidden = x !== p)); S.run = null; draw(); scrollTo(0, 0); }
  const draw = () => ({ res: summary, apr: approve, art: items, rep: reports, aju: settings })[S.page]();
  document.querySelectorAll("#nav button").forEach((b) => (b.onclick = async () => { go(b.dataset.p); try { await load(); if (S.page !== "art" && !$("p-aju").contains(document.activeElement)) draw(); } catch (e) { toast(e.message, true); } }));
  $("out").onclick = async () => { await call("logout").catch(() => {}); store.set(""); gate(); };

  // ---------- resumen ----------
  function summary() {
    const { config: c, runs, stats: s, costs, ebay } = S.s, r = runs[0], run = runs.find(busy), good = runs.find((x) => x.stats?.articulos), pr = r?.status === "preview", w = n(r?.stats.es, "proposed"), h = n(r?.stats.es, "held");
    const pct = run?.status === "read" ? run.pages ? Math.min(99, Math.round((run.next_page - 1) / run.pages * 100)) + "%" : "empezando" : "";
    const paused = c.pause_until && new Date(c.pause_until) > new Date();
    $("p-res").innerHTML = (!ebay.connected ? `<div class="ban in"><b>Falta conectar la cuenta de eBay</b><p>Sin eso la app no puede leer los artículos ni los precios.</p>${adm() ? `<button class="btn mt" id="rC">Ir a conectar</button>` : ""}</div>` : "")
      + (paused ? `<div class="ban"><b>En pausa hasta ${when(c.pause_until)}</b><p>Se llegó al límite diario de consultas de eBay. La app sigue sola después.</p></div>` : "")
      + (run ? `<div class="ban in"><b>${run.status === "read" ? "Leyendo los artículos de eBay: " + pct : "Aplicando cambios en eBay"}</b><p>${run.status === "read" ? "Con miles de artículos toma varios minutos." : "Puedes cerrar la página; sigue sola."}</p>${adm() ? `<button class="btn b2 mt" id="rX">Detener</button>` : ""}</div>`
        : r?.status === "error" ? `<div class="ban ba"><b>La última revisión falló y no se cambió nada</b><p>${esc(r.error)}</p></div>`
        : pr && w + h ? `<div class="ban"><b>${fmt(w + h)} cambios esperan aprobación</b><p>${esc(r.error || (r.stats.freno ? r.stats.freno + ": necesita tu aprobación." : ""))} ${[[n(s.por, "up"), "subidas"], [n(s.por, "down"), "bajadas"], [n(s.por, "bo"), "de Best Offer"], [h, "cambios grandes"]].filter((x) => x[0]).map((x) => fmt(x[0]) + " " + x[1]).join(", ")}.</p><button class="btn mt" id="rA">Revisar y aprobar</button></div>` : "")
      + `<div class="card"><div class="head"><div><h2>Revisión automática</h2><p class="mut">${c.enabled ? "Revisa todo cada vez que llega un archivo nuevo de BRK, cada 3 horas." : "Apagada. Puedes revisar a mano cuando quieras."}</p><p class="mut">Costos de BRK: ${when(costs.at)}${r ? ` · Última revisión: ${when(r.created_at)}` : ""}</p></div><div class="row">${adm() ? `<label class="sw"><input type="checkbox" id="rO" ${c.enabled ? "checked" : ""}>${c.enabled ? "Encendida" : "Apagada"}</label>` : pill(c.enabled ? ["Encendida", "ok"] : ["Apagada", ""])}</div></div>
        ${adm() ? `<fieldset style="border:0;padding:0;margin:16px 0 0"><legend style="padding:0;font-weight:600">Cuando un precio no cumple</legend><div class="seg">${[["aviso", "Solo avisar", "Prepara el reporte y espera tu aprobación."], ["subidas", "Subir solo, bajar con permiso", "Las subidas se aplican solas; las bajadas esperan."], ["todo", "Corregir todo", `Aplica subidas y bajadas. Espera si cambia más de ${c.big_pct}% o son más de ${fmt(c.max_changes)}.`]].map(([v, t, d]) => `<label><input type="radio" name="mode" value="${v}" ${c.mode === v ? "checked" : ""}><span><b>${t}</b><br><span class="mut">${d}</span></span></label>`).join("")}</div></fieldset><button class="btn mt" id="rR" ${run || !ebay.connected ? "disabled" : ""}>Revisar ahora</button> <span class="mut">No cambia precios.</span>` : ""}</div>`
      + `<div class="card"><h2>Así está la tienda</h2>${good ? `<p class="mut">${fmt(good.stats.articulos)} artículos activos. Toca un número para ver la lista.</p><div class="kp">${[["st:ok", n(s.st, "ok"), "Precio correcto", "good"], ["st:subir", n(s.st, "subir"), "Deben subir", "bad"], ["st:bajar", n(s.st, "bajar"), "Deben bajar", ""], ["st:revisar", n(s.st, "revisar"), "Por revisar", ""], ["st:noexiste", n(s.st, "noexiste"), "No están en BRK", ""], ["st:omitido", n(s.st, "omitido"), "No se tocan", ""], ["bo:apagado", n(s.bo, "apagado"), "Best Offer apagado que aplica", ""], ["bo:quitar", n(s.bo, "quitar"), "Best Offer por quitar", ""]].map(([f, v, t, k]) => `<button data-f="${f}" class="${v ? k : ""}"><b>${fmt(v)}</b><span>${t}</span></button>`).join("")}</div>` : `<div class="em">Todavía no hay datos. Haz la primera revisión.</div>`}</div>`;
    const P = $("p-res"); if ($("rC")) $("rC").onclick = () => go("aju"); if ($("rA")) $("rA").onclick = () => go("apr");
    P.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { S.i = { f: b.dataset.f, q: "", off: 0 }; go("art"); }));
    act($("rR"), async () => { await call("run"); toast("Empezó la revisión"); await load(); draw(); }); act($("rX"), async () => { await call("cancel", { id: run.id }); await load(); draw(); });
    const save = async (config, t) => { try { await call("save_config", { config }); toast(t); } catch (e) { toast(e.message, true); } await load(); draw(); };
    if ($("rO")) $("rO").onchange = (e) => save({ enabled: e.target.checked }, e.target.checked ? "Revisión automática encendida" : "Revisión automática apagada");
    P.querySelectorAll("[name=mode]").forEach((x) => (x.onchange = () => save({ mode: x.value }, "Guardado")));
  }

  // ---------- un movimiento ----------
  const side = (e) => e.kind.startsWith("bo_") ? `<div class="p num">${e.kind === "bo_off" ? `<s>Acepta ${m(e.old_acc)}</s> → no` : `<s>${e.old_acc == null ? "Sin límite" : m(e.old_acc)}</s> → ${m(e.new_acc)}`}</div><div class="mut num">${e.new_dec != null ? `Rechaza desde ${m(e.new_dec)} · ` : ""}Precio ${m(e.new_price)}</div>`
    : `<div class="p num"><s>${m(e.old_price)} →</s> <span class="${e.kind === "price_up" ? "up" : e.kind === "price_down" ? "dn" : ""}">${m(e.new_price)}</span></div><div class="mut num">${e.kind === "price_ext" ? "" : `Gana ${m(e.pold)} → ${m(e.pnew)}${e.req != null ? `, necesita ${m(e.req)}` : ""}`}</div>`;
  const evRow = (e, ck) => `<div class="it ${ck ? "" : "nc"}">${ck ? `<input type="checkbox" class="ck" data-c="${e.id}" aria-label="Elegir ${esc(e.sku)}" ${S.sel.has(e.id) ? "checked" : ""}>` : ""}<div class="t"><span class="k">${esc(e.sku || "Sin SKU")}</span> ${pill(K[e.kind])} ${ck && e.status === "proposed" ? "" : pill(E[e.status])}<div class="mut">${esc(e.title)}</div><div class="mut">${esc(e.motivo)}</div>${e.avisos ? `<div class="av">${esc(e.avisos)}</div>` : ""}${e.error ? `<div class="er">${esc(e.error)}</div>` : ""}<div class="row"><a class="lnk" href="https://www.ebay.com/itm/${esc(e.item_id)}" target="_blank" rel="noopener">Ver en eBay</a>${ck ? `<button class="lnk" data-no="${e.id}" style="margin-left:10px;color:var(--red)">No tocar</button>` : ""}</div></div><div class="r">${side(e)}</div></div>`;

  // ---------- aprobar ----------
  async function approve() {
    const r = S.s.runs[0], P = $("p-apr"), run = S.s.runs.find(busy);
    if (run) return P.innerHTML = `<div class="card em">${run.status === "read" ? "Hay una revisión en curso. Los cambios aparecen aquí al terminar." : "Aplicando los cambios aprobados. Esto se actualiza solo."}</div>`;
    const tot = r?.status === "preview" ? n(r.stats.es, "proposed") + n(r.stats.es, "held") : 0;
    if (!tot) return P.innerHTML = `<div class="card em">No hay cambios por aprobar.</div>`;
    S.sel.clear(); const p = r.stats.por ?? {}, G = [["up", "Subidas", n(p, "up")], ["down", "Bajadas", n(p, "down")], ["bo", "Best Offer", n(p, "bo") + n(p, "con")], ["held", "Cambios grandes", n(r.stats.es, "held")]].filter((x) => x[2]);
    if (!G.some((g) => g[0] === S.a.g)) S.a = { g: G[0][0], q: "", off: 0 };
    P.innerHTML = `<div class="card"><h2>Cambios por aprobar</h2><p class="mut">Revisión: ${when(r.created_at)} Nada cambia en eBay hasta que lo apruebes.</p><div class="tabs">${G.map(([g, t, v]) => `<button data-g="${g}" class="${g === S.a.g ? "on" : ""}">${t}<b>${fmt(v)}</b></button>`).join("")}</div><p class="mut" id="aH"></p><div class="tools"><input id="aQ" type="search" placeholder="SKU, nombre o número de eBay" aria-label="Buscar" value="${esc(S.a.q)}"></div><div class="ls" id="aL"></div><div class="pg" id="aP"></div>${adm() ? `<div class="act" id="aA"></div>` : ""}</div>`;
    P.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { S.a = { g: b.dataset.g, q: "", off: 0 }; approve(); }));
    $("aQ").oninput = deb(() => { S.a.q = $("aQ").value; S.a.off = 0; list(); });
    $("aH").textContent = { up: "Si un artículo también necesita ajustar su Best Offer, van juntos.", down: "Mira de dónde sale la baja antes de aprobar. Ninguna queda por debajo del MAP.", bo: "Los que además cambian de precio se aprueban junto con su precio.", held: `Cambian más de ${S.s.config.big_pct}%. Elige cuáles aprobar.` }[S.a.g];
    const done = async (x) => { const j = await call("approve", { run: r.id, ...x }); toast(`${fmt(j.n)} ${j.n === 1 ? "cambio enviado" : "cambios enviados"} a eBay`); await load(); draw(); };
    const bar = () => { const A = $("aA"); if (!A) return; const c = G.find((g) => g[0] === S.a.g)[2], solo = S.a.g === "bo" ? n(p, "bo") : c, k = S.sel.size;
      A.innerHTML = k ? `<button class="btn" id="b1">Aprobar ${fmt(k)} ${k === 1 ? "elegido" : "elegidos"}</button><button class="btn b2" id="b3">Quitar selección</button>` : S.a.g === "held" ? `<button class="btn b2" id="b4">Elegir los de esta página</button>` : solo ? `${solo > 2 ? `<button class="btn b2" id="b2">Probar con 2</button>` : ""}<button class="btn" id="b1">Aprobar ${solo === 1 ? "1 cambio" : `los ${fmt(solo)}`}</button>` : "";
      if (k) { arm($("b1"), "Confirmar en eBay", () => done({ ids: [...S.sel] })); $("b3").onclick = () => { S.sel.clear(); $("aL").querySelectorAll("[data-c]").forEach((x) => (x.checked = false)); bar(); }; }
      else if (S.a.g === "held") $("b4").onclick = () => { $("aL").querySelectorAll("[data-c]").forEach((x) => { x.checked = true; S.sel.add(+x.dataset.c); }); bar(); };
      else { arm($("b1"), "Confirmar en eBay", () => done({ group: S.a.g })); arm($("b2"), "Confirmar 2 en eBay", () => done({ group: S.a.g, limit: 2 })); } };
    async function list() {
      const L = $("aL"), key = JSON.stringify(S.a); S.ak = key; L.innerHTML = `<div class="em">Cargando…</div>`;
      try { const j = await call("events", { run: r.id, q: S.a.q, offset: S.a.off, ...(S.a.g === "held" ? { status: "held" } : { group: S.a.g, status: "proposed" }) }); if (S.ak !== key || !$("aL")) return;
        L.innerHTML = j.rows.map((e) => evRow(e, adm())).join("") || `<div class="em">Nada con esa búsqueda.</div>`;
        L.querySelectorAll("[data-c]").forEach((x) => (x.onchange = () => { x.checked ? S.sel.add(+x.dataset.c) : S.sel.delete(+x.dataset.c); bar(); }));
        L.querySelectorAll("[data-no]").forEach((b) => arm(b, "Confirmar: no tocar este SKU", async () => { await call("reject", { id: +b.dataset.no }); toast("Queda como está. Lo puedes quitar en Ajustes."); await load(); draw(); }));
        pager($("aP"), j.count, S.a.off, (o) => { S.a.off = o; list(); });
      } catch (e) { L.innerHTML = `<div class="em">${esc(e.message)}</div>`; }
    }
    bar(); list();
  }

  // ---------- artículos ----------
  function items() {
    const F = [["", "Todos"], ["st:subir", "Deben subir"], ["st:bajar", "Deben bajar"], ["loss:", "Con pérdida al precio actual"], ["st:revisar", "Por revisar"], ["st:noexiste", "No están en BRK"], ["st:omitido", "No se tocan"], ["bo:subir", "Best Offer bajo la ganancia"], ["bo:quitar", "Best Offer por quitar"], ["bo:falta", "Best Offer sin límite correcto"], ["bo:apagado", "Best Offer apagado que aplica"], ["bo:sinmap", "Best Offer activo sin MAP"], ["av:1 lb", "BRK dice 1 lb exacta"], ["av:confirmar", "Confirmar tipo de artículo"], ["av:envío gratis", "Deberían cobrar envío"]];
    $("p-art").innerHTML = `<div class="card"><h2>Artículos</h2><p class="mut">Toca uno para ver de dónde sale su precio.</p><div class="tools"><input id="iQ" type="search" placeholder="SKU, nombre o número de eBay" aria-label="Buscar" value="${esc(S.i.q)}"><select id="iF" aria-label="Filtrar">${F.map(([v, t]) => `<option value="${v}" ${v === S.i.f ? "selected" : ""}>${t}</option>`).join("")}</select></div><div class="ls" id="iL"></div><div class="pg" id="iP"></div></div>`;
    $("iQ").oninput = deb(() => { S.i.q = $("iQ").value; S.i.off = 0; list(); }); $("iF").onchange = () => { S.i.f = $("iF").value; S.i.off = 0; list(); };
    async function list() {
      const L = $("iL"), key = JSON.stringify(S.i); S.ik = key; L.innerHTML = `<div class="em">Cargando…</div>`;
      try { const j = await call("items", { q: S.i.q, filter: S.i.f, offset: S.i.off }); if (S.ik !== key) return;
        L.innerHTML = j.rows.map((x, i) => `<button class="it nc" data-i="${i}" aria-expanded="false"><span class="t"><span class="k">${esc(x.sku || "Sin SKU")}</span> ${pill([ST[x.st], { ok: "ok", subir: "ba", bajar: "wa", revisar: "wa" }[x.st] ?? ""])}<br><span class="mut">${esc(x.title)}</span>${x.why ? `<br><span class="mut">${esc(x.why)}</span>` : ""}${x.avisos ? `<br><span class="av">${esc(x.avisos)}</span>` : ""}</span><span class="r"><span class="p num">${m(x.price)}${x.target != null && x.st !== "ok" ? ` → ${m(x.target)}` : ""}</span><br><span class="mut num">${x.pnow == null ? "" : `Gana ${m(x.pnow)}, necesita ${m(x.req)}`}</span></span></button><div class="dt" data-d="${i}" hidden></div>`).join("") || `<div class="em">No hay artículos con ese filtro.</div>`;
        L.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => detail(j.rows[b.dataset.i], L.querySelector(`[data-d="${b.dataset.i}"]`), b)));
        pager($("iP"), j.count, S.i.off, (o) => { S.i.off = o; list(); });
      } catch (e) { L.innerHTML = `<div class="em">${esc(e.message)}</div>`; }
    }
    async function detail(x, d, b) {
      d.hidden = !d.hidden; b.setAttribute("aria-expanded", !d.hidden); if (d.hidden) return;
      const caso = { A: "Gratis, menos de 1 lb", B: "Media Mail", C: "Gratis, caja de la tabla", D: "Lo paga el cliente" }[x.caso], wt = x.oz == null ? "–" : x.oz >= 16 ? +(x.oz / 16).toFixed(2) + " lb" : x.oz + " oz", lk = S.s.locks.some((l) => l.sku === (x.sku || "").trim().toUpperCase());
      const D = [["Costo BRK", x.cost == null ? "–" : `${m(x.cost)} (${x.src}${x.pack > 1 ? `, pack ×${x.pack}` : ""})`], ["MAP", m(x.map)], ["Peso", wt], ["Medidas", (x.dims || "–") + (x.dimsrc ? ` (${x.dimsrc})` : "")], ["Medida total usada", x.ov ? `${x.ov}" (${x.ovsrc})` : "–"], ["Envío", x.ship_cost == null ? "–" : `${m(x.ship_cost)}${caso ? ". " + caso : ""}`], ["Ganancia requerida", m(x.req)], ["Ganancia actual", m(x.pnow)], ["Precio según la regla", m(x.target)], ["Cómo se calculó", x.met || "–"], ["Best Offer", BT[x.bost] || "–"], ["Acepta desde", `${m(x.acc)}${x.bacc != null ? ` (regla: ${m(x.bacc)})` : ""}`]];
      d.innerHTML = `<dl>${D.map(([a, c]) => `<div><dt>${a}</dt><dd class="num">${esc(c)}</dd></div>`).join("")}</dl>${x.bwhy ? `<p class="mut">Best Offer: ${esc(x.bwhy)}</p>` : ""}<div class="row"><a class="lnk" href="https://www.ebay.com/itm/${esc(x.item_id)}" target="_blank" rel="noopener">Ver en eBay</a>${adm() && x.sku ? `<button class="btn b2" data-lk>${lk ? "Volver a revisar este SKU" : "No tocar este SKU"}</button>` : ""}</div>${adm() && x.tipo ? `<div class="row mt"><span class="mut">Tipo de artículo:</span><button class="btn b2" data-t="hoja">${x.tipo === "hoja" ? "✓ " : ""}Cuchillo, espada o hacha</button><button class="btn b2" data-t="otro">${x.tipo === "otro" ? "✓ " : ""}Otro</button></div>` : ""}<div class="mut mt" data-h>Cargando historial…</div>`;
      act(d.querySelector("[data-lk]"), async () => { await call("lock", { sku: x.sku, off: lk }); toast(lk ? "Vuelve a revisarse" : "La app ya no le cambia el precio"); await load(); d.hidden = true; detail(x, d, b); });
      d.querySelectorAll("[data-t]").forEach((q) => act(q, async () => { await call("kind", { sku: x.sku, tipo: q.dataset.t }); toast("Guardado. Se usa desde la próxima revisión."); }));
      try { const h = (await call("history", { item: x.item_id, sku: x.sku })).rows; d.querySelector("[data-h]").innerHTML = h.length ? "<b>Historial</b><br>" + h.slice(0, 15).map((e) => `${when(e.created_at)}: ${K[e.kind][0].toLowerCase()}, ${e.kind.startsWith("bo_") ? `${m(e.old_acc)} → ${m(e.new_acc)}` : `${m(e.old_price)} → ${m(e.new_price)}`} (${E[e.status][0].toLowerCase()}${e.by_user ? ", " + esc(e.by_user) : ""})`).join("<br>") : "Sin movimientos todavía."; } catch (e) { d.querySelector("[data-h]").textContent = e.message; }
    }
    list();
  }

  // ---------- reportes ----------
  const line = (r) => { const e = r.stats?.ev ?? {}, b = ["bo_up", "bo_down", "bo_set", "bo_off", "bo_on"].reduce((a, k) => a + n(e, k), 0); return [[n(e, "price_up"), "subidas"], [n(e, "price_down"), "bajadas"], [b, "de Best Offer"], [n(e, "price_ext"), "cambiados por fuera"], [n(r.stats?.es, "applied"), "aplicados"]].filter((x) => x[0]).map((x) => fmt(x[0]) + " " + x[1]).join(" · "); };
  function reports() {
    if (S.run) return report(); const P = $("p-rep"), rs = S.s.runs;
    P.innerHTML = `<div class="card"><h2>Reportes</h2><p class="mut">Uno por cada revisión.</p><div class="ls mt">${rs.map((r) => `<button class="it nc" data-r="${r.id}"><span class="t"><span class="k">${when(r.created_at)}</span> ${pill(R[r.status])}<br><span class="mut">${esc(line(r) || r.error || (busy(r) ? "En proceso" : "Sin movimientos"))}</span></span><span class="r mut">${r.trigger === "auto" ? "Automática" : "A mano" + (r.by_user ? ", " + esc(r.by_user) : "")}</span></button>`).join("") || `<div class="em">Aún no hay revisiones.</div>`}</div></div>`;
    P.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { S.run = +b.dataset.r; S.r = { g: "", q: "", off: 0 }; report(); scrollTo(0, 0); }));
  }
  function report() {
    const r = S.s.runs.find((x) => x.id === S.run), P = $("p-rep"), e = r.stats?.ev ?? {}, s = r.stats?.es ?? {}, bo = ["bo_up", "bo_down", "bo_set", "bo_off", "bo_on"].reduce((a, k) => a + n(e, k), 0);
    const G = [["", "Todo", r.movs], ["up", "Subidas", n(e, "price_up")], ["down", "Bajadas", n(e, "price_down")], ["bo", "Best Offer", bo], ["ext", "Cambiados por fuera", n(e, "price_ext")], ["s:applied", "Aplicados", n(s, "applied")], ["s:error", "Con problema", n(s, "error") + n(s, "skipped")]].filter((x) => x[2] || !x[0]);
    P.innerHTML = `<div class="card"><button class="lnk" id="rB">← Reportes</button><div class="head"><div><h2>${when(r.created_at)} ${pill(R[r.status])}</h2><p class="mut">${fmt(r.stats?.articulos)} artículos revisados. Costos de BRK: ${when(r.costs_at)}</p>${r.error ? `<p class="er">${esc(r.error)}</p>` : ""}</div><button class="btn b2" id="rE" ${r.movs ? "" : "disabled"}>Descargar Excel</button></div><div class="tabs">${G.map(([g, t, v]) => `<button data-g="${g}" class="${g === S.r.g ? "on" : ""}">${t}<b>${fmt(v)}</b></button>`).join("")}</div><div class="tools"><input id="rQ" type="search" placeholder="SKU, nombre o número de eBay" aria-label="Buscar" value="${esc(S.r.q)}"></div><div class="ls" id="rL"></div><div class="pg" id="rP"></div></div>`;
    $("rB").onclick = () => { S.run = null; reports(); }; act($("rE"), () => excel(r)); P.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { S.r = { g: b.dataset.g, q: "", off: 0 }; report(); })); $("rQ").oninput = deb(() => { S.r.q = $("rQ").value; S.r.off = 0; list(); });
    async function list() {
      const L = $("rL"), key = S.run + JSON.stringify(S.r); S.rk = key; L.innerHTML = `<div class="em">Cargando…</div>`;
      try { const g = S.r.g, j = await call("events", { run: r.id, q: S.r.q, offset: S.r.off, ...(g.startsWith("s:") ? { status: g.slice(2) } : { group: g }) }); if (S.rk !== key || !$("rL")) return; L.innerHTML = j.rows.map((x) => evRow(x)).join("") || `<div class="em">Nada por aquí.</div>`; pager($("rP"), j.count, S.r.off, (o) => { S.r.off = o; list(); }); } catch (x) { L.innerHTML = `<div class="em">${esc(x.message)}</div>`; }
    }
    list();
  }
  const js = (u, ok) => ok() ? Promise.resolve() : new Promise((y, no) => { const s = document.createElement("script"); s.src = u; s.onload = y; s.onerror = () => no(new Error("No se pudo cargar el lector de Excel")); document.head.append(s); });
  const xl = () => js("https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js", () => window.ExcelJS);
  async function all(a, x) { const out = []; for (let o = 0; ; o += 1000) { const j = await call(a, { ...x, limit: 1000, offset: o }); out.push(...j.rows); if (j.rows.length < 1000) return out; } }
  async function excel(r) {
    const b = $("rE"); b.textContent = "Preparando…";
    try {
      await xl(); const ev = await all("events", { run: r.id }), rev = [...await all("items", { filter: "st:revisar" }), ...await all("items", { filter: "st:noexiste" })], wb = new ExcelJS.Workbook();
      const sheet = (name, cols, rows) => { const w = wb.addWorksheet(name, { views: [{ state: "frozen", ySplit: 1 }] }); w.columns = cols.map(([header, width, , $$]) => ({ header, width, style: { font: { name: "Arial", size: 10 }, ...($$ ? { numFmt: "$#,##0.00" } : {}) } })); w.addRows(rows.map((x) => cols.map((c) => { const v = c[2](x); return v == null ? "" : c[3] ? Number(v) : v; }))); w.getRow(1).eachCell((c) => { c.font = { name: "Arial", size: 10, bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF14532D" } }; }); w.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: cols.length } }; };
      const id = [["SKU", 22, (x) => x.sku], ["Item number", 16, (x) => x.item_id], ["Título", 55, (x) => x.title]], cnt = (f) => ev.filter(f).length;
      sheet("Resumen", [["Dato", 44, (x) => x[0]], ["Valor", 26, (x) => x[1]]], [["Fecha", when(r.created_at)], ["Estado", R[r.status][0]], ["Artículos revisados", r.stats.articulos], ...Object.keys(K).map((k) => [K[k][0], cnt((x) => x.kind === k)]), ...Object.keys(E).map((k) => ["Movimientos: " + E[k][0].toLowerCase(), cnt((x) => x.status === k)]), ["Artículos por revisar (hoy)", rev.length]]);
      sheet("Precios", [...id, ["Movimiento", 12, (x) => K[x.kind][0]], ["Estado", 16, (x) => E[x.status][0]], ["Precio anterior", 14, (x) => x.old_price, 1], ["Precio nuevo", 14, (x) => x.new_price, 1], ["Motivo", 48, (x) => x.motivo], ["Costo", 12, (x) => x.cost, 1], ["Fuente", 9, (x) => x.src], ["MAP", 12, (x) => x.map, 1], ["Ganancia antes", 14, (x) => x.pold, 1], ["Ganancia nueva", 14, (x) => x.pnew, 1], ["Ganancia requerida", 17, (x) => x.req, 1], ["Avisos", 40, (x) => x.avisos], ["Nota", 40, (x) => x.error], ["Aprobó", 14, (x) => x.by_user]], ev.filter((x) => /^price_(up|down)$/.test(x.kind)));
      sheet("Best Offer", [...id, ["Movimiento", 22, (x) => K[x.kind][0]], ["Estado", 16, (x) => E[x.status][0]], ["Precio", 12, (x) => x.new_price, 1], ["Aceptaba desde", 15, (x) => x.old_acc, 1], ["Acepta desde", 14, (x) => x.new_acc, 1], ["Rechaza desde", 14, (x) => x.new_dec, 1], ["Costo", 12, (x) => x.cost, 1], ["MAP", 12, (x) => x.map, 1], ["Ganancia requerida", 17, (x) => x.req, 1], ["Motivo", 65, (x) => x.motivo], ["Nota", 40, (x) => x.error]], ev.filter((x) => x.kind.startsWith("bo_")));
      sheet("Cambiados por fuera", [...id, ["Precio anterior", 14, (x) => x.old_price, 1], ["Precio encontrado", 16, (x) => x.new_price, 1]], ev.filter((x) => x.kind === "price_ext"));
      sheet("Por revisar hoy", [...id, ["Precio", 12, (x) => x.price, 1], ["Costo", 12, (x) => x.cost, 1], ["Motivo", 60, (x) => x.why]], rev);
      const u = URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })), a = document.createElement("a"); a.href = u; a.download = `Reporte precios eBay ${new Date(r.created_at).toLocaleString("sv-SE", { timeZone: "America/Bogota" }).slice(0, 16).replace(":", "-")}.xlsx`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 30000);
    } finally { if ($("rE")) $("rE").textContent = "Descargar Excel"; }
  }

  // ---------- ajustes ----------
  const CF = [["big_pct", "Cambio grande desde (%)", "Siempre espera aprobación. 0 = nunca."], ["max_changes", "Máximo de cambios automáticos por revisión", "Si son más, espera aprobación."], ["min_price", "Precio mínimo ($)"], ["promoted", "Promoted Listing para el precio (%)"], ["promoted_offer", "Promoted Listing para Best Offer (%)"], ["tin_rect", "Letrero rectangular ($)", "Tin Signs y letreros Remington"], ["tin_circ", "Letrero circular ($)"]];
  function settings() {
    const { config: c, ebay: e, urls, locks } = S.s, A = adm(), P = $("p-aju"), step = (t) => `<li>${t}</li>`;
    P.innerHTML = (A ? `<div class="card"><div class="head"><div><h2>Cuenta de eBay</h2><p class="mut">${e.connected ? `Conectada: ${esc(e.seller || "")}. El permiso vence el ${new Date(e.exp).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" })}.` : "Sin conectar."}</p>${e.error ? `<p class="er">${esc(e.error)}</p>` : ""}</div>${e.connected ? `<button class="btn b2" id="eD">Desconectar</button>` : ""}</div>
      <details ${e.connected ? "" : "open"} class="mt"><summary class="lnk">${e.connected ? "Cambiar los datos" : "Cómo conectar"}</summary><ol>${step(`Entra a <a href="https://developer.ebay.com/my/keys" target="_blank" rel="noopener">developer.ebay.com</a> con la cuenta de desarrollador y mira las claves de <b>Production</b>.`)}${step(`En <b>User Tokens</b>, sección «Get a Token from eBay via Your Application», agrega una redirección y en «Your auth accepted URL» pon:<br><code>${esc(urls.callback)}</code>`)}${step(`Copia aquí el App ID, el Cert ID y el RuName que te da esa página.`)}${step(`Toca Conectar y acepta con la cuenta vendedora de Survivorhand.`)}</ol>
      <div class="g2 mt"><div><label class="f" for="eI">App ID (Client ID)</label><input id="eI" autocomplete="off" value="${esc(e.client_id)}"></div><div><label class="f" for="eS">Cert ID (Client Secret)</label><input id="eS" type="password" autocomplete="off" placeholder="${e.connected ? "Guardado" : "Pega aquí el Cert ID"}"></div><div><label class="f" for="eR">RuName</label><input id="eR" autocomplete="off" value="${esc(e.ru_name)}"></div></div><button class="btn mt" id="eC">Conectar con eBay</button>
      <details class="mt"><summary class="lnk">eBay dice que las claves están desactivadas</summary><p class="mut">eBay pide avisar cuando se borra una cuenta. En «Alerts &amp; Notifications» pon estos datos y guarda:</p><p class="mt">Endpoint: <code>${esc(urls.callback)}</code></p><p class="mt">Verification token: <code>${esc(urls.verify)}</code></p></details></details></div>` : "")
      + (A ? `<div class="card"><h2>Límites y valores</h2><div class="g2 mt">${CF.map(([k, t, h]) => `<div><label class="f" for="c_${k}">${t}</label><input type="number" inputmode="decimal" step="any" min="0" id="c_${k}" value="${c[k]}">${h ? `<p class="mut">${h}</p>` : ""}</div>`).join("")}</div><label class="sw mt"><input type="checkbox" id="cB" ${c.bo_activate ? "checked" : ""}>Proponer activar Best Offer donde aplica y está apagado</label><button class="btn mt" id="cS">Guardar</button></div>` : "")
      + `<div class="card"><h2>SKUs que no se tocan</h2><p class="mut">La app no les cambia nada. Los CPAS y AUCT ya están protegidos.</p>${A ? `<div class="tools"><input id="lQ" placeholder="SKU completo" aria-label="SKU que no se toca"><button class="btn b2" id="lA">Agregar</button></div>` : ""}<div class="chips mt">${locks.map((l) => `<span>${esc(l.sku)}${A ? `<button data-l="${esc(l.sku)}" aria-label="Quitar ${esc(l.sku)}">×</button>` : ""}</span>`).join("") || `<p class="mut">Ninguno.</p>`}</div></div>`
      + (A ? `<div class="card"><h2>Datos de apoyo</h2><p class="mt"><b>Marcas y restricciones de BRK</b></p><p class="mut">${c.meta_n ? fmt(c.meta_n) + " SKUs, " + when(c.meta_at) : "Sin cargar"}. ${esc(c.meta_msg)}</p><p class="mt"><b>Medidas de BRK (InvenUpdateUPCnew)</b></p><p class="mut">${c.upc_n ? fmt(c.upc_n) + " SKUs, " + when(c.upc_at) : "Sin cargar"}. ${esc(c.upc_msg)} Se usan en cuchillos, espadas y hachas de 24" o más.</p><div class="row"><button class="btn b2" id="dU">Subir archivo</button></div><p class="mt"><b>Pesos y medidas de respaldo</b></p><p class="mut">${c.dims_n ? fmt(c.dims_n) + " artículos, " + when(c.dims_at) : "Sin cargar"}. El Excel Inventario_eBay_pesos_dimensiones se usa solo si eBay no trae el dato.</p><div class="row"><button class="btn b2" id="dX">Subir Excel</button></div><input type="file" id="dF" hidden></div>
      <div class="card"><h2>Equipo</h2><p class="mut">Administrador: aprueba y cambia ajustes. Equipo: ve y descarga.</p><div id="uL" class="ls mt"><div class="em">Cargando…</div></div><div class="g2 mt"><div><label class="f" for="uN">Usuario nuevo</label><input id="uN" autocomplete="off"></div><div><label class="f" for="uP">Clave (8 o más)</label><input id="uP" type="password" autocomplete="new-password"></div><div><label class="f" for="uR">Permiso</label><select id="uR"><option value="equipo">Equipo</option><option value="admin">Administrador</option></select></div></div><button class="btn mt" id="uA">Agregar</button></div>` : "")
      + `<div class="card"><h2>Mi clave</h2><div class="g2 mt"><div><label class="f" for="mO">Clave actual</label><input id="mO" type="password" autocomplete="current-password"></div><div><label class="f" for="mN">Clave nueva</label><input id="mN" type="password" autocomplete="new-password"></div></div><button class="btn mt" id="mS">Cambiar clave</button></div>`;
    act($("mS"), async () => { await call("me_pass", { old: $("mO").value, pass: $("mN").value }); $("mO").value = $("mN").value = ""; toast("Clave cambiada"); });
    if (!A) return;
    act($("eC"), async () => { const j = await call("connect", { client_id: $("eI").value, client_secret: $("eS").value, ru_name: $("eR").value }); location.href = j.url; });
    arm($("eD"), "Confirmar", async () => { await call("disconnect"); await load(); draw(); });
    act($("cS"), async () => { await call("save_config", { config: { ...Object.fromEntries(CF.map(([k]) => [k, $("c_" + k).value])), bo_activate: $("cB").checked } }); toast("Guardado. Se usa desde la próxima revisión."); await load(); });
    act($("lA"), async () => { await call("lock", { sku: $("lQ").value }); await load(); draw(); }); P.querySelectorAll("[data-l]").forEach((b) => act(b, async () => { await call("lock", { sku: b.dataset.l, off: true }); await load(); draw(); }));
    act($("uA"), async () => { await call("user_add", { name: $("uN").value, pass: $("uP").value, role: $("uR").value }); $("uN").value = $("uP").value = ""; toast("Usuario agregado"); users(); }); users();
    const pick = (acc, f) => () => { const x = $("dF"); x.accept = acc; x.value = ""; x.onchange = async () => { if (!x.files[0]) return; toast("Leyendo el archivo…"); try { toast(await f(x.files[0])); await load(); draw(); } catch (e) { toast(e.message, true); } }; x.click(); };
    $("dU").onclick = pick(".csv", upcFile); $("dX").onclick = pick(".xlsx", dimsFile);
  }
  async function users() {
    try { const j = await call("users"); if (!$("uL")) return; $("uL").innerHTML = j.rows.map((u) => `<div class="it nc"><div class="t"><span class="k">${esc(u.name)}</span> ${pill([u.role === "admin" ? "Administrador" : "Equipo", ""])}<div class="mut">Última entrada: ${when(u.last_login)}</div></div><div class="r">${u.id === S.s.me.id ? "" : `<button class="btn b2" data-u="${u.id}">Quitar</button>`}</div></div>`).join(""); $("uL").querySelectorAll("[data-u]").forEach((b) => arm(b, "Confirmar", async () => { await call("user_del", { id: +b.dataset.u }); users(); })); } catch (e) { toast(e.message, true); }
  }
  const send = async (a, rows) => { if (!rows.length) throw new Error("El archivo no trae datos que sirvan"); let k = 0; for (let i = 0; i < rows.length; i += 2500) { k += (await call(a, { rows: rows.slice(i, i + 2500), last: i + 2500 >= rows.length })).n; } return k; };
  async function dimsFile(f) {
    await xl(); const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await f.arrayBuffer()); const w = wb.getWorksheet("Inventario eBay") ?? wb.worksheets[0], v = (c) => { const x = c?.value; return x && typeof x === "object" ? x.result ?? x.text ?? "" : x ?? ""; }; let H = null, rows = [];
    w.eachRow((r) => { if (!H) { const h = {}; r.eachCell((c, i) => (h[String(v(c)).trim().toLowerCase()] = i)); if (h["item number"]) H = h; return; } const g = (k) => H[k] ? v(r.getCell(H[k])) : "", lb = Number(g("peso (lb)")) || 0, oz = Number(g("peso (oz)")) || 0; rows.push([String(g("item number")), oz && Math.abs(lb * 16 - oz) < 0.6 ? oz : lb * 16 + oz, +g("largo (in)") || 0, +g("ancho (in)") || 0, +g("alto (in)") || 0]); });
    if (!H) throw new Error("No encontré la columna «Item number» en el Excel"); return `${fmt(await send("dims", rows))} artículos cargados`;
  }
  async function upcFile(f) {
    const t = new TextDecoder("latin1").decode(await f.arrayBuffer()), rows = []; let H = null, r = [], c = "", q = false;
    const end = () => { r.push(c); c = ""; if (!H) { H = r.map((x) => x.replace(/^ï»¿/, "").trim().toLowerCase()); if (!H.includes("item #")) throw new Error("No encontré la columna «Item #»"); } else if (r.length > 1) { const g = (k) => r[H.indexOf(k)] ?? ""; const x = g("extended description"); rows.push([g("item #"), [...x.matchAll(/overall/gi)].map((m) => x.slice(Math.max(0, m.index - 45), m.index + 60)).join(" | "), g("length"), g("width"), g("height")]); } r = []; };
    for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === ",") { r.push(c); c = ""; } else if (x === "\n") end(); else if (x !== "\r") c += x; } if (c || r.length) end();
    return `${fmt(await send("upc", rows))} SKUs cargados`;
  }
  start();
})();
