// Corre dentro del panel de Survivorhand Chat (dentro del admin):
// 1) le pasa a la extensión la sesión del panel, para poder revisar los mensajes en las otras páginas del admin
// 2) si se pulsó "Open chat" en un aviso, abre esa conversación
(function () {
  try {
    chrome.runtime.sendMessage({ t: "takeOpen" }, (id) => {
      if (id && /^[0-9a-f-]{36}$/.test(id)) { try { history.replaceState(null, "", location.pathname + location.search + "#c=" + id); } catch (e) {} }
    });
  } catch (e) {}
  // lo que se cerró en los avisos del admin tampoco avisa dentro del panel
  function pushAck() {
    try { chrome.runtime.sendMessage({ t: "getAck" }, (ack) => { if (ack && typeof ack === "object") window.postMessage({ t: "shchat-ack", ack }, location.origin); }); } catch (e) {}
  }
  try { chrome.storage.onChanged.addListener((c) => { if (c.ack) pushAck(); }); } catch (e) {}
  document.addEventListener("DOMContentLoaded", pushAck);
  setTimeout(pushAck, 3000);
  let last = null, lastAck = null, n = 0;
  function share() {
    let t = null;
    try { t = localStorage.getItem("shChatToken"); } catch (e) {}
    if (t && t !== last && /^[a-f0-9]{64}$/.test(t)) {
      last = t;
      try { chrome.runtime.sendMessage({ t: "token", token: t }); } catch (e) {}
    }
    // lo que ya se vio en el panel tampoco avisa en las otras páginas del admin
    let a = null;
    try { a = localStorage.getItem("shChatAck"); } catch (e) {}
    if (a && a !== lastAck) {
      lastAck = a;
      try { const o = JSON.parse(a); chrome.runtime.sendMessage({ t: "ack", items: Object.keys(o).map((id) => ({ id, at: o[id] })) }); } catch (e) {}
    }
    n++;
    setTimeout(share, n < 30 ? 2000 : 5000);
  }
  share();
})();
