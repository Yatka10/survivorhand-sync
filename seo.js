// ---- SEO de colecciones: detectar problemas, cargar textos por lotes, publicar y restaurar ----
(() => {
  const FN = "https://rydozqmsujpkfvrgovok.supabase.co/functions/v1/seo";
  const ADMIN = "shopify://admin/";
  const root = $("v-seo");
  const CSS = `
#v-seo .so-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px}
#v-seo .so-head .desc{margin:0}
#v-seo .so-head>div:first-child{min-width:0;flex:1 1 260px}
#v-seo .so-nav{margin-bottom:14px;max-width:100%}
#v-seo .so-nav button{padding:8px 16px}
#v-seo .so-issues{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-bottom:14px}
#v-seo .so-issue{text-align:left;border:1px solid var(--line);background:#fff;border-radius:10px;padding:10px 12px;font:inherit;color:var(--ink);cursor:pointer;min-width:0}
#v-seo .so-issue:hover{background:var(--soft)}
#v-seo .so-issue.on{border-color:var(--green);background:var(--green-l)}
#v-seo .so-issue b{display:block;font-size:20px;font-weight:650;line-height:1.2;font-variant-numeric:tabular-nums}
#v-seo .so-issue span{display:block;color:var(--ink2);font-size:12px}
#v-seo .so-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
#v-seo .so-tools input[type=text]{flex:1 1 200px;width:auto;min-width:0}
#v-seo .so-tools label{display:inline-flex;align-items:center;gap:6px;cursor:pointer;color:var(--ink2)}
#v-seo .so-list{border:1px solid var(--line);border-radius:10px;overflow:hidden}
#v-seo .so-row{display:flex;align-items:center;gap:12px;padding:10px 14px;border-top:1px solid var(--line);min-width:0}
#v-seo .so-row:first-child{border-top:0}
#v-seo .so-main{flex:1 1 auto;min-width:0}
#v-seo .so-name{font-weight:600;overflow-wrap:anywhere}
#v-seo .so-meta{color:var(--ink2);font-size:12px;overflow-wrap:anywhere}
#v-seo .so-tags{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;flex:0 1 auto;max-width:55%}
#v-seo .pill{white-space:nowrap}
#v-seo .so-tags .pill,#v-seo summary .pill{padding:1px 8px;font-size:11px}
#v-seo .so-empty{padding:32px 14px;text-align:center;color:var(--ink2)}
#v-seo .so-bar{height:8px;background:var(--soft);border-radius:99px;overflow:hidden;margin:12px 0 6px}
#v-seo .so-bar>div{height:100%;width:0;background:var(--green);transition:width .3s}
#v-seo .so-msg{color:var(--ink2);margin:8px 0 0;overflow-wrap:anywhere}
#v-seo .so-msg:empty{display:none}
#v-seo .so-bad{margin:8px 0 0;padding-left:18px;max-height:180px;overflow:auto}
#v-seo details.so-item{border-top:1px solid var(--line)}
#v-seo details.so-item:first-child{border-top:0}
#v-seo summary{display:flex;align-items:center;gap:10px;padding:11px 14px;cursor:pointer;list-style:none;min-width:0}
#v-seo summary::-webkit-details-marker{display:none}
#v-seo summary::after{content:"▾";color:var(--mute);flex:none}
#v-seo details[open]>summary::after{content:"▴"}
#v-seo input[type=checkbox]{width:16px;height:16px;margin:0;flex:none;accent-color:var(--green-d)}
#v-seo .so-cmp{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;padding:4px 14px 14px}
#v-seo .so-side{border:1px solid var(--line);border-radius:10px;padding:12px;min-width:0;overflow-wrap:anywhere}
#v-seo .so-side.new{border-color:var(--green)}
#v-seo .so-side h4{margin:0 0 8px;font-size:12px;font-weight:650;color:var(--ink2)}
#v-seo .so-g{background:var(--soft);border-radius:8px;padding:10px;margin-bottom:10px}
#v-seo .so-g b{display:block;color:#1a0dab;font-size:15px;font-weight:500;line-height:1.3}
#v-seo .so-g span{display:block;color:var(--ink2);font-size:12px;margin-top:3px}
#v-seo .so-body{max-height:260px;overflow:auto}
#v-seo .so-body p{margin:0 0 8px}#v-seo .so-body ul,#v-seo .so-body ol{margin:0 0 8px;padding-left:18px}
#v-seo .so-same{color:var(--mute)}
#v-seo .so-note{padding:0 14px 12px;color:#5e4200}
#v-seo .so-note.bad{color:var(--red)}
#v-seo .so-foot{position:sticky;bottom:0;display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:var(--card);padding:12px 0 2px;margin-top:8px}
#v-seo .so-foot .grow{flex:1 1 auto;color:var(--ink2)}
@media (max-width:640px){
#v-seo .so-row{flex-wrap:wrap;gap:6px}#v-seo .so-main{flex:1 1 100%}#v-seo .so-tags{justify-content:flex-start;max-width:100%}
#v-seo .so-cmp{grid-template-columns:minmax(0,1fr)}
#v-seo .so-nav{display:flex;flex-wrap:wrap;overflow:hidden}#v-seo .so-nav button{flex:1 1 30%;padding:8px 4px;border:0;box-shadow:0 0 0 .5px #d4d4d4}
#v-seo .so-foot .btn,#v-seo .so-tools .btn{flex:1 1 auto;justify-content:center}#v-seo .so-foot .grow{flex-basis:100%}}`;

  root.innerHTML = `<style>${CSS}</style>
  <div class="seg so-nav" id="soNav"><button type="button" data-p="marcas" class="act">Marcas</button><button type="button" data-p="lotes">Lotes</button><button type="button" data-p="productos">Productos</button><button type="button" data-p="auto">Automático</button><button type="button" data-p="redir">Redirecciones</button></div>
  <div id="so-marcas"><div class="card">
    <div class="so-head"><div><h2>Textos de las marcas</h2><p class="desc">Revisa qué le falta a cada marca, descarga la plantilla y súbela con los textos nuevos. Nada se publica al subirla.</p></div>
      <div class="row"><button type="button" class="btn sec2" id="soDown" disabled>Descargar plantilla</button><button type="button" class="btn" id="soUp" disabled>Subir plantilla</button><input type="file" id="soFile" accept=".csv,text/csv" style="display:none"></div></div>
    <div id="soUpMsg"></div>
    <div class="so-issues" id="soIssues"></div>
    <div class="so-tools"><input type="text" id="soQ" placeholder="Buscar marca…" aria-label="Buscar marca"><label><input type="checkbox" id="soStock" checked>Solo con productos</label><label><input type="checkbox" id="soAll">Incluir otras colecciones</label><button type="button" class="btn sec2" id="soReload">Actualizar</button></div>
    <div class="so-list" id="soList"><div class="so-empty">Cargando marcas…</div></div>
    <p class="so-msg" id="soCount"></p>
  </div></div>
  <div id="so-lotes" style="display:none">
    <div class="card" id="soBatches"><div class="so-head"><div><h2>Lotes de textos</h2><p class="desc">Cada lote guarda el texto anterior, así que siempre puedes volver atrás.</p></div></div><div class="so-list" id="soBList"><div class="so-empty">Cargando lotes…</div></div></div>
    <div class="card" id="soDetail" style="display:none"></div>
  </div>
  <div id="so-productos" style="display:none"><div class="card">
    <div class="so-head"><div><h2>Revisión de productos</h2><p class="desc">Busca datos malos, descripciones cortas y títulos repetidos en los productos activos. Solo lee, no cambia nada.</p></div>
      <div class="row"><button type="button" class="btn sec2" id="soPDown" style="display:none">Descargar lista</button><button type="button" class="btn" id="soPRun">Revisar productos</button></div></div>
    <div id="soPProg" style="display:none"><div class="so-bar"><div id="soPBar"></div></div></div><p class="so-msg" id="soPMsg"></p>
    <div class="so-issues" id="soPIssues" style="margin-top:12px"></div><div class="so-list" id="soPList" style="display:none"></div>
  </div></div>
  <div id="so-auto" style="display:none"><div class="card">
    <div class="so-head"><div><h2>Productos nuevos</h2><p class="desc">Cada 15 minutos busca productos nuevos y les pone título y descripción de Google, usando solo la información del propio producto. Si falta información, lo aparta. Si ya tiene su propio título, no lo toca. Si le cambias el nombre a un producto, actualiza su texto.</p></div>
      <div class="row"><button type="button" class="btn sec2" id="soAOn" disabled>…</button><button type="button" class="btn" id="soARun" disabled>Revisar ahora</button></div></div>
    <p class="so-msg" id="soAMsg" style="margin:0 0 12px"></p>
    <div class="so-issues" id="soAIssues"></div>
    <div class="so-list" id="soAList"><div class="so-empty">Cargando…</div></div>
  </div></div>
  <div id="so-redir" style="display:none"><div class="card">
    <div class="so-head"><div><h2>Redirecciones</h2><p class="desc">Cuando se borra un producto, su dirección vieja lleva sola al mismo producto en su dirección nueva o a la página de su marca. Si el producto vuelve, se ve el producto.</p></div>
      <div class="row"><button type="button" class="btn sec2" id="soROn" disabled>…</button><button type="button" class="btn" id="soRRun" disabled>Revisar ahora</button></div></div>
    <p class="so-msg" id="soRMsg" style="margin:0 0 12px"></p>
    <div class="so-issues" id="soRIssues"></div>
    <input type="text" id="soRQ" placeholder="Buscar por nombre del producto" aria-label="Buscar redirección" style="width:100%;margin:0 0 12px">
    <div class="so-list" id="soRList"><div class="so-empty">Cargando…</div></div>
  </div></div>`;

  const st = { rows: [], loaded: false, loading: null, f: null, pf: null, prods: [], batch: null, items: [], sel: new Set(), busy: false };

  async function call(action, extra = {}, url = FN) {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + (await shopify.idToken()) }, body: JSON.stringify({ action, ...extra }) });
    const j = await r.json().catch(() => ({ error: "Respuesta inválida del servidor" }));
    if (!r.ok || j.error) throw new Error(j.error || "HTTP " + r.status);
    return j;
  }

  // ---------- textos ----------
  const plain = (h) => (h ? new DOMParser().parseFromString(String(h).replace(/<\/(p|li|h[1-6]|div)>|<br\s*\/?>/gi, "$& "), "text/html").body.textContent.replace(/\s+/g, " ").trim() : "");
  const words = (t) => (t ? t.split(" ").length : 0);
  const key = (t) => t.toLowerCase().replace(/\s+/g, " ").trim();
  const OKT = new Set(["P", "BR", "UL", "OL", "LI", "STRONG", "B", "EM", "I", "H2", "H3"]);
  // vuelve a armar el HTML solo con etiquetas simples y sin atributos
  function safe(html) {
    const walk = (n) => [...n.childNodes].map((c) => c.nodeType === 3 ? esc(c.textContent) : c.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(c.tagName) ? "" : c.tagName === "BR" ? "<br>" : OKT.has(c.tagName) ? `<${c.tagName.toLowerCase()}>${walk(c)}</${c.tagName.toLowerCase()}>` : walk(c)).join("");
    return walk(new DOMParser().parseFromString(String(html || ""), "text/html").body);
  }
  const spanish = (t) => /[¿¡]/.test(t) || (t.toLowerCase().match(/(?<![\p{L}])(los|las|para|con|una|del|que|más|cuchillos?|navajas?|marca|acero)(?![\p{L}])/gu) || []).length >= 3;
  // texto simple → párrafos y listas
  function toHtml(t) {
    if (/<[a-z][^>]*>/i.test(t)) return t.replace(/\r?\n\s*/g, "");
    const out = []; let list = [];
    const flush = () => { if (list.length) out.push(`<ul>${list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`); list = []; };
    for (const raw of t.split(/\r?\n/)) {
      const l = raw.trim();
      if (/^[-•*]\s+/.test(l)) list.push(l.replace(/^[-•*]\s+/, "")); else { flush(); if (l) out.push(`<p>${esc(l)}</p>`); }
    }
    flush();
    return out.join("");
  }

  // ---------- CSV ----------
  const cell = (v) => { let s = String(v ?? ""); if (/^[=+@\t]|^-(?!\s)/.test(s)) s = "'" + s; return /[",;\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  function saveCsv(name, rows) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  function parseCsv(t) {
    t = t.replace(/^﻿/, "");
    const first = t.split(/\r?\n/, 1)[0], d = [",", ";", "\t"].sort((a, b) => first.split(b).length - first.split(a).length)[0];
    const rows = []; let row = [], c = "", q = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"' && !c) q = true;
      else if (ch === d) { row.push(c); c = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && t[i + 1] === "\n") i++; row.push(c); rows.push(row); row = []; c = ""; }
      else c += ch;
    }
    if (c || row.length) { row.push(c); rows.push(row); }
    return rows.filter((r) => r.some((x) => x.trim()));
  }
  async function readFile(f) {
    const b = await f.arrayBuffer();
    try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch { return new TextDecoder("windows-1252").decode(b); }
  }
  const many = (n, one) => `${fmt(n)} ${one}${n === 1 ? "" : "s"}`;
  const day = () => new Date().toLocaleDateString("en-CA");

  // ---------- marcas ----------
  const ISS = { sin_texto: ["Sin descripción", "bad"], corto: ["Texto corto", "warn"], sin_google: ["Sin título o descripción en Google", "bad"], largo: ["Se corta en Google", "warn"], repetido: ["Textos repetidos", "warn"], generico: ["Descripción genérica", "warn"], espanol: ["Texto en español", "bad"] };
  function analyze() {
    const cnt = { t: {}, m: {}, b: {} }, add = (o, k) => { if (k) o[k] = (o[k] || 0) + 1; };
    for (const r of st.rows) { r.txt = plain(r.body); r.w = words(r.txt); if (!r.products) continue; add(cnt.t, key(r.title)); add(cnt.m, key(r.meta)); add(cnt.b, key(r.txt)); }
    for (const r of st.rows) {
      const s = [];
      if (!r.w) s.push("sin_texto"); else if (r.w < 40) s.push("corto");
      if (!r.title || !r.meta) s.push("sin_google");
      if (r.title.length > 60 || r.meta.length > 160) s.push("largo");
      if (cnt.t[key(r.title)] > 1 || cnt.m[key(r.meta)] > 1 || cnt.b[key(r.txt)] > 1) s.push("repetido");
      if (/genuine products, great prices/i.test(r.meta)) s.push("generico");
      if (spanish(r.txt + " " + r.meta)) s.push("espanol");
      r.iss = s;
    }
  }
  const scope = () => st.rows.filter((r) => (r.brand || $("soAll").checked) && (r.products || !$("soStock").checked));
  const filtered = () => { const q = key($("soQ").value); return scope().filter((r) => (!st.f || r.iss.includes(st.f)) && (!q || key(r.name).includes(q) || r.handle.includes(q))); };
  function issueButtons(box, defs, rows, cur, fn) {
    const n = (k) => rows.filter((r) => r.iss.includes(k)).length;
    box.innerHTML = [["", "Todas"], ...Object.entries(defs).map(([k, v]) => [k, v[0]])].map(([k, t]) => `<button type="button" class="so-issue ${(cur || "") === k ? "on" : ""}" data-k="${k}"><b>${fmt(k ? n(k) : rows.length)}</b><span>${t}</span></button>`).join("");
    box.querySelectorAll("button").forEach((b) => (b.onclick = () => fn(b.dataset.k || null)));
  }
  function renderBrands() {
    issueButtons($("soIssues"), ISS, scope(), st.f, (k) => { st.f = k; renderBrands(); });
    const rows = filtered();
    $("soList").innerHTML = rows.slice(0, 150).map((r) => `<div class="so-row"><div class="so-main"><div class="so-name">${esc(r.name)}</div><div class="so-meta">${many(r.products, "producto")} · ${fmt(r.w)} palabras</div></div><div class="so-tags">${r.iss.length ? r.iss.map((k) => `<span class="pill ${ISS[k][1]}">${ISS[k][0]}</span>`).join("") : '<span class="pill ok">Bien</span>'}</div></div>`).join("") || '<div class="so-empty">No hay marcas con ese filtro.</div>';
    $("soCount").textContent = rows.length > 150 ? `Se muestran 150 de ${fmt(rows.length)}. La plantilla descarga todas.` : `${fmt(rows.length)} en la lista`;
    $("soDown").disabled = !rows.length;
  }
  function loadBrands(force) {
    if (st.loading) return st.loading;
    if (st.loaded && !force) return Promise.resolve();
    st.loading = (async () => {
      $("soReload").disabled = $("soUp").disabled = true;
      try {
        const rows = []; let after = null;
        do {
          const j = await call("list", { after });
          rows.push(...j.rows); after = j.next;
          $("soCount").textContent = `Leyendo colecciones de Shopify… ${fmt(rows.length)}`;
        } while (after);
        st.rows = rows; analyze(); st.loaded = true; $("soUp").disabled = false; renderBrands();
      } catch (e) { $("soList").innerHTML = `<div class="so-empty">No se pudieron cargar las marcas: ${esc(e.message)}</div>`; $("soCount").textContent = ""; }
      finally { $("soReload").disabled = false; st.loading = null; }
    })();
    return st.loading;
  }
  const HEAD = ["handle", "marca", "productos", "titulo_google", "descripcion_google", "texto"];
  $("soDown").onclick = () => saveCsv(`plantilla_seo_marcas_${day()}.csv`, [HEAD, ...filtered().map((r) => [r.handle, r.name, r.products, r.title, r.meta, r.body])]);
  $("soUp").onclick = () => $("soFile").click();
  const note = (cls, html) => { $("soUpMsg").innerHTML = html ? `<div class="banner ${cls}"><div style="min-width:0;overflow-wrap:anywhere">${html}</div></div>` : ""; };
  $("soFile").onchange = async () => {
    const f = $("soFile").files[0]; $("soFile").value = "";
    if (!f) return;
    note("info", "Revisando la plantilla…"); $("soUp").disabled = true;
    try {
      const [head, ...rows] = parseCsv(await readFile(f));
      const ix = Object.fromEntries(HEAD.map((h) => [h, (head || []).findIndex((x) => key(x) === h)]));
      if (ix.handle < 0 || (ix.titulo_google < 0 && ix.descripcion_google < 0 && ix.texto < 0)) throw new Error("La plantilla debe traer la columna handle y al menos una de estas: titulo_google, descripcion_google o texto");
      await loadBrands(true);
      if (!st.loaded) throw new Error("No se pudo leer Shopify para comparar");
      const by = new Map(st.rows.map((r) => [r.handle, r])), items = [], bad = [];
      const get = (r, k) => (ix[k] < 0 ? "" : (r[ix[k]] || "").trim().replace(/^'(?=[=+@-])/, ""));
      const one = (h) => h.replace(/\r?\n\s*/g, "").trim();
      for (const r of rows) {
        const h = get(r, "handle"), cur = by.get(h);
        if (!cur) { bad.push({ handle: h || "(vacío)", error: "No existe esa colección" }); continue; }
        const t = get(r, "titulo_google"), m = get(r, "descripcion_google"), b = get(r, "texto");
        // vacío o igual a lo publicado = no cambia
        const it = { id: cur.id, handle: h, title: t && t !== cur.title ? t : null, meta: m && m !== cur.meta ? m : null, body: b && one(b) !== one(cur.body) ? toHtml(b) : null };
        if (it.title || it.meta || it.body) items.push(it);
      }
      const fail = (l) => note("bad", `<b>No se creó el lote. Corrige esto y vuelve a subirla:</b><ul class="so-bad">${l.map((x) => `<li><b>${esc(x.handle)}</b>: ${esc(x.error)}</li>`).join("")}</ul>`);
      if (bad.length) return fail(bad);
      if (!items.length) throw new Error("No hay cambios: los textos son iguales a los publicados");
      if (items.length > 500) throw new Error("Máximo 500 marcas con cambios por lote");
      const j = await call("batch_create", { name: f.name.replace(/\.csv$/i, ""), items });
      if (j.bad) return fail(j.bad);
      note(""); toast(`Lote creado con ${many(j.created, "marca")}. Revísalo antes de publicar.`);
      page("lotes"); openBatch(j.id);
    } catch (e) { note("bad", esc(e.message)); }
    finally { $("soUp").disabled = !st.loaded; }
  };
  $("soQ").oninput = $("soStock").onchange = $("soAll").onchange = () => st.loaded && renderBrands();
  $("soReload").onclick = () => loadBrands(true);

  // ---------- lotes ----------
  const IS = { pendiente: ["Por publicar", "warn"], aplicada: ["Publicada", "ok"], restaurada: ["Restaurada", "info"], cambio: ["Cambió en Shopify", "bad"], error: ["Con error", "bad"] };
  async function loadBatches() {
    $("soDetail").style.display = "none"; $("soBatches").style.display = ""; st.batch = null;
    try {
      const { batches } = await call("batches");
      if (st.batch) return;
      $("soBList").innerHTML = batches.map((b) => `<div class="so-row"><div class="so-main"><div class="so-name">${esc(b.name)}</div><div class="so-meta">${fdate(b.created_at)} · ${many(b.total, "página")}</div></div><div class="so-tags">${Object.entries(b.n).map(([k, n]) => `<span class="pill ${IS[k][1]}">${IS[k][0]}: ${fmt(n)}</span>`).join("")}</div><button type="button" class="btn sec2" data-id="${b.id}">Abrir</button></div>`).join("") || '<div class="so-empty">Todavía no hay lotes. Sube una plantilla desde Marcas.</div>';
      $("soBList").querySelectorAll("button").forEach((x) => (x.onclick = () => openBatch(+x.dataset.id)));
    } catch (e) { $("soBList").innerHTML = `<div class="so-empty">No se pudieron cargar los lotes: ${esc(e.message)}</div>`; }
  }
  async function openBatch(id) {
    st.batch = { id }; st.sel.clear();
    $("soBatches").style.display = "none"; $("soDetail").style.display = ""; $("soDetail").innerHTML = '<div class="so-empty">Abriendo lote…</div>';
    try {
      const j = await call("batch_get", { id });
      if (st.batch?.id !== id) return;
      st.batch = j.batch; st.items = j.items;
      st.items.forEach((i) => i.status === "pendiente" && st.sel.add(i.id));
      renderBatch();
    } catch (e) { $("soDetail").innerHTML = `<div class="so-empty">${esc(e.message)}</div>`; }
  }
  function warns(i) {
    const a = i.after, w = [];
    if (a.title && a.title.length > 60) w.push(`El título tiene ${a.title.length} letras; Google suele cortarlo después de 60.`);
    if (a.meta && a.meta.length > 160) w.push(`La descripción de Google tiene ${a.meta.length} letras; suele cortarse después de 160.`);
    if (a.body && words(plain(a.body)) < 40) w.push("El texto tiene menos de 40 palabras.");
    if (spanish([a.title, a.meta, plain(a.body)].join(" "))) w.push("Parece estar en español.");
    return w;
  }
  const side = (t, x, ref, cls) => {
    const v = (f) => (x[f] === null || x[f] === undefined ? ref[f] : x[f]), same = (f) => cls && (x[f] === null || x[f] === undefined) ? ' class="so-same"' : "";
    return `<div class="so-side ${cls}"><h4>${t}</h4><div class="so-g"><b${same("title")}>${esc(v("title")) || "(sin título)"}</b><span${same("meta")}>${esc(v("meta")) || "(sin descripción)"}</span></div><div class="so-body"><div${same("body")}>${safe(v("body")) || "(sin texto)"}</div></div></div>`;
  };
  function renderBatch(open = new Set()) {
    const L = st.items, n = (s) => L.filter((i) => i.status === s).length;
    $("soDetail").innerHTML = `<button type="button" class="btn plain" id="soBack" style="margin-bottom:8px">← Todos los lotes</button>
      <div class="so-head"><div><h2>${esc(st.batch.name)}</h2><p class="desc">${fdate(st.batch.created_at)} · ${many(L.length, "página")} · ${many(n("aplicada"), "publicada")}</p></div>${n("aplicada") ? "" : '<button type="button" class="btn sec2" id="soBDel">Borrar lote</button>'}</div>
      <div class="so-tools"><label><input type="checkbox" id="soSelAll">Seleccionar todas</label></div>
      <div class="so-list">${L.map((i) => `<details class="so-item" data-id="${i.id}" ${open.has(i.id) ? "open" : ""}><summary><input type="checkbox" data-c="${i.id}" ${st.sel.has(i.id) ? "checked" : ""} aria-label="Seleccionar ${esc(i.title)}"><div class="so-main"><div class="so-name">${esc(i.title || i.handle || i.collection_id)}</div><div class="so-meta">Cambia: ${[["title", "título"], ["meta", "descripción de Google"], ["body", "texto"]].filter(([f]) => i.after[f]).map((x) => x[1]).join(", ")}</div></div>${i.before && warns(i).length ? '<span class="pill warn">Revisar</span>' : ""}<span class="pill ${IS[i.status][1]}">${IS[i.status][0]}</span></summary>
        ${i.error ? `<div class="so-note bad">${esc(i.error)}</div>` : ""}${i.before ? warns(i).map((w) => `<div class="so-note">${esc(w)}</div>`).join("") + `<div class="so-cmp">${side("Antes", i.before, i.before, "")}${side("Nuevo", i.after, i.before, "new")}</div>` : ""}</details>`).join("")}</div>
      <div id="soBProg" style="display:none"><div class="so-bar"><div id="soBBar"></div></div></div>
      <div class="so-foot"><span class="grow" id="soBSel"></span><button type="button" class="btn sec2" id="soRefresh" title="Toma el texto actual de Shopify como respaldo y deja el texto listo para publicar">Volver a comparar</button><button type="button" class="btn sec2" id="soRest">Restaurar anterior</button><button type="button" class="btn green" id="soPub">Publicar</button></div>`;
    $("soBack").onclick = loadBatches;
    $("soDetail").querySelectorAll("[data-c]").forEach((c) => { c.onclick = (e) => e.stopPropagation(); c.onchange = () => { c.checked ? st.sel.add(+c.dataset.c) : st.sel.delete(+c.dataset.c); selUpd(); }; });
    $("soSelAll").onchange = () => { const on = $("soSelAll").checked; st.sel = new Set(on ? L.map((i) => i.id) : []); $("soDetail").querySelectorAll("[data-c]").forEach((c) => (c.checked = on)); selUpd(); };
    arm($("soPub"), () => run("batch_apply", pick(["pendiente", "error", "cambio", "restaurada"])));
    arm($("soRest"), () => run("batch_restore", pick(["aplicada"])));
    $("soRefresh").onclick = () => run("batch_refresh", pick(["cambio", "error", "restaurada"]));
    if ($("soBDel")) arm($("soBDel"), async () => { try { await call("batch_delete", { id: st.batch.id }); toast("Lote borrado"); loadBatches(); } catch (e) { toast(e.message, true); } });
    selUpd();
  }
  const pick = (s) => st.items.filter((i) => st.sel.has(i.id) && s.includes(i.status)).map((i) => i.id);
  function selUpd() {
    const p = pick(["pendiente", "error", "cambio", "restaurada"]).length, r = pick(["aplicada"]).length, c = pick(["cambio", "error", "restaurada"]).length;
    $("soBSel").textContent = many(st.sel.size, "seleccionada");
    $("soSelAll").checked = st.sel.size === st.items.length;
    const set = (id, n, t) => { const b = $(id); b.disabled = st.busy || !n; b.dataset.t = n ? `${t} (${n})` : t; b.textContent = b.dataset.t; b.classList.remove("red"); b.armed = false; };
    set("soPub", p, "Publicar"); set("soRest", r, "Restaurar anterior"); set("soRefresh", c, "Volver a comparar");
    $("soRefresh").style.display = c ? "" : "none"; $("soRest").style.display = r ? "" : "none";
  }
  function arm(b, fn) {
    b.dataset.t = b.textContent;
    b.onclick = () => {
      if (b.armed) { b.armed = false; b.classList.remove("red"); b.textContent = b.dataset.t; fn(); return; }
      b.armed = true; b.classList.add("red"); b.textContent = "Confirmar: " + b.dataset.t.toLowerCase();
      setTimeout(() => { if (b.armed) { b.armed = false; b.classList.remove("red"); b.textContent = b.dataset.t; } }, 5000);
    };
  }
  async function run(action, ids) {
    if (st.busy || !ids.length) return;
    const id = st.batch.id; st.busy = true; selUpd(); $("soBProg").style.display = "";
    let ok = 0, bad = 0, fail = null;
    try {
      for (let k = 0; k < ids.length; k += 5) {
        const j = await call(action, { id, items: ids.slice(k, k + 5) });
        for (const r of j.results || []) r.error ? bad++ : ok++;
        if ($("soBBar")) $("soBBar").style.width = Math.round((100 * Math.min(ids.length, k + 5)) / ids.length) + "%";
      }
    } catch (e) { fail = e.message; }
    st.busy = false; st.loaded = false;
    if (action !== "batch_refresh") toast(`${many(ok, action === "batch_apply" ? "publicada" : "restaurada")}${bad ? ` · ${fmt(bad)} sin cambiar, revisa el motivo` : ""}${fail ? " · se detuvo: " + fail : ""}`, !!(bad || fail));
    else if (fail) toast(fail, true);
    if (st.batch?.id !== id) return;
    try { const j = await call("batch_get", { id }); st.items = j.items; } catch (e) { toast(e.message, true); }
    const open = new Set([...$("soDetail").querySelectorAll("details[open]")].map((d) => +d.dataset.id));
    renderBatch(open);
  }

  // ---------- productos (solo lectura) ----------
  const PIS = { dato: ["Dato malo en la ficha", "bad"], sin_texto: ["Sin descripción", "bad"], corto: ["Descripción corta", "warn"], repetido: ["Título repetido", "warn"] };
  async function readLines(url, onObj, onBytes) {
    const r = await fetch(url);
    if (!r.ok) throw new Error("No se pudo descargar la lectura de Shopify");
    const rd = r.body.pipeThrough(new TextDecoderStream()).getReader(); let buf = "", n = 0;
    for (;;) {
      const { done, value } = await rd.read();
      buf += value || ""; n += (value || "").length;
      const p = buf.split("\n"); buf = done ? "" : p.pop();
      for (const l of p) if (l.trim()) onObj(JSON.parse(l));
      onBytes(n);
      if (done) return;
    }
  }
  // texto rápido sin DOMParser: son decenas de miles de fichas
  const quick = (h) => (h || "").replace(/<!--[\s\S]*?-->/g, "").replace(/<\/(p|li|div|h\d)>|<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  $("soPRun").onclick = async () => {
    const btn = $("soPRun"), say = (t) => ($("soPMsg").textContent = t), bar = (p) => ($("soPBar").style.width = p + "%");
    btn.disabled = true; $("soPProg").style.display = ""; bar(3); say("Pidiendo los productos a Shopify…");
    try {
      const { op } = await call("products_start");
      let j;
      for (;;) {
        await new Promise((r) => setTimeout(r, 4000));
        j = await call("products_status", { op });
        if (j.status === "ready") break;
        say(`Shopify está preparando los datos… ${fmt(j.objects)} productos`); bar(Math.min(45, 5 + j.objects / 1200));
      }
      const rows = [], titles = {};
      if (j.url) await readLines(j.url, (p) => {
        const t = quick(p.descriptionHtml), w = words(t), iss = [];
        if (p.handle.length > 7 && p.handle.includes("-") && t.toLowerCase().includes(p.handle.toLowerCase())) iss.push("dato");
        if (!w) iss.push("sin_texto"); else if (w < 30) iss.push("corto");
        titles[key(p.title)] = (titles[key(p.title)] || 0) + 1;
        rows.push({ id: p.id.split("/").pop(), handle: p.handle, name: p.title, vendor: p.vendor, w, iss });
      }, (n) => { bar(Math.min(98, 45 + (53 * n) / (j.size || 1))); say(`Revisando… ${fmt(rows.length)} productos`); });
      rows.forEach((r) => titles[key(r.name)] > 1 && r.iss.push("repetido"));
      st.prods = rows; st.pf = null; renderProds(); bar(100);
      say(`${fmt(rows.length)} productos activos revisados. ${fmt(rows.filter((r) => r.iss.length).length)} tienen algo por mejorar.`);
    } catch (e) { say("No se pudo terminar la revisión: " + e.message); }
    finally { btn.disabled = false; btn.textContent = "Revisar otra vez"; $("soPProg").style.display = "none"; }
  };
  const prodRows = () => st.prods.filter((r) => (st.pf ? r.iss.includes(st.pf) : r.iss.length));
  function renderProds() {
    const all = st.prods.filter((r) => r.iss.length), rows = prodRows();
    issueButtons($("soPIssues"), PIS, all, st.pf, (k) => { st.pf = k; renderProds(); });
    $("soPList").style.display = ""; $("soPDown").style.display = rows.length ? "" : "none";
    $("soPList").innerHTML = rows.slice(0, 100).map((r) => `<div class="so-row"><div class="so-main"><div class="so-name"><a href="${ADMIN}products/${esc(r.id)}" target="_top">${esc(r.name)}</a></div><div class="so-meta">${esc(r.vendor)} · ${fmt(r.w)} palabras</div></div><div class="so-tags">${r.iss.map((k) => `<span class="pill ${PIS[k][1]}">${PIS[k][0]}</span>`).join("")}</div></div>`).join("") + (rows.length > 100 ? `<div class="so-empty">Se muestran 100 de ${fmt(rows.length)}. Descarga la lista para verlos todos.</div>` : "") || '<div class="so-empty">No se encontraron problemas.</div>';
  }
  $("soPDown").onclick = () => saveCsv(`productos_por_mejorar_${day()}.csv`, [["handle", "titulo", "marca", "palabras", "problemas", "admin"], ...prodRows().map((r) => [r.handle, r.name, r.vendor, r.w, r.iss.map((k) => PIS[k][0]).join(" | "), `https://admin.shopify.com/store/my-free-knives/products/${r.id}`])]);

  // ---------- automático ----------
  const AS = { aplicada: ["Publicado", "ok"], restaurada: ["Restaurado", "info"], apartado: ["Apartado", "warn"], conservado: ["Respetado", "info"], enviando: ["Publicando", "info"], error: ["Con error", "bad"] };
  const AF = { publicados: "Publicados", apartados: "Apartados", respetados: "Respetados" };
  const au = { f: "publicados", on: null, busy: false };
  const auto = (action, extra) => call(action, extra, FN + "-auto");
  async function loadAuto() {
    const f = au.f;
    try {
      const j = await auto("status", { filtro: f });
      if (f !== au.f) return;
      au.on = j.activo;
      const b = $("soAOn"); b.disabled = au.busy; b.textContent = j.activo ? "Apagar" : "Encender"; b.classList.remove("red"); b.armed = false;
      $("soARun").disabled = au.busy;
      $("soAMsg").innerHTML = `<span class="pill ${j.activo ? "ok" : "warn"}">${j.activo ? "Encendido" : "Apagado"}</span> ${j.ultima ? "Última revisión: " + fdate(j.ultima) : "Todavía no ha revisado"}${j.info?.error ? ` · <span style="color:var(--red)">${esc(j.info.error)}</span>` : ""}`;
      $("soAIssues").innerHTML = Object.entries(AF).map(([k, t]) => `<button type="button" class="so-issue ${f === k ? "on" : ""}" data-k="${k}"><b>${fmt(j.n[k])}</b><span>${t}</span></button>`).join("");
      $("soAIssues").querySelectorAll("button").forEach((x) => (x.onclick = () => { au.f = x.dataset.k; loadAuto(); }));
      const g = (t, a, d, c) => `<div class="so-side ${c}"><h4>${t}</h4><div class="so-g" style="margin:0"><b>${esc(a) || "(sin título)"}</b><span>${esc(d) || "(sin descripción)"}</span></div></div>`;
      $("soAList").innerHTML = j.rows.map((r) => `<details class="so-item"><summary><div class="so-main"><div class="so-name">${esc(r.title)}</div><div class="so-meta">${esc(r.sku)} · ${fdate(r.updated_at)}</div></div><span class="pill ${AS[r.estado][1]}">${AS[r.estado][0]}</span></summary>
        ${r.motivo ? `<div class="so-note ${r.estado === "error" ? "bad" : ""}">${esc(r.motivo)}</div>` : ""}<div class="so-cmp">${r.new_title ? g("Antes", r.old_title, r.old_desc, "") + g("Nuevo", r.new_title, r.new_desc, "new") : g("En Google ahora", r.old_title, r.old_desc, "")}</div>
        <div class="row" style="padding:0 14px 14px"><a class="btn sec2" href="${ADMIN}products/${esc(r.product_id.split("/").pop())}" target="_top">Abrir producto</a>${r.estado === "aplicada" ? `<button type="button" class="btn sec2" data-do="restore" data-id="${esc(r.product_id)}">Restaurar anterior</button>` : r.estado === "restaurada" ? `<button type="button" class="btn" data-do="apply" data-id="${esc(r.product_id)}">Volver a publicar</button>` : ""}</div></details>`).join("") || `<div class="so-empty">${f === "publicados" ? "Todavía no ha llegado ningún producto nuevo." : "No hay productos en esta lista."}</div>`;
      $("soAList").querySelectorAll("[data-do]").forEach((b) => arm(b, async () => { b.disabled = true; try { await auto(b.dataset.do, { id: b.dataset.id }); toast(b.dataset.do === "restore" ? "Texto anterior restaurado" : "Publicado"); } catch (e) { toast(e.message, true); } loadAuto(); }));
    } catch (e) { $("soAList").innerHTML = `<div class="so-empty">No se pudo cargar: ${esc(e.message)}</div>`; }
  }
  $("soAOn").onclick = () => {
    const b = $("soAOn");
    if (au.on && !b.armed) { b.armed = true; b.classList.add("red"); b.textContent = "Confirmar: apagar"; setTimeout(() => { if (b.armed) { b.armed = false; b.classList.remove("red"); b.textContent = "Apagar"; } }, 5000); return; }
    b.disabled = true; auto("set", { activo: !au.on }).then(() => toast(au.on ? "Automático apagado" : "Automático encendido")).catch((e) => toast(e.message, true)).finally(loadAuto);
  };
  $("soARun").onclick = async () => {
    const b = $("soARun"); au.busy = true; b.disabled = $("soAOn").disabled = true; b.textContent = "Revisando…";
    try {
      const j = await auto("run");
      if (j.ocupado) toast("Ya hay una revisión en curso"); else if (j.error) toast(j.error, true);
      else toast(`${many(j.publicados || 0, "publicado")} · ${many(j.apartados || 0, "apartado")} · ${many(j.respetados || 0, "respetado")}${j.actualizados ? " · " + many(j.actualizados, "actualizado") : ""}${j.errores ? " · " + fmt(j.errores) + " con error" : ""}${j.resto ? ". Quedan más, sigue en la próxima revisión" : ""}`, !!j.errores);
    } catch (e) { toast(e.message, true); }
    au.busy = false; b.textContent = "Revisar ahora"; loadAuto();
  };

  // ---------- redirecciones ----------
  const RS = { creada: ["Activa", "ok"], existia: ["Ya existía", "info"], lista: ["Por crear", "info"], sin_destino: ["Sin destino", "warn"], error: ["Con error", "bad"], quitada: ["Quitada", "info"], viva: ["Producto activo", "info"] };
  const RF = { creadas: "Activas", pendientes: "Pendientes", quitadas: "Quitadas" };
  const rd = { f: "creadas", on: null, busy: false, t: 0 };
  const redir = (action, extra) => call(action, extra, FN.replace(/seo$/, "redir"));
  const dec = (s) => { try { return decodeURI(s); } catch { return s; } };
  async function loadRedir() {
    const f = rd.f, qx = $("soRQ").value.trim();
    try {
      const j = await redir("status", { filtro: f, q: qx });
      if (f !== rd.f || qx !== $("soRQ").value.trim()) return;
      rd.on = j.activo;
      const b = $("soROn"); b.disabled = rd.busy; b.textContent = j.activo ? "Apagar" : "Encender"; b.classList.remove("red"); b.armed = false;
      $("soRRun").disabled = rd.busy;
      $("soRMsg").innerHTML = `<span class="pill ${j.activo ? "ok" : "warn"}">${j.activo ? "Encendido" : "Apagado"}</span> ${j.ultima ? "Última revisión: " + fdate(j.ultima) : "Todavía no ha revisado"}${j.info?.error ? ` · <span style="color:var(--red)">${esc(j.info.error)}</span>` : ""}`;
      $("soRIssues").innerHTML = Object.entries(RF).map(([k, t]) => `<button type="button" class="so-issue ${f === k ? "on" : ""}" data-k="${k}"><b>${fmt(j.n[k])}</b><span>${t}</span></button>`).join("");
      $("soRIssues").querySelectorAll("button").forEach((x) => (x.onclick = () => { rd.f = x.dataset.k; loadRedir(); }));
      $("soRList").innerHTML = j.rows.map((r) => `<details class="so-item"><summary><div class="so-main"><div class="so-name">${esc(r.path.replace("/products/", "").replace(/-/g, " "))}</div><div class="so-meta">${r.target ? "Lleva a " + esc(dec(r.target)) : esc(r.motivo)}</div></div><span class="pill ${RS[r.estado][1]}">${RS[r.estado][0]}</span></summary>
        <div class="so-note ${r.error ? "bad" : ""}" style="overflow-wrap:anywhere">${esc(r.error || r.motivo)}<br>Dirección vieja: ${esc(r.path)}<br>${fdate(r.updated_at)}</div>
        <div class="row" style="padding:0 14px 14px"><a class="btn sec2" href="https://survivorhand.com${esc(r.path)}" target="_blank" rel="noopener">Probar</a>${r.estado === "creada" ? `<button type="button" class="btn sec2" data-rm="${esc(r.path)}">Quitar</button>` : ""}</div></details>`).join("") || `<div class="so-empty">No hay redirecciones en esta lista.</div>`;
      $("soRList").querySelectorAll("[data-rm]").forEach((b) => arm(b, async () => { b.disabled = true; try { await redir("remove", { path: b.dataset.rm }); toast("Redirección quitada"); } catch (e) { toast(e.message, true); } loadRedir(); }));
    } catch (e) { $("soRList").innerHTML = `<div class="so-empty">No se pudo cargar: ${esc(e.message)}</div>`; }
  }
  $("soRQ").oninput = () => { clearTimeout(rd.t); rd.t = setTimeout(loadRedir, 350); };
  $("soROn").onclick = () => {
    const b = $("soROn");
    if (rd.on && !b.armed) { b.armed = true; b.classList.add("red"); b.textContent = "Confirmar: apagar"; setTimeout(() => { if (b.armed) { b.armed = false; b.classList.remove("red"); b.textContent = "Apagar"; } }, 5000); return; }
    b.disabled = true; redir("set", { activo: !rd.on }).then(() => toast(rd.on ? "Redirecciones automáticas apagadas" : "Redirecciones automáticas encendidas")).catch((e) => toast(e.message, true)).finally(loadRedir);
  };
  $("soRRun").onclick = async () => {
    const b = $("soRRun"); rd.busy = true; b.disabled = $("soROn").disabled = true; b.textContent = "Revisando…";
    try { const j = await redir("run"); if (j.ocupado) toast("Ya hay una revisión en curso"); else if (j.error) toast(j.error, true); else toast(j.creada ? (j.creada === 1 ? "1 redirección creada" : fmt(j.creada) + " redirecciones creadas") : "No hay productos borrados nuevos"); } catch (e) { toast(e.message, true); }
    rd.busy = false; b.textContent = "Revisar ahora"; loadRedir();
  };

  // ---------- navegación ----------
  function page(p) {
    $("soNav").querySelectorAll("button").forEach((b) => b.classList.toggle("act", b.dataset.p === p));
    ["marcas", "lotes", "productos", "auto", "redir"].forEach((x) => ($("so-" + x).style.display = x === p ? "" : "none"));
  }
  $("soNav").querySelectorAll("button").forEach((b) => (b.onclick = () => { page(b.dataset.p); if (b.dataset.p === "lotes" && !st.busy) loadBatches(); if (b.dataset.p === "marcas") loadBrands(); if (b.dataset.p === "auto") loadAuto(); if (b.dataset.p === "redir") loadRedir(); }));
  document.querySelector('#tabs button[data-v="seo"]').addEventListener("click", () => { if ($("so-marcas").style.display !== "none") loadBrands(); });
})();
