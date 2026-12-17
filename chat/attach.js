/* Survivorhand Chat - photo and document attachments, shared by the store chat, the Messages page and the team panel.
   Photos are resized and recompressed on the device before uploading (this also removes the GPS data phones add). */
(function () {
  "use strict";
  if (window.SHAttach) return;
  var MAX_FILES = 5, MAX_SIZE = 10 * 1024 * 1024, SIDE = 2000, QUALITY = 0.85;
  var DOCS = {
    pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", csv: "text/csv", txt: "text/plain"
  };
  var DOC_ACCEPT = Object.keys(DOCS).map(function (k) { return "." + k; }).join(",");
  var svg = function (p, s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;flex-shrink:0">' + p + "</svg>"; };
  var P_CLIP = '<path d="M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/>';
  var P_CAM = '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>';
  var P_IMG = '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>';
  var P_DOC = '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>';

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function size(n) { return n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1048576).toFixed(1) + " MB"; }
  function isImg(t) { return /^image\/(jpeg|png|webp|gif)$/.test(t || ""); }

  // ---------- show attachments inside a message bubble ----------
  function html(files, hasText) {
    if (!files || !files.length) return "";
    return '<div style="display:flex;flex-direction:column;gap:6px;' + (hasText ? "margin-top:8px" : "margin:2px 0") + '">' + files.map(function (f) {
      var u = esc(f.u || "");
      if (isImg(f.t) && f.u) {
        var w = f.w || 240, h = f.h || 180, k = Math.min(240 / w, 280 / h, 1);
        return '<a href="' + u + '" target="_blank" rel="noopener" title="Open photo" style="display:block;max-width:100%"><img src="' + u + '" alt="' + esc(f.n || "Photo") + '" width="' + w + '" height="' + h + '" style="display:block;width:' + Math.max(48, Math.round(w * k)) + "px;max-width:100%;height:auto;aspect-ratio:" + w + "/" + h + ';border-radius:12px;background:rgba(127,127,127,.18)"></a>';
      }
      var href = f.t === "application/pdf" || !f.u || f.u.indexOf("blob:") === 0 ? u : u + "&amp;download=" + encodeURIComponent(f.n || "file");
      return '<a href="' + href + '" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:10px;max-width:260px;padding:9px 12px;border-radius:12px;background:rgba(127,127,127,.16);color:inherit;text-decoration:none">' + svg(P_DOC, 22) +
        '<span style="min-width:0;display:block"><b style="display:block;font-size:13.5px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(f.n || "File") + '</b><span style="display:block;font-size:12px;opacity:.75">' + size(f.s || 0) + "</span></span></a>";
    }).join("") + "</div>";
  }

  // ---------- prepare a file: photos are optimized, documents go as they are ----------
  function loadImg(url) {
    return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = url; });
  }
  function toBlob(cv, type) { return new Promise(function (res) { cv.toBlob(res, type, QUALITY); }); }
  function prep(file) {
    var name = String(file.name || "photo").slice(0, 120), ext = (name.match(/\.([a-z0-9]{2,5})$/i) || [])[1];
    ext = (ext || "").toLowerCase();
    var asImg = /^image\//.test(file.type) ? !/svg/.test(file.type) : /^(jpe?g|png|webp|gif|heic|heif)$/.test(ext);
    var tooBig = function () { throw new Error(name + " is too large. The limit is 10 MB."); };
    if (!asImg) {
      if (!DOCS[ext]) return Promise.reject(new Error("That file type isn't supported. You can send photos, PDF, Word, Excel, CSV or text files."));
      if (!file.size) return Promise.reject(new Error(name + " is empty."));
      return Promise.resolve().then(function () { if (file.size > MAX_SIZE) tooBig(); return { blob: file, t: DOCS[ext], n: name, s: file.size }; });
    }
    var src = URL.createObjectURL(file);
    return loadImg(src).then(function (im) {
      var w = im.naturalWidth, h = im.naturalHeight;
      if (!w || !h) throw 0;
      if (file.type === "image/gif") { if (file.size > MAX_SIZE) tooBig(); return { blob: file, t: "image/gif", n: name, s: file.size, w: w, h: h }; }
      var k = Math.min(1, SIDE / Math.max(w, h)), cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
      var cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
      var cx = cv.getContext("2d"); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = "high";
      cx.drawImage(im, 0, 0, cw, ch);
      return toBlob(cv, "image/webp").then(function (b) {
        if (b && b.type === "image/webp") return b;
        // Safari can't write WebP: JPEG on a white background
        cx.globalCompositeOperation = "destination-over"; cx.fillStyle = "#fff"; cx.fillRect(0, 0, cw, ch);
        return toBlob(cv, "image/jpeg");
      }).then(function (b) {
        cv.width = cv.height = 0;
        if (!b) throw 0;
        if (b.size > MAX_SIZE) tooBig();
        return { blob: b, t: b.type, n: (name.replace(/\.[a-z0-9]{2,5}$/i, "") || "photo") + (b.type === "image/webp" ? ".webp" : ".jpg"), s: b.size, w: cw, h: ch };
      });
    }).catch(function (e) {
      if (e instanceof Error) throw e;
      // iPhone HEIC photos that this browser can't open are sent as a file
      if (/hei[cf]/.test(file.type + ext) && file.size <= MAX_SIZE) return { blob: file, t: "image/heic", n: name, s: file.size };
      throw new Error("We couldn't read " + name + ". Please try a JPG or PNG photo.");
    }).then(function (r) { URL.revokeObjectURL(src); return r; }, function (e) { URL.revokeObjectURL(src); throw e; });
  }

  // ---------- picker: button + menu + thumbnails waiting to be sent ----------
  // opts: onChange(), onError(text), color (accent)
  function create(opts) {
    var items = [], tray = null, working = 0, hidden = false, menu = null, inputs = {};
    function changed() { draw(); if (opts.onChange) opts.onChange(); }
    function input(kind) {
      if (inputs[kind]) return inputs[kind];
      var i = document.createElement("input");
      i.type = "file"; i.tabIndex = -1; i.setAttribute("aria-hidden", "true"); i.setAttribute("data-sh-attach", kind);
      i.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0";
      if (kind === "camera") { i.accept = "image/*"; i.setAttribute("capture", "environment"); }
      else { i.multiple = true; i.accept = kind === "photo" ? "image/*" : kind === "doc" ? DOC_ACCEPT : "image/*," + DOC_ACCEPT; }
      i.addEventListener("change", function () { var l = [].slice.call(i.files || []); i.value = ""; add(l); });
      document.body.appendChild(i);
      return (inputs[kind] = i);
    }
    function closeMenu() { if (menu) { menu.remove(); menu = null; document.removeEventListener("click", outside, true); } }
    function outside(e) { var p = e.composedPath ? e.composedPath() : [e.target]; if (menu && p.indexOf(menu) < 0) closeMenu(); }
    function openMenu(btn) {
      if (menu) return closeMenu();
      menu = document.createElement("div");
      menu.setAttribute("role", "menu");
      menu.style.cssText = "position:absolute;left:0;bottom:calc(100% + 8px);z-index:50;min-width:200px;background:#fff;color:#1f2937;border:1px solid #e5e7eb;border-radius:14px;box-shadow:0 14px 36px rgba(0,0,0,.2);padding:6px";
      [["camera", "Take a photo", P_CAM], ["photo", "Photo library", P_IMG], ["doc", "Document", P_DOC]].forEach(function (o) {
        var b = document.createElement("button");
        b.type = "button"; b.setAttribute("role", "menuitem");
        b.style.cssText = "display:flex;align-items:center;gap:12px;width:100%;height:46px;padding:0 12px;margin:0;border:0;border-radius:10px;background:transparent;color:#1f2937;font:600 15px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;text-align:left;text-transform:none;letter-spacing:0;cursor:pointer";
        b.innerHTML = svg(o[2], 20) + "<span>" + o[1] + "</span>";
        b.addEventListener("click", function () { closeMenu(); input(o[0]).click(); });
        menu.appendChild(b);
      });
      btn.parentNode.appendChild(menu);
      setTimeout(function () { document.addEventListener("click", outside, true); }, 0);
    }
    function add(list) {
      if (hidden) return;
      var room = MAX_FILES - items.length - working;
      if (list.length > room) opts.onError && opts.onError("You can send up to " + MAX_FILES + " files at a time.");
      list.slice(0, Math.max(0, room)).forEach(function (f) {
        working++; changed();
        prep(f).then(function (it) { it.url = URL.createObjectURL(it.blob); items.push(it); }, function (e) { opts.onError && opts.onError(e.message); })
          .then(function () { working--; changed(); });
      });
    }
    function draw() {
      if (!tray) return;
      var on = !hidden && (items.length || working);
      tray.style.cssText = on ? "display:flex;gap:10px;flex-wrap:wrap;padding:10px 2px 8px" : "display:none";
      tray.innerHTML = !on ? "" : items.map(function (it, i) {
        var x = '<button type="button" data-rm="' + i + '" aria-label="Remove ' + esc(it.n) + '" style="position:absolute;top:-8px;right:-8px;width:24px;height:24px;min-width:0;padding:0;margin:0;border:2px solid #fff;border-radius:50%;background:#374151;color:#fff;font:700 14px/18px Arial,sans-serif;cursor:pointer;display:block">&times;</button>';
        return isImg(it.t)
          ? '<div style="position:relative;width:64px;height:64px"><img src="' + it.url + '" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:12px;display:block;border:1px solid #e5e7eb">' + x + "</div>"
          : '<div style="position:relative;display:flex;align-items:center;gap:8px;height:64px;max-width:190px;padding:0 12px;border-radius:12px;border:1px solid #e5e7eb;background:#f9fafb;color:#1f2937">' + svg(P_DOC, 20) + '<span style="font-size:12.5px;line-height:1.3;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(it.n) + "</span>" + x + "</div>";
      }).join("") + (working ? '<div role="status" style="display:flex;align-items:center;height:64px;padding:0 6px;font-size:12.5px;color:#6b7280">Optimizing\u2026</div>' : "");
      [].forEach.call(tray.querySelectorAll("[data-rm]"), function (b) {
        b.addEventListener("click", function () { var it = items.splice(+b.getAttribute("data-rm"), 1)[0]; if (it) URL.revokeObjectURL(it.url); changed(); });
      });
    }
    return {
      // btn's parent must be position:relative (the phone menu opens above it)
      mount: function (trayEl, btn, pasteEl) {
        closeMenu(); tray = trayEl; draw();
        btn.innerHTML = svg(P_CLIP, 21);
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          if (window.matchMedia && matchMedia("(pointer:coarse)").matches) openMenu(btn); else input("any").click();
        });
        if (pasteEl) pasteEl.addEventListener("paste", function (e) {
          var fs = [].slice.call((e.clipboardData && e.clipboardData.files) || []);
          if (fs.length) { e.preventDefault(); add(fs); }
        });
      },
      add: function (l) { add([].slice.call(l)); },
      count: function () { return items.length; },
      working: function () { return working > 0; },
      local: function () { return items.map(function (it) { return { n: it.n, t: it.t, s: it.s, w: it.w, h: it.h, u: it.url }; }); },
      // getSlots(meta) asks the server where to upload; resolves with what goes in the message
      send: function (getSlots) {
        hidden = true; draw();
        var batch = items.slice();
        return getSlots(batch.map(function (it) { return { t: it.t, s: it.s, n: it.n }; })).then(function (r) {
          return Promise.all(batch.map(function (it, i) {
            return fetch(r.slots[i].url, { method: "PUT", headers: { "Content-Type": it.t, "Cache-Control": "max-age=604800", "x-upsert": "false" }, body: it.blob })
              .then(function (x) { if (!x.ok) throw new Error("Your file couldn't be uploaded. Please try again."); return { p: r.slots[i].p, n: it.n, w: it.w, h: it.h }; },
                function () { throw new Error("Your file couldn't be uploaded. Check your connection and try again."); });
          }));
        });
      },
      // ok: sent, start empty. Not ok: the files come back so the person can retry
      done: function (ok) {
        hidden = false;
        if (ok) { var old = items; items = []; setTimeout(function () { old.forEach(function (it) { URL.revokeObjectURL(it.url); }); }, 60000); }
        changed();
      },
      clear: function () { items.forEach(function (it) { URL.revokeObjectURL(it.url); }); items = []; changed(); }
    };
  }

  window.SHAttach = { create: create, html: html, prep: prep };
})();
