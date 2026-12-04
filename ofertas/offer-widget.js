/* Survivorhand Ofertas \u2014 bot\u00f3n "Make an Offer" (Best Offer estilo eBay) para la tienda Shopify.
   Se carga en la tienda con un ScriptTag que instala la app Survivorhand Ofertas. */
(function () {
  "use strict";
  if (window.__shOfferLoaded) return;
  window.__shOfferLoaded = true;

  var FN = "https://rydozqmsujpkfvrgovok.supabase.co/functions/v1/offers";
  var m = location.pathname.match(/\/products\/([^\/?#]+)/);
  if (!m) return;
  var handle = decodeURIComponent(m[1]);
  var root = (window.Shopify && Shopify.routes && Shopify.routes.root) || "/";

  function money(n) { return "$" + Number(n).toFixed(2); }
  function post(body) {
    return fetch(FN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.error) throw new Error(j.error || "Something went wrong. Please try again."); return j; }); });
  }
  // cliente logueado: lo dice el app proxy de Shopify (/apps/ofertas), que firma la peticion con el cliente de la sesion
  var who = null;
  function whoami() {
    if (who) return who;
    who = fetch(root + "apps/ofertas/whoami", { credentials: "same-origin", headers: { Accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (j) { return { proxy: typeof j.logged_in === "boolean", logged_in: !!j.logged_in }; })
      .catch(function () { return { proxy: false, logged_in: false }; });
    return who;
  }
  function postProxy(body) {
    return fetch(root + "apps/ofertas/submit", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.error) throw new Error(j.error || "Something went wrong. Please try again."); return j; }); });
  }
  // no se guarda ni se rellena ningun email: el cliente siempre escribe el suyo (y se borra lo que haya quedado de versiones anteriores)
  try { localStorage.removeItem("shOfferEmail"); } catch (e) {}

  var cfg = null, product = null, host = null, sr = null, lastVariant = null;

  function getConfig() {
    try {
      var c = JSON.parse(sessionStorage.getItem("shOfferCfg") || "null");
      if (c && Date.now() - c.t < 5 * 60000) return Promise.resolve(c.d);
    } catch (e) {}
    return post({ action: "public_config" }).then(function (d) {
      try { sessionStorage.setItem("shOfferCfg", JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
      return d;
    });
  }

  var SKIP = ".product-item, .product-card, .card-wrapper, .grid-product, .quick-add, .quick-view, quick-view, .product-recommendations, product-recommendations, .recently-viewed, .cart-drawer, cart-drawer, #CartDrawer, header, footer";
  function findForm() {
    // el formulario principal: su [name=id] es una variante de ESTE producto y no esta en una tarjeta de otros productos
    var ids = {};
    product.variants.forEach(function (v) { ids[String(v.id)] = 1; });
    var forms = Array.prototype.slice.call(document.querySelectorAll('form[action*="/cart/add"]')).filter(function (f) {
      var inp = f.querySelector('[name="id"]');
      return inp && ids[String(inp.value)] && !f.closest(SKIP);
    });
    var vis = forms.filter(function (f) { return f.offsetParent !== null; });
    return vis[0] || forms[0] || null;
  }
  function currentVariant(form) {
    var id = null;
    if (form) {
      var inp = form.querySelector('[name="id"]');
      if (inp) id = inp.value;
    }
    if (!id) { var q = new URLSearchParams(location.search).get("variant"); if (q) id = q; }
    var v = null;
    product.variants.forEach(function (x) { if (String(x.id) === String(id)) v = x; });
    if (!v) v = product.variants.filter(function (x) { return x.available; })[0] || product.variants[0];
    return v;
  }
  function eligible(v) {
    if (!cfg || !cfg.enabled || !v || !v.available) return false;
    var sku = String(v.sku || "").toUpperCase();
    if (v.price / 100 < Number(cfg.min_price || 0)) return false;
    if ((cfg.exclude || []).some(function (x) { return x && sku.indexOf(String(x).toUpperCase()) >= 0; })) return false;
    if ((cfg.disabled || []).some(function (x) { return String(x).toUpperCase() === sku; })) return false;
    return true;
  }

  var CSS = [
    ":host{all:initial;display:block;font-family:inherit;color:inherit}",
    "*{box-sizing:border-box;font-family:inherit}",
    ".ob{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;margin:10px 0 4px;padding:10px 16px;background:transparent;color:#121212;border:1.5px solid #121212;border-radius:4px;font-size:15px;font-weight:600;letter-spacing:.3px;cursor:pointer;transition:background .15s,color .15s}",
    ".ob:hover{background:var(--c,#121212)!important;color:#fff!important}",
    ".ob svg{width:18px;height:18px;flex:none}",
    ".hint{font-size:12.5px;color:#6b6b6b;text-align:center;margin:2px 0 6px}",
    ".bg{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;animation:f .15s}",
    "@keyframes f{from{opacity:0}to{opacity:1}}",
    ".md{background:#fff;color:#1a1a1a;width:100%;max-width:440px;max-height:calc(100vh - 32px);overflow:auto;border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.3);font-size:14px;line-height:1.45;-webkit-overflow-scrolling:touch}",
    ".hd{display:flex;align-items:center;justify-content:space-between;padding:16px 18px;border-bottom:1px solid #eee;position:sticky;top:0;background:#fff;z-index:1}",
    ".hd b{font-size:17px}",
    ".x{width:34px;height:34px;border:0;background:#f2f2f2;border-radius:50%;font-size:20px;line-height:1;cursor:pointer;color:#333;flex:none}",
    ".bd{padding:16px 18px 18px}",
    ".pr{display:flex;gap:12px;align-items:center;margin-bottom:14px}",
    ".pr img{width:64px;height:64px;object-fit:contain;border-radius:8px;border:1px solid #eee;background:#fafafa;flex:none}",
    ".pr .t{font-weight:600;font-size:14px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
    ".pr .p{color:#555;font-size:13px;margin-top:2px}",
    "label{display:block;font-size:13px;font-weight:600;margin:12px 0 5px}",
    "label span{font-weight:400;color:#777}",
    "input,textarea,select{width:100%;height:44px;border:1px solid #c9c9c9;border-radius:8px;padding:0 12px;font-size:16px;background:#fff;color:#1a1a1a;outline:none}",
    "textarea{height:70px;padding:10px 12px;resize:vertical}",
    "input:focus,textarea:focus,select:focus{border-color:#121212;box-shadow:0 0 0 1px #121212}",
    ".money{position:relative}.money i{position:absolute;left:12px;top:50%;transform:translateY(-50%);font-style:normal;color:#555;font-size:16px}.money input{padding-left:26px;font-size:18px;font-weight:600}",
    ".row{display:grid;grid-template-columns:1fr 110px;gap:10px}",
    ".go{width:100%;height:48px;margin-top:16px;border:0;border-radius:8px;background:#121212;color:#fff;font-size:16px;font-weight:600;cursor:pointer}",
    ".go:disabled{opacity:.55;cursor:default}",
    ".go.alt{background:#fff;color:#121212;border:1.5px solid #121212;margin-top:10px}",
    ".sm{font-size:12px;color:#6b6b6b;margin-top:10px;text-align:center}",
    ".acct{background:#f4f6f8;border-radius:8px;padding:10px 12px;margin-top:12px;font-size:13px;color:#333}",
    ".err{background:#fdecec;color:#a51b1b;border-radius:8px;padding:9px 12px;margin-top:12px;font-size:13px}",
    ".hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}",
    ".res{text-align:center;padding:8px 0 4px}",
    ".ic{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;margin:4px auto 12px;font-size:28px;font-weight:700}",
    ".ok .ic{background:#e3f6ea;color:#137333}.no .ic{background:#fdecec;color:#b3261e}.wait .ic{background:#fff4d6;color:#8a6100}",
    ".res h3{margin:0 0 6px;font-size:19px}.res p{margin:0 0 4px;color:#444}",
    ".big{font-size:22px;font-weight:700;margin:8px 0 2px;color:#1a1a1a}",
    "a.go{display:flex;align-items:center;justify-content:center;text-decoration:none}",
    "@media (max-width:520px){.bg{align-items:flex-end;padding:0}.md{max-width:none;border-radius:16px 16px 0 0;max-height:92vh}.row{grid-template-columns:1fr 92px}}"
  ].join("\n");

  var TAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/></svg>';

  function mount(form) {
    host = document.createElement("div");
    host.id = "sh-offer";
    host.style.cssText = "display:block;width:100%;max-width:100%;";
    sr = host.attachShadow({ mode: "open" });
    sr.innerHTML = "<style>" + CSS + "</style><button type=\"button\" class=\"ob\">" + TAG + "<span></span></button><div class=\"hint\">Name your price \u2014 get an instant answer</div>";
    sr.querySelector(".ob span").textContent = cfg.button_text || "Make an Offer";
    try {
      var add = form.querySelector('[name="add"], button[type="submit"]');
      if (add) {
        var cs = getComputedStyle(add), ob = sr.querySelector(".ob");
        var col = cs.color && cs.color !== "rgb(255, 255, 255)" ? cs.color : cs.backgroundColor;
        ob.style.borderRadius = cs.borderRadius; ob.style.minHeight = Math.max(44, parseInt(cs.height, 10) || 46) + "px";
        ob.style.fontFamily = cs.fontFamily; ob.style.fontSize = cs.fontSize; ob.style.textTransform = cs.textTransform; ob.style.letterSpacing = cs.letterSpacing;
        ob.style.setProperty("--c", col); ob.style.color = col; ob.style.borderColor = col;
      }
    } catch (e) {}
    sr.querySelector(".ob").addEventListener("click", function (e) { e.preventDefault(); openModal(); });
    // despu\u00e9s de los botones de compra (antes de "Buy it now" si no hay contenedor)
    var anchor = form.querySelector(".product-form__buttons, .product-form__submit-wrap, .product-form__controls-group--submit, .product__submit, .shopify-payment-button") ||
      form.querySelector('[name="add"], button[type="submit"]');
    if (anchor && anchor.classList && anchor.classList.contains("shopify-payment-button")) anchor.parentNode.insertBefore(host, anchor.nextSibling);
    else if (anchor && anchor.matches && anchor.matches('[name="add"], button[type="submit"]')) {
      var wrap = anchor.parentNode;
      var pay = wrap.querySelector(".shopify-payment-button");
      wrap.insertBefore(host, pay ? pay.nextSibling : anchor.nextSibling);
    } else if (anchor) anchor.parentNode.insertBefore(host, anchor.nextSibling);
    else form.appendChild(host);
    // si los botones del tema van en fila (Add to cart + Buy it now lado a lado), el de ofertas va en su propia fila debajo
    try {
      var par = host.parentNode, pcs = getComputedStyle(par);
      if (par !== form && ((pcs.display.indexOf("flex") >= 0 && pcs.flexDirection.indexOf("row") === 0) || (pcs.display.indexOf("grid") >= 0 && pcs.gridTemplateColumns.split(" ").length > 1))) {
        par.parentNode.insertBefore(host, par.nextSibling);
      }
    } catch (e) {}
  }

  var elig = {};
  function checkVariant(v, cb) {
    if (!v) return cb(false);
    if (elig[v.id] !== undefined) return cb(elig[v.id]);
    try {
      var c = JSON.parse(sessionStorage.getItem("shOfferEl" + v.id) || "null");
      if (c && Date.now() - c.t < 5 * 60000) { elig[v.id] = c.ok; return cb(c.ok); }
    } catch (e) {}
    elig[v.id] = false;
    post({ action: "check", variant_id: v.id }).then(function (r) {
      elig[v.id] = !!r.eligible;
      try { sessionStorage.setItem("shOfferEl" + v.id, JSON.stringify({ t: Date.now(), ok: elig[v.id] })); } catch (e) {}
      cb(elig[v.id]);
    }).catch(function () { cb(false); });
  }
  function refresh() {
    var form = findForm();
    if (!form) return;
    if (!host || !document.documentElement.contains(host)) { host = null; mount(form); }
    var v = currentVariant(form);
    lastVariant = v;
    host.style.display = "none";
    if (!eligible(v)) return;
    checkVariant(v, function (ok) { if (lastVariant && lastVariant.id === v.id) host.style.display = ok ? "block" : "none"; });
  }

  // ---------------- modal ----------------
  var bg = null, mroot = null;
  function modalRoot() {
    // el modal va en <body> (fuera del formulario) para que ning\u00fan estilo del tema lo afecte
    if (mroot && document.body.contains(mroot.host)) return mroot;
    var h = document.createElement("div");
    h.id = "sh-offer-modal";
    document.body.appendChild(h);
    mroot = h.attachShadow({ mode: "open" });
    mroot.innerHTML = "<style>" + CSS + "</style>";
    return mroot;
  }
  function close() { if (bg) { bg.remove(); bg = null; document.documentElement.style.overflow = ""; } }
  function el(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstChild; }
  function openModal() {
    var v = currentVariant(findForm());
    if (!eligible(v) || !elig[v.id]) return;
    close();
    var price = v.price / 100;
    var img = (v.featured_image && v.featured_image.src) || product.featured_image || "";
    if (img && img.indexOf("//") === 0) img = "https:" + img;
    var maxQ = v.inventory_quantity > 0 && v.inventory_management ? Math.min(10, v.inventory_quantity) : 10;
    var qOpts = "";
    for (var i = 1; i <= maxQ; i++) qOpts += "<option>" + i + "</option>";
    bg = el('<div class="bg" role="dialog" aria-modal="true" aria-label="Make an offer"><div class="md">' +
      '<div class="hd"><b>Make an Offer</b><button class="x" type="button" aria-label="Close">&times;</button></div>' +
      '<div class="bd"><div class="pr"><img alt=""><div><div class="t"></div><div class="p"></div></div></div>' +
      '<form novalidate><div class="row"><div><label>Your offer <span>(per item)</span></label><div class="money"><i>$</i><input name="offer" inputmode="decimal" autocomplete="off" placeholder="0.00" required></div></div>' +
      '<div><label>Quantity</label><select name="qty">' + qOpts + "</select></div></div>" +
      '<div class="who"><label>Email</label><input name="email" type="email" autocomplete="email" placeholder="you@example.com" required>' +
      '<label>Name <span>(optional)</span></label><input name="name" autocomplete="name"></div>' +
      '<div class="acct" style="display:none">Signed in \u2014 we\'ll use the email on your account.</div>' +
      '<label>Message <span>(optional)</span></label><textarea name="note" maxlength="500"></textarea>' +
      '<input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div class="err" style="display:none"></div>' +
      '<button class="go" type="submit">Send Offer</button>' +
      '<div class="sm">If your offer is accepted you\'ll get a secure checkout link right away. Shipping and taxes are calculated at checkout.</div>' +
      "</form></div></div></div>");
    modalRoot().appendChild(bg);
    document.documentElement.style.overflow = "hidden";
    var q = function (s) { return bg.querySelector(s); };
    if (img) q(".pr img").src = img; else q(".pr img").style.display = "none";
    q(".pr .t").textContent = product.title + (v.title && v.title !== "Default Title" ? " \u2014 " + v.title : "");
    q(".pr .p").textContent = "Listed at " + money(price);
    if (maxQ <= 1) { q("select").parentNode.style.display = "none"; q(".row").style.gridTemplateColumns = "1fr"; }
    q(".x").onclick = close;
    var onKey = function (e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", onKey); } };
    document.addEventListener("keydown", onKey);
    bg.addEventListener("click", function (e) { if (e.target === bg) close(); });
    var f = q("form");
    var logged = false;
    whoami().then(function (w) { if (w.logged_in && bg && bg.contains(f)) { logged = true; q(".who").style.display = "none"; q(".acct").style.display = "block"; } });
    setTimeout(function () { try { q('[name="offer"]').focus(); } catch (e) {} }, 60);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var err = q(".err"); err.style.display = "none";
      var offer = parseFloat(String(f.offer.value).replace(/[^0-9.]/g, ""));
      var email = f.email.value.trim();
      var show = function (t) { err.textContent = t; err.style.display = "block"; };
      if (!(offer > 0)) return show("Please enter your offer amount.");
      if (offer >= price) return show("Your offer is at or above the listed price \u2014 just add it to your cart!");
      if (!logged && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return show("Please enter a valid email.");
      var b = q(".go"); b.disabled = true; b.textContent = "Sending\u2026";
      var data = { action: "submit", variant_id: v.id, offer: offer, qty: Number(f.qty.value || 1), email: logged ? "" : email, name: logged ? "" : f.name.value, note: f.note.value, hp: f.hp.value };
      (logged ? postProxy(data) : post(data))
        .then(function (r) { result(r, offer); })
        .catch(function (x) { show(x.message); b.disabled = false; b.textContent = "Send Offer"; });
    });
  }
  function result(r, offer) {
    var bd = bg.querySelector(".bd");
    var h = "";
    if (r.result === "accepted") {
      h = '<div class="res ok"><div class="ic">\u2713</div><h3>Your offer was accepted!</h3>' +
        '<div class="big">' + money(r.price) + (r.qty > 1 ? " \u00d7 " + r.qty : "") + "</div>" +
        "<p>Complete your purchase now to lock in this price.</p>" +
        '<a class="go" href="' + String(r.checkout_url).replace(/"/g, "&quot;") + '">Complete Purchase</a>' +
        '<div class="sm">We also emailed you this checkout link. Your price is held for ' + (r.hours || 48) + " hours.</div></div>";
    } else if (r.result === "declined") {
      h = '<div class="res no"><div class="ic">\u2715</div><h3>Offer not accepted</h3>' +
        "<p>Your offer of " + money(offer) + " is too low for this item.</p>" +
        (r.left > 0 ? "<p>Try a higher offer \u2014 you have " + r.left + " offer" + (r.left === 1 ? "" : "s") + " left.</p><button class=\"go\" type=\"button\" data-again>Make Another Offer</button>" : "<p>You've used all your offers for this item.</p>") +
        '<button class="go alt" type="button" data-close>Close</button></div>';
    } else {
      h = '<div class="res wait"><div class="ic">\u23f3</div><h3>Offer sent!</h3>' +
        "<p>The seller is reviewing your offer of " + money(offer) + ".</p>" +
        "<p>If it's accepted, you'll get an email with a checkout link within " + (r.hours || 48) + " hours.</p>" +
        '<button class="go alt" type="button" data-close>Close</button></div>';
    }
    bd.innerHTML = h;
    var c = bd.querySelector("[data-close]"); if (c) c.onclick = close;
    var a = bd.querySelector("[data-again]"); if (a) a.onclick = openModal;
  }

  // ---------------- inicio ----------------
  function start() {
    Promise.all([
      getConfig(),
      fetch(root + "products/" + encodeURIComponent(handle) + ".js", { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }),
    ]).then(function (res) {
      cfg = res[0]; product = res[1];
      if (!cfg.enabled) return;
      refresh();
      document.addEventListener("change", function () { setTimeout(refresh, 60); }, true);
      setInterval(function () {
        var form = findForm();
        var v = form && currentVariant(form);
        if (!host || !document.documentElement.contains(host) || (v && lastVariant && v.id !== lastVariant.id)) refresh();
      }, 700);
    }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
