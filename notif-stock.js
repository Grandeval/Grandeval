/* Akino Store — notif update stock + manga (Web Push). Tombol: [data-notif-stock]
   Pilihan user (Bos 29 Des 2026): Manga saja / Stock Unlimited saja / Dua-duanya.
   Pilihan disimpan per subscriber di Worker/KV; broadcast menghormatinya. */
(function () {
  var API = 'https://akino-notif.tsalonikabagas.workers.dev';
  var VAPID_PUBLIC = 'BPHv-2COPh38voAdYu7kCqNmU5pTK4D_HOVgs4XEzYK0S36Oh0SLnmTEy_PAY8kVn4NWqfFayCp0Pb6l_vFC4K4';
  var LS_KEY = 'akino-notif-topics';
  function urlB64ToUint8(base64String) {
    var padding = '='.repeat((4 - base64String.length % 4) % 4);
    var base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    var raw = atob(base64);
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function topicsLabel(topics) {
    if (!topics) return 'Notif Update';
    var manga = topics.indexOf('manga') >= 0, stock = topics.indexOf('stock') >= 0;
    if (manga && stock) return 'Notif Manga+Stock Aktif ✓';
    if (manga) return 'Notif Manga Aktif ✓';
    if (stock) return 'Notif Stock Aktif ✓';
    return 'Notif Update';
  }
  function cachedTopics() {
    try { var t = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); return Array.isArray(t) ? t : null; }
    catch (e) { return null; }
  }
  function saveTopics(topics) {
    try { if (topics) localStorage.setItem(LS_KEY, JSON.stringify(topics)); else localStorage.removeItem(LS_KEY); } catch (e) {}
  }
  function setAll(text, disabled) {
    document.querySelectorAll('[data-notif-stock]').forEach(function (btn) {
      btn.innerHTML = '<i class="fas fa-bell"></i> ' + text;
      btn.disabled = !!disabled;
    });
  }
  async function currentSub() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;
    // serviceWorker.ready bisa menggantung bila SW belum terdaftar; jangan
    // sampai panel pilihan tidak pernah terbuka.
    var reg = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise(function (resolve) { setTimeout(function () { resolve(null); }, 1500); })
    ]);
    if (!reg) return null;
    return reg.pushManager.getSubscription();
  }
  async function refresh() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      setAll('Notif tidak didukung', true); return null;
    }
    if (Notification.permission === 'denied') { setAll('Notif diblokir browser', true); return null; }
    var sub = await currentSub().catch(function () { return null; });
    if (sub && Notification.permission === 'granted') {
      setAll(topicsLabel(cachedTopics() || ['manga', 'stock']), false);
      // Samakan label dengan pilihan tersimpan di Worker (sumber kebenaran).
      fetch(API + '/preference', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) })
        .then(function (r) { return r.json(); })
        .then(function (d) { if (d && d.topics) { saveTopics(d.topics); setAll(topicsLabel(d.topics), false); } })
        .catch(function () {});
      return sub;
    }
    setAll('Notif Update', false);
    return null;
  }

  // Panel pilihan kecil: Manga saja / Stock saja / Dua-duanya.
  var panel = null;
  function closePanel() { if (panel) { panel.remove(); panel = null; } }
  function openPanel(activeSub) {
    closePanel();
    var current = cachedTopics() || ['manga', 'stock'];
    var value = current.length === 2 ? 'both' : current[0];
    panel = document.createElement('div');
    panel.className = 'ak-notif-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Pilih notifikasi');
    panel.innerHTML =
      '<strong>Notif update apa?</strong>' +
      '<label><input type="radio" name="ak-notif-topic" value="manga"> 📚 Manga / Manhwa / Manhua saja</label>' +
      '<label><input type="radio" name="ak-notif-topic" value="stock"> 🚗 Stock Unlimited saja</label>' +
      '<label><input type="radio" name="ak-notif-topic" value="both"> 🔔 Dua-duanya</label>' +
      '<div class="ak-notif-actions">' +
      (activeSub ? '<button type="button" class="ak-notif-off">Matikan</button>' : '') +
      '<button type="button" class="ak-notif-cancel">Batal</button>' +
      '<button type="button" class="ak-notif-save">' + (activeSub ? 'Simpan' : 'Aktifkan') + '</button>' +
      '</div>';
    document.body.appendChild(panel);
    panel.querySelectorAll('input[name="ak-notif-topic"]').forEach(function (r) { r.checked = r.value === value; });
    panel.querySelector('.ak-notif-cancel').addEventListener('click', closePanel);
    var off = panel.querySelector('.ak-notif-off');
    if (off) off.addEventListener('click', function () { disableNotif(); });
    panel.querySelector('.ak-notif-save').addEventListener('click', function () {
      var picked = panel.querySelector('input[name="ak-notif-topic"]:checked');
      var topics = !picked || picked.value === 'both' ? ['manga', 'stock'] : [picked.value];
      saveChoice(topics, activeSub);
    });
  }
  async function saveChoice(topics, activeSub) {
    setAll('Menyimpan…', true);
    try {
      var sub = activeSub || await currentSub();
      if (!sub || Notification.permission !== 'granted') {
        var perm = await Notification.requestPermission();
        if (perm !== 'granted') { closePanel(); await refresh(); return; }
        var reg = await navigator.serviceWorker.ready;
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToUint8(VAPID_PUBLIC) });
        var res = await fetch(API + '/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subscription: sub, topics: topics }) });
        if (!res.ok) throw new Error('subscribe gagal');
      } else {
        var res2 = await fetch(API + '/topics', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint, topics: topics }) });
        if (res2.status === 404) {
          var res3 = await fetch(API + '/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subscription: sub, topics: topics }) });
          if (!res3.ok) throw new Error('subscribe gagal');
        } else if (!res2.ok) throw new Error('simpan pilihan gagal');
      }
      saveTopics(topics);
      closePanel();
    } catch (e) {
      setAll('Gagal, coba lagi', false);
      setTimeout(refresh, 2500);
      return;
    }
    await refresh();
  }
  async function disableNotif() {
    closePanel();
    setAll('Mematikan…', true);
    try {
      var sub = await currentSub();
      if (sub) {
        await fetch(API + '/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(function () {});
        await sub.unsubscribe();
      }
      saveTopics(null);
    } catch (e) {}
    await refresh();
  }

  // Bar notif kecil di tiap halaman publik (Bos 26 Des 2026): label pendek,
  // posisi konsisten di bawah header/nav. Halaman yang sudah punya tombol
  // (index, stockunlimited) tidak didobel.
  function injectStyles() {
    if (document.getElementById('ak-notif-style')) return;
    var style = document.createElement('style');
    style.id = 'ak-notif-style';
    style.textContent =
      '.ak-notif-bar{display:flex;align-items:center;justify-content:center;gap:.55rem;flex-wrap:wrap;padding:.45rem .8rem;font-size:.72rem;color:var(--muted,#9a9ab0);text-align:center}' +
      '.ak-notif-bar button{min-height:40px;padding:.4rem .9rem;border-radius:999px;border:1px solid rgba(255,221,87,.35);background:rgba(255,221,87,.1);color:var(--accent,#ffdd57);font-weight:700;font-size:.78rem;cursor:pointer;font-family:inherit}' +
      '.ak-notif-bar button:disabled{opacity:.55;cursor:not-allowed}' +
      '.ak-notif-panel{position:fixed;left:50%;bottom:1rem;transform:translateX(-50%);z-index:9999;width:min(92vw,340px);box-sizing:border-box;background:var(--bg-card,#17171f);color:var(--fg,#f2f2f5);border:1px solid rgba(255,221,87,.35);border-radius:16px;padding:1rem;box-shadow:0 12px 40px rgba(0,0,0,.5);font-family:inherit;font-size:.9rem}' +
      '.ak-notif-panel strong{display:block;margin-bottom:.6rem}' +
      '.ak-notif-panel label{display:flex;align-items:center;gap:.55rem;min-height:44px;cursor:pointer}' +
      '.ak-notif-panel input{width:20px;height:20px;accent-color:var(--accent,#ffdd57)}' +
      '.ak-notif-actions{display:flex;gap:.5rem;justify-content:flex-end;margin-top:.7rem;flex-wrap:wrap}' +
      '.ak-notif-actions button{min-height:44px;padding:.45rem 1rem;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:transparent;color:inherit;font-weight:700;cursor:pointer;font-family:inherit}' +
      '.ak-notif-actions .ak-notif-save{background:var(--accent,#ffdd57);color:#17171f;border-color:transparent}' +
      '@media (prefers-reduced-motion: reduce){.ak-notif-panel{transition:none}}';
    document.head.appendChild(style);
  }
  function injectBar() {
    if (document.querySelector('[data-notif-stock]')) return;
    var bar = document.createElement('div');
    bar.className = 'ak-notif-bar';
    bar.innerHTML = '<span>Update stock &amp; manga langsung ke HP</span>' +
      '<button type="button" data-notif-stock><i class="fas fa-bell"></i> Notif Update</button>';
    var anchor = document.querySelector('.breadcrumb') || document.querySelector('nav.navbar') || document.querySelector('header') || document.querySelector('nav');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);
  }
  injectStyles();
  injectBar();
  document.querySelectorAll('[data-notif-stock]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      if (btn.disabled) return;
      var sub = await currentSub().catch(function () { return null; });
      openPanel(sub && Notification.permission === 'granted' ? sub : null);
    });
  });
  refresh();
})();
