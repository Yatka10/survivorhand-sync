// ---- Precios: vigila precios y Best Offer según BRK, corrige y deja reporte de cada movimiento ----
(() => {
  const FN = "https://rydozqmsujpkfvrgovok.supabase.co/functions/v1/precios";
  const root = $("v-precios");
  root.innerHTML = `<style>
#v-precios .pr-nav{margin-bottom:14px;max-width:100%}#v-precios .pr-nav button{padding:8px 16px}
#v-precios .pr-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px}
#v-precios .pr-head>div:first-child{flex:1 1 260px;min-width:0}#v-precios .pr-head .desc{margin:0}
#v-precios .pr-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
#v-precios .pr-chip{border:1px solid var(--line);background:#fff;border-radius:99px;padding:6px 12px;font:inherit;color:var(--ink);cursor:pointer}
#v-precios .pr-chip b{font-variant-numeric:tabular-nums;margin-left:4px}#v-precios .pr-chip.on{border-color:var(--green-d);background:var(--green-l)}
#v-precios .pr-list{border:1px solid var(--line);border-radius:10px;overflow:hidden}
#v-precios .pr-row{display:flex;align-items:center;gap:14px;padding:11px 14px;border-top:1px solid var(--line);width:100%;background:#fff;text-align:left;font:inherit;color:inherit;min-width:0}
#v-precios .pr-row:first-child{border-top:0}#v-precios button.pr-row{border-width:1px 0 0;border-style:solid;border-color:var(--line);cursor:pointer}#v-precios button.pr-row:hover{background:var(--soft)}
#v-precios .pr-main{flex:1 1 auto;min-width:0}#v-precios .pr-name{font-weight:600;overflow-wrap:anywhere}
#v-precios .pr-meta{color:var(--ink2);font-size:12px;overflow-wrap:anywhere}
#v-precios .pr-side{flex:none;text-align:right;font-variant-numeric:tabular-nums;max-width:45%}
#v-precios .pr-side b{display:block;white-space:nowrap}#v-precios .pr-side .row{justify-content:flex-end;margin-top:6px}
#v-precios .pr-empty{padding:30px 14px;text-align:center;color:var(--ink2)}
#v-precios .pr-tools{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}#v-precios .pr-tools input{flex:1 1 200px;width:auto;min-width:0}#v-precios .pr-tools select{flex:0 1 230px;width:auto;min-width:0}
#v-precios .pr-more{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;color:var(--ink2);flex-wrap:wrap}
#v-precios .pr-dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:0}#v-precios .pr-dl div{min-width:0}#v-precios dt{color:var(--ink2);font-size:12px}#v-precios dd{margin:0;font-weight:600;overflow-wrap:anywhere}
#v-precios .banner .row{margin-top:8px}#v-precios .banner>div{min-width:0}
@media (max-width:640px){#v-precios .pr-nav{display:flex;flex-wrap:wrap}#v-precios .pr-nav button{flex:1 1 40%;padding:9px 4px;border:0;box-shadow:0 0 0 .5px #d4d4d4}
#v-precios .pr-row{flex-wrap:wrap;gap:6px}#v-precios .pr-main{flex-basis:100%}#v-precios .pr-side{text-align:left;max-width:100%;flex:1 1 100%}#v-precios .pr-side b{white-space:normal}#v-precios .pr-side .row{justify-content:flex-start}}</style>
  <div class="seg pr-nav" id="prNav"><button type="button" data-p="res" class="act">Resumen</button><button type="button" data-p="rep">Reportes</button><button type="button" data-p="pro">Productos</button><button type="button" data-p="aju">Ajustes</button></div>
  <div id="pr-res"><div id="prBan"></div>
    <div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start"><div style="flex:1 1 240px"><h2>Vigilancia automática de precios</h2><p class="desc" id="prNext" style="margin:0">Cargando…</p></div>
      <label class="sw" style="padding:0"><input type="checkbox" id="prOn"><span class="t"></span><span class="l"><b id="prOnT">…</b></span></label></div>
      <div class="divider"></div><label class="f">Cuando encuentre un precio que no cumple</label>
      <div class="seg" id="prMode"><button type="button" data-v="0">Solo avisar</button><button type="button" data-v="1">Corregir en Shopify</button></div>
      <div class="help" id="prModeT"></div><div class="divider"></div><button type="button" class="btn" id="prRun">Revisar ahora</button> <span class="help" id="prRunT"></span></div>
    <div class="card"><h2>Así está la tienda</h2><p class="desc" id="prSt"></p><div class="kpis" id="prKpi"></div></div></div>
  <div id="pr-rep" style="display:none"><div class="card" id="prRuns"></div><div class="card" id="prRep" style="display:none"></div></div>
  <div id="pr-pro" style="display:none"><div class="card"><h2>Productos</h2><p class="desc">Toca un producto para ver de dónde sale su precio.</p>
    <div class="pr-tools"><input type="text" id="prQ" placeholder="SKU o nombre" aria-label="Buscar producto"><select id="prF" aria-label="Filtrar">
      <option value="">Todos</option><option value="st:cambiar">Precio por cambiar</option><option value="st:revisar">Por revisar</option><option value="st:noexiste">No existen en BRK</option><option value="st:omitido">No se tocan</option><option value="bo:on">Con Best Offer</option><option value="bo:pause">Best Offer desactivado</option></select></div>
    <div class="pr-list" id="prItems"></div><div class="pr-more" id="prItemsM"></div></div></div>
  <div id="pr-aju" style="display:none"><div class="card"><h2>Límites</h2><p class="desc">El cálculo sigue las reglas de precios-shopify.</p><div class="grid2" id="prCfg"></div><div style="margin-top:14px"><button type="button" class="btn" id="prSave">Guardar</button></div></div>
    <div class="card"><h2>SKUs que no se tocan</h2><p class="desc">La app no les cambia el precio, aunque no cumplan la regla.</p><div class="pr-tools"><input type="text" id="prLk" placeholder="SKU" aria-label="SKU que no se toca"><button type="button" class="btn sec2" id="prLkA">Agregar</button></div><div id="prLks"></div></div>
    <div class="card"><h2>Reglas en uso</h2><p class="desc">Son las mismas de Survivorhand Ofertas. Si las cambias allá, cambian aquí.</p><dl class="pr-dl" id="prRules"></dl></div></div>`;

  const st = { s: null, run: null, kind: "", q: "", off: 0, ioff: 0, t: null, page: "res" };
  const m = (n) => n == null ? "–" : (n < 0 ? "−$" : "$") + Math.abs(Number(n)).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const K = { price_up: ["Subió", "info"], price_down: ["Bajó", "warn"], price_ext: ["Cambiado por fuera", "bad"], bo_on: ["Best Offer puesto", "ok"], bo_off: ["Best Offer quitado", "bad"], bo_pause: ["Best Offer desactivado", "warn"], bo_change: ["Best Offer ajustado", "info"] };
  const E = { proposed: "Por aprobar", held: "Espera tu aprobación", pending: "En cola", applied: "Aplicado", error: "Falló", skipped: "No se cambió", info: "" };
  const R = { queued: ["En cola", "info"], bulk: ["Leyendo Shopify", "info"], apply: ["Cambiando precios", "info"], preview: ["Por aprobar", "warn"], done: ["Terminada", "ok"], error: ["Error", "bad"], cancelada: ["Cancelada", ""], reemplazada: ["Reemplazada", ""] };
  const P = { ok: "Precio correcto", cambiar: "Por cambiar", revisar: "Por revisar", noexiste: "No existe en BRK", omitido: "No se toca" }, B = { on: "Activo", off: "No aplica", pause: "Desactivado" };
  const busy = (r) => r && ["queued", "bulk", "apply"].includes(r.status), n = (o, k) => Number(o?.[k] ?? 0);
  const changes = (r) => n(r.stats.ev, "price_up") + n(r.stats.ev, "price_down");
  async function call(action, extra = {}) {
    const r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + await shopify.idToken() }, body: JSON.stringify({ action, ...extra }) });
    const j = await r.json().catch(() => ({ error: "El servidor no respondió bien. Intenta otra vez." }));
    if (!r.ok || j.error) throw new Error(j.error || "HTTP " + r.status);
    return j;
  }
  const act = (b, f) => (b.onclick = async () => { b.disabled = true; try { await f(); } catch (e) { toast(e.message, true); } b.disabled = false; });
  // pide confirmar en el mismo botón
  const arm = (b, txt, f) => { const o = b.textContent; let t; b.onclick = async () => { if (!t) { b.textContent = txt; b.classList.add("red"); b.classList.remove("sec2"); t = setTimeout(() => { t = null; b.textContent = o; b.classList.remove("red"); }, 5000); return; } clearTimeout(t); t = null; b.disabled = true; try { await f(); } catch (e) { toast(e.message, true); } b.disabled = false; b.textContent = o; b.classList.remove("red"); }; };

  // ---------- resumen ----------
  async function load() {
    clearTimeout(st.t);
    try { st.s = await call("status"); } catch (e) { $("prNext").textContent = "No se pudo cargar: " + e.message; return; }
    const { config: c, runs, stats, rules } = st.s, last = runs[0], run = runs.find(busy), pv = last?.status === "preview" ? last : null;
    $("prOn").checked = c.enabled; $("prOnT").textContent = c.enabled ? "Encendida" : "Apagada";
    $("prNext").textContent = c.enabled ? "Revisa todos los productos cada vez que llega un archivo nuevo de BRK (cada hora) y deja un reporte de cada revisión." : "Apagada. Puedes revisar a mano cuando quieras.";
    $("prMode").querySelectorAll("button").forEach((b) => b.classList.toggle("act", (b.dataset.v === "1") === c.apply));
    $("prModeT").textContent = c.apply ? `Corrige solo todo lo que no cumpla la regla de Shopify (Sale, fin de Sale, MAP y costo) y deja el reporte. No se detiene a pedir aprobación: las bajadas sin Sale y los cambios de más de 40% salen marcados con AVISO.${c.big_pct > 0 || c.max_changes > 0 ? " En Ajustes hay límites activos que sí piden aprobación." : ""}` : "Prepara el reporte con los cambios, pero no toca ningún precio hasta que los apruebes.";
    $("prRun").disabled = !!run; $("prRunT").textContent = run ? R[run.status][0] + "…" : last ? "Última revisión: " + fdate(last.created_at) : "";
    $("prSt").textContent = `Costos de BRK del ${fdate(rules.costs_at)} · ${fmt(rules.costs_count)} SKUs`;
    $("prKpi").innerHTML = last ? kpi("Precio correcto", n(stats.st, "ok"), true) + kpi("Por cambiar", n(stats.st, "cambiar")) + kpi("Por revisar", n(stats.st, "revisar")) + kpi("No existen en BRK", n(stats.st, "noexiste")) + kpi("Con Best Offer", n(stats.bo, "on"), true) + kpi("Best Offer desactivado", n(stats.bo, "pause")) : `<div class="pr-empty">Todavía no hay datos. Toca «Revisar ahora».</div>`;
    const held = last ? n(last.stats.es, "held") : 0, prop = pv ? n(pv.stats.es, "proposed") : 0;
    $("prBan").innerHTML = pv ? `<div class="banner warn"><div><b>${fmt(prop)} cambios de precio esperan tu aprobación</b><br>${esc(pv.stats.freno || "Revisa el reporte antes de aplicarlos.")}${held ? ` Aparte hay ${fmt(held)} que se aprueban uno por uno.` : ""}<div class="row"><button type="button" class="btn sec2" data-a="ver">Ver reporte</button><button type="button" class="btn" data-a="ok">Aplicar ${fmt(prop)} cambios</button></div></div></div>`
      : last?.status === "error" ? `<div class="banner bad"><div><b>La última revisión falló y no se siguió con los cambios</b><br>${esc(last.error)}</div></div>`
      : held && !run ? `<div class="banner warn"><div><b>${fmt(held)} cambios esperan tu aprobación</b><br>Pasaron el límite que pusiste en Ajustes.<div class="row"><button type="button" class="btn sec2" data-a="big">Verlos</button></div></div></div>` : "";
    $("prBan").querySelectorAll("button").forEach((b) => { if (b.dataset.a === "ok") arm(b, "Confirmar: cambiar en Shopify", async () => { await call("apply_run", { id: pv.id }); toast("Empezó a cambiar los precios"); load(); }); else b.onclick = () => { page("rep"); openRun(last.id, b.dataset.a === "big" ? "held" : ""); }; });
    if (st.page === "rep" && !st.run) runsList();
    if (st.page === "aju") settings();
    if (run) st.t = setTimeout(load, 8000);
  }
  const save = async (config, msg) => { try { await call("save_config", { config }); toast(msg); } catch (e) { toast(e.message, true); } load(); };
  $("prOn").onchange = (e) => save({ enabled: e.target.checked }, e.target.checked ? "Vigilancia encendida" : "Vigilancia apagada");
  $("prMode").querySelectorAll("button").forEach((b) => (b.onclick = () => save({ apply: b.dataset.v === "1" }, b.dataset.v === "1" ? "Ahora corrige los precios en Shopify" : "Ahora solo avisa")));
  act($("prRun"), async () => { await call("run", { apply: false }); toast("Empezó la revisión. No cambia precios hasta que apruebes."); await load(); });

  // ---------- reportes ----------
  const resume = (r) => { const e = r.stats.ev ?? {}, x = []; for (const [k, a, b] of [["price_up", "subida", "subidas"], ["price_down", "bajada", "bajadas"], ["price_ext", "cambiado por fuera", "cambiados por fuera"], ["bo_on", "Best Offer puesto", "Best Offer puestos"], ["bo_off", "Best Offer quitado", "Best Offer quitados"], ["bo_pause", "Best Offer desactivado", "Best Offer desactivados"], ["bo_change", "Best Offer ajustado", "Best Offer ajustados"]]) if (n(e, k)) x.push(fmt(e[k]) + " " + (n(e, k) === 1 ? a : b)); return x.join(" · "); };
  function runsList() {
    st.run = null; $("prRep").style.display = "none"; const c = $("prRuns"); c.style.display = "";
    const rs = st.s?.runs ?? [];
    c.innerHTML = `<h2>Reportes</h2><p class="desc">Uno por cada revisión, aunque no haya cambios.</p><div class="pr-list">${rs.map((r) => `<button type="button" class="pr-row" data-id="${r.id}"><div class="pr-main"><div class="pr-name">${fdate(r.created_at)}</div><div class="pr-meta">${esc(resume(r) || r.error || (busy(r) ? "En proceso" : "Sin cambios"))}</div></div>${pill(...R[r.status])}</button>`).join("") || `<div class="pr-empty">Aún no hay movimientos.</div>`}</div>`;
    c.querySelectorAll("[data-id]").forEach((b) => (b.onclick = () => openRun(Number(b.dataset.id))));
  }
  function openRun(id, kind = "") {
    Object.assign(st, { run: st.s.runs.find((r) => r.id === id), kind, q: "", off: 0 }); const r = st.run, e = r.stats.ev ?? {}, s = r.stats.es ?? {};
    $("prRuns").style.display = "none"; const c = $("prRep"); c.style.display = "";
    const ch = [["", "Todo", r.movs], ["price_up", "Suben", e.price_up], ["price_down", "Bajan", e.price_down], ["held", "Por aprobar", s.held], ["bo_on", "Best Offer puesto", e.bo_on], ["bo_off", "Quitado", e.bo_off], ["bo_pause", "Desactivado", e.bo_pause], ["bo_change", "Ajustado", e.bo_change], ["price_ext", "Cambiados por fuera", e.price_ext], ["error", "Con problema", n(s, "error") + n(s, "skipped")]].filter((x) => x[2] || !x[0]);
    c.innerHTML = `<button type="button" class="btn plain" id="prBack">← Reportes</button><div class="pr-head" style="margin-top:8px"><div><h2>${fdate(r.created_at)} ${pill(...R[r.status])}</h2><p class="desc">${fmt(r.stats.productos)} productos revisados · ${r.trigger === "auto" ? "automática" : "a mano"}</p></div><button type="button" class="btn sec2" id="prX">Descargar Excel</button></div>
      <div class="pr-chips">${ch.map(([k, t, v]) => `<button type="button" class="pr-chip ${k === kind ? "on" : ""}" data-k="${k}">${t}<b>${fmt(v)}</b></button>`).join("")}</div><div class="pr-tools"><input type="text" id="prEq" placeholder="SKU o nombre" aria-label="Buscar en el reporte"></div><div class="pr-list" id="prEv"></div><div class="pr-more" id="prEvM"></div>`;
    $("prBack").onclick = runsList; act($("prX"), () => excel(r));
    c.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { st.kind = b.dataset.k; st.off = 0; c.querySelectorAll("[data-k]").forEach((x) => x.classList.toggle("on", x === b)); events(); }));
    let t; $("prEq").oninput = (x) => { clearTimeout(t); t = setTimeout(() => { st.q = x.target.value; st.off = 0; events(); }, 350); };
    events();
  }
  const evSide = (e) => e.kind.startsWith("bo_") ? `<b>${e.kind === "bo_on" ? "Acepta desde " + m(e.new_acc) : e.kind === "bo_change" ? m(e.old_acc) + " → " + m(e.new_acc) : "Aceptaba desde " + m(e.old_acc)}</b><span class="pr-meta">Precio ${m(e.new_price)}</span>` : `<b>${m(e.old_price)} → ${m(e.new_price)}</b><span class="pr-meta">${e.kind === "price_ext" ? "" : `Ganancia ${m(e.pold)} → ${m(e.pnew)}`}</span>`;
  const why = (e) => [e.motivo, !e.kind.startsWith("bo_") && e.met, e.old_cost != null && e.new_cost != null && Number(e.old_cost) !== Number(e.new_cost) && `costo ${m(e.old_cost)} → ${m(e.new_cost)}`, e.old_map != null && e.new_map != null && Number(e.old_map) !== Number(e.new_map) && `MAP ${m(e.old_map)} → ${m(e.new_map)}`, e.error].filter(Boolean).join(" · ");
  async function events() {
    const L = $("prEv"), id = st.run.id, key = st.kind + st.q + st.off; st.key = key; L.innerHTML = `<div class="pr-empty">Cargando…</div>`;
    try {
      const j = await call("events", { run: id, kind: st.kind, q: st.q, offset: st.off }); if (st.key !== key || st.run?.id !== id) return;
      const can = st.run.status === "done" && st.s.runs[0].id === id;
      L.innerHTML = j.rows.map((e) => `<div class="pr-row"><div class="pr-main"><div class="pr-name">${esc(e.sku)} ${pill(...K[e.kind])} ${E[e.status] ? `<span class="pr-meta">${E[e.status]}</span>` : ""}</div><div class="pr-meta">${esc(e.title)}</div><div class="pr-meta">${esc(why(e))}</div></div><div class="pr-side">${evSide(e)}${e.status === "held" ? `<div class="row">${can ? `<button type="button" class="btn" data-ok="${e.id}">Aplicar</button>` : ""}<button type="button" class="btn sec2" data-no="${e.id}">No tocar</button></div>` : ""}</div></div>`).join("") || `<div class="pr-empty">No hay nada aquí.</div>`;
      L.querySelectorAll("[data-ok]").forEach((b) => act(b, async () => { await call("decide", { id: +b.dataset.ok, ok: true }); toast("Se aplica en un momento"); await load(); st.run = st.s.runs.find((r) => r.id === id); events(); }));
      L.querySelectorAll("[data-no]").forEach((b) => act(b, async () => { await call("decide", { id: +b.dataset.no, ok: false }); toast("Queda como está. Puedes quitarlo en Ajustes."); events(); }));
      more($("prEvM"), j.count, st.off, (o) => { st.off = o; events(); });
    } catch (e) { L.innerHTML = `<div class="pr-empty">No se pudo cargar: ${esc(e.message)}</div>`; }
  }
  function more(el, count, off, go) {
    el.innerHTML = count ? `<span>${fmt(off + 1)}–${fmt(Math.min(off + 50, count))} de ${fmt(count)}</span><div class="row"><button type="button" class="btn sec2" ${off ? "" : "disabled"}>Anterior</button><button type="button" class="btn sec2" ${off + 50 < count ? "" : "disabled"}>Siguiente</button></div>` : "";
    const b = el.querySelectorAll("button"); if (b.length) { b[0].onclick = () => go(off - 50); b[1].onclick = () => go(off + 50); }
  }
  async function all(action, q) { const out = []; for (let o = 0; ; o += 1000) { const j = await call(action, { ...q, limit: 1000, offset: o }); out.push(...j.rows); if (j.rows.length < 1000) return out; } }
  const lib = () => window.ExcelJS ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js"; s.onload = ok; s.onerror = () => no(new Error("No se pudo cargar el generador de Excel")); document.head.append(s); });
  async function excel(r) {
    $("prX").textContent = "Preparando…";
    try {
      await lib(); const ev = await all("events", { run: r.id }), rev = [...await all("items", { st: "revisar" }), ...await all("items", { st: "noexiste" })];
      const wb = new ExcelJS.Workbook(), D = "$#,##0.00";
      const sheet = (name, cols, rows) => { const w = wb.addWorksheet(name, { views: [{ state: "frozen", ySplit: 1 }] }); w.columns = cols.map(([header, width, , money]) => ({ header, width, style: { font: { name: "Arial", size: 10 }, ...(money ? { numFmt: D } : {}) } })); w.addRows(rows.map((x) => cols.map((c) => { const v = c[2](x); return c[3] && v != null ? Number(v) : v ?? ""; }))); w.getRow(1).eachCell((c) => { c.font = { name: "Arial", size: 10, bold: true, color: { argb: "FFFFFFFF" } }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F4E78" } }; }); w.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: cols.length } }; };
      const av = (x) => /AVISO/.test(x.motivo || ""), id = [["SKU", 20, (x) => x.sku], ["Producto", 55, (x) => x.title], ["Marca", 18, (x) => x.vendor]];
      const ev0 = r.stats.ev ?? {}, sum = [["Fecha", fdate(r.created_at)], ["Tipo", r.trigger === "auto" ? "Automática" : "A mano"], ["Estado", R[r.status][0]], ["Productos revisados", r.stats.productos], ...Object.keys(K).map((k) => [K[k][0], n(ev0, k)]), ...["applied", "proposed", "held", "error", "skipped"].map((k) => ["Cambios de precio: " + E[k].toLowerCase(), ev.filter((x) => x.status === k).length]), ["Cambios con AVISO", ev.filter(av).length], ["Productos por revisar (hoy)", rev.length]];
      sheet("Resumen", [["Dato", 48, (x) => x[0]], ["Valor", 30, (x) => x[1]]], sum);
      sheet("Precios", [...id, ["Movimiento", 12, (x) => K[x.kind][0]], ["Estado", 26, (x) => E[x.status]], ["Precio anterior", 14, (x) => x.old_price, 1], ["Precio nuevo", 14, (x) => x.new_price, 1], ["Motivo", 42, (x) => x.motivo], ["Método", 24, (x) => x.met], ["Costo anterior", 14, (x) => x.old_cost, 1], ["Costo actual", 14, (x) => x.new_cost, 1], ["MAP anterior", 14, (x) => x.old_map, 1], ["MAP actual", 14, (x) => x.new_map, 1], ["Ganancia antes", 14, (x) => x.pold, 1], ["Ganancia nueva", 14, (x) => x.pnew, 1], ["Ganancia requerida", 17, (x) => x.req, 1], ["Nota", 40, (x) => x.error]], ev.filter((x) => /^price_(up|down)$/.test(x.kind)));
      sheet("Avisos", [...id, ["Movimiento", 12, (x) => K[x.kind][0]], ["Estado", 26, (x) => E[x.status]], ["Precio anterior", 14, (x) => x.old_price, 1], ["Precio nuevo", 14, (x) => x.new_price, 1], ["Ganancia antes", 14, (x) => x.pold, 1], ["Ganancia nueva", 14, (x) => x.pnew, 1], ["Motivo", 70, (x) => x.motivo]], ev.filter(av));
      sheet("Best Offer", [...id, ["Movimiento", 24, (x) => K[x.kind][0]], ["Precio", 12, (x) => x.new_price, 1], ["Aceptaba desde", 15, (x) => x.old_acc, 1], ["Acepta desde", 14, (x) => x.new_acc, 1], ["Rechaza desde", 14, (x) => x.new_dec, 1], ["Costo anterior", 14, (x) => x.old_cost, 1], ["Costo actual", 14, (x) => x.new_cost, 1], ["MAP actual", 14, (x) => x.new_map, 1], ["Motivo", 70, (x) => x.motivo]], ev.filter((x) => x.kind.startsWith("bo_")));
      sheet("Cambiados por fuera", [...id, ["Precio anterior", 14, (x) => x.old_price, 1], ["Precio encontrado", 16, (x) => x.new_price, 1]], ev.filter((x) => x.kind === "price_ext"));
      sheet("Por revisar hoy", [...id, ["Precio", 12, (x) => x.price, 1], ["Costo", 12, (x) => x.cost, 1], ["Motivo", 60, (x) => x.why]], rev);
      const u = URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })), a = document.createElement("a");
      a.href = u; a.download = `Reporte precios Shopify ${new Date(r.created_at).toLocaleString("sv-SE", { timeZone: "America/Bogota" }).slice(0, 16).replace(":", "-")}.xlsx`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 30000);
    } finally { if ($("prX")) $("prX").textContent = "Descargar Excel"; }
  }

  // ---------- productos ----------
  async function items() {
    const L = $("prItems"), [f, v] = $("prF").value.split(":"), key = $("prQ").value + f + v + st.ioff; st.ikey = key; L.innerHTML = `<div class="pr-empty">Cargando…</div>`;
    try {
      const j = await call("items", { q: $("prQ").value, offset: st.ioff, ...(f ? { [f]: v } : {}) }); if (st.ikey !== key) return;
      L.innerHTML = j.rows.map((x, i) => `<button type="button" class="pr-row" data-i="${i}" aria-expanded="false"><div class="pr-main"><div class="pr-name">${esc(x.sku || "Sin SKU")}</div><div class="pr-meta">${esc(x.title)}</div>${x.why ? `<div class="pr-meta">${esc(x.why)}</div>` : ""}</div><div class="pr-side"><b>${m(x.price)}${x.st === "cambiar" ? " → " + m(x.target) : ""}</b><span class="pr-meta">${P[x.st]}${x.bo === "on" ? " · Best Offer" : ""}</span></div></button><div class="pr-row" data-d="${i}" style="display:none"></div>`).join("") || `<div class="pr-empty">No hay productos con ese filtro.</div>`;
      L.querySelectorAll("[data-i]").forEach((b) => (b.onclick = async () => {
        const x = j.rows[b.dataset.i], d = L.querySelector(`[data-d="${b.dataset.i}"]`), o = d.style.display === "none"; d.style.display = o ? "" : "none"; b.setAttribute("aria-expanded", o); if (!o) return;
        const row = [["Costo BRK", x.cost == null ? "–" : `${m(x.cost)} (${x.src} $)`], ["MAP", m(x.map)], ["Peso", x.oz == null ? "–" : x.oz >= 16 ? (x.oz / 16).toFixed(2) + " lb" : x.oz + " oz"], ["Medida más larga", x.ov ? x.ov + '"' : "Sin medidas"], ["Tarifa de envío", m(x.ship)], ["Ganancia requerida", m(x.req)], ["Ganancia actual", m(x.pnow)], ["Precio según la regla", m(x.target)], ["Método", x.met ?? "–"], ["Best Offer", B[x.bo] + (x.bo === "on" ? `: acepta desde ${m(x.acc)}` : "")]];
        d.innerHTML = `<div class="pr-main"><dl class="pr-dl">${row.map(([a, c]) => `<div><dt>${a}</dt><dd>${esc(c)}</dd></div>`).join("")}</dl><p class="pr-meta">${esc(x.bwhy || "")}</p><div class="pr-meta" data-h>Cargando historial…</div></div>`;
        try { const h = (await call("history", { sku: x.sku })).rows; d.querySelector("[data-h]").innerHTML = h.length ? "<b>Historial</b><br>" + h.slice(0, 15).map((e) => `${fdate(e.created_at)}: ${K[e.kind][0]}, ${e.kind.startsWith("bo_") ? `${m(e.old_acc)} → ${m(e.new_acc)}` : `${m(e.old_price)} → ${m(e.new_price)}`}${E[e.status] ? " (" + E[e.status].toLowerCase() + ")" : ""}`).join("<br>") : "Sin movimientos todavía."; } catch (e) { d.querySelector("[data-h]").textContent = e.message; }
      }));
      more($("prItemsM"), j.count, st.ioff, (o) => { st.ioff = o; items(); });
    } catch (e) { L.innerHTML = `<div class="pr-empty">No se pudo cargar: ${esc(e.message)}</div>`; }
  }
  let tq; $("prQ").oninput = () => { clearTimeout(tq); tq = setTimeout(() => { st.ioff = 0; items(); }, 350); }; $("prF").onchange = () => { st.ioff = 0; items(); };

  // ---------- ajustes ----------
  const CF = [["big_pct", "Pedir aprobación si el precio cambia más de (%)", "0 = nunca pedir"], ["max_changes", "Pedir aprobación si son más de (cambios por revisión)", "0 = sin máximo"], ["min_price", "Precio mínimo de publicación ($)", ""], ["tin_rect", "Letreros rectangulares ($)", "Tin Signs y letreros Remington"], ["tin_circ", "Letreros circulares ($)", ""]];
  function settings() {
    const { config: c, rules: r, locks } = st.s;
    if (!$("prCfg").contains(document.activeElement)) $("prCfg").innerHTML = CF.map(([k, t, h]) => `<div><label class="f" for="pc_${k}">${t}</label><input type="number" step="any" min="0" id="pc_${k}" value="${c[k]}">${h ? `<div class="help">${h}</div>` : ""}</div>`).join("");
    $("prLks").innerHTML = locks.length ? `<div class="chips">${locks.map((x) => `<span class="chip">${esc(x.sku)}<button type="button" data-l="${esc(x.sku)}" aria-label="Quitar ${esc(x.sku)}">×</button></span>`).join("")}</div>` : `<span class="muted">Ninguno. Los SKUs con CPAS o AUCT ya están protegidos.</span>`;
    $("prLks").querySelectorAll("[data-l]").forEach((b) => act(b, async () => { await call("lock", { sku: b.dataset.l, off: true }); await load(); }));
    $("prRules").innerHTML = [["Comisión", `${r.fee_pct}% + ${m(r.fee_fixed)}`], ["Envío hasta 15 oz", r.ship.map((x) => `${x.max_oz} oz ${m(x.cost)}`).join(" · ")], ["Envío desde 2 lb", `${m(r.heavy[0]?.cost)} a ${m(r.heavy.at(-1)?.cost)}, lo paga el cliente`], ["Ganancia por costo", r.profit.map((x) => `hasta $${x.max}: ${m(x.profit)}`).join(" · ") + ` · más de $${Math.max(...r.profit.map((x) => x.max))}: 10% del costo`], ["Extras", `${r.w_from} lb o más +${m(r.w_extra)} · 24" +${m(r.ov24)} · 38" +${m(r.ov38)}`], ["Best Offer", `Solo si el MAP menos ${r.disc}% deja la ganancia`]].map(([a, b]) => `<div><dt>${a}</dt><dd style="font-weight:500">${esc(b)}</dd></div>`).join("");
  }
  act($("prSave"), async () => { await call("save_config", { config: Object.fromEntries(CF.map(([k]) => [k, $("pc_" + k).value])) }); toast("Guardado"); document.activeElement?.blur(); await load(); });
  act($("prLkA"), async () => { await call("lock", { sku: $("prLk").value }); $("prLk").value = ""; toast("La app ya no le cambia el precio"); await load(); });

  function page(p) {
    st.page = p; $("prNav").querySelectorAll("button").forEach((b) => b.classList.toggle("act", b.dataset.p === p));
    ["res", "rep", "pro", "aju"].forEach((x) => ($("pr-" + x).style.display = x === p ? "" : "none"));
  }
  $("prNav").querySelectorAll("button").forEach((b) => (b.onclick = () => { page(b.dataset.p); if (b.dataset.p === "rep") runsList(); if (b.dataset.p === "pro") items(); if (b.dataset.p === "aju" && st.s) settings(); if (b.dataset.p === "res") load(); }));
  document.querySelector('#tabs button[data-v="precios"]').addEventListener("click", load);
})();
