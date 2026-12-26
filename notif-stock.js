/* Akino Store — notif update stock + manga (Web Push). Tombol: [data-notif-stock] */
(function () {
  var API = 'https://akino-notif.tsalonikabagas.workers.dev';
  var VAPID_PUBLIC = 'BPHv-2COPh38voAdYu7kCqNmU5pTK4D_HOVgs4XEzYK0S36Oh0SLnmTEy_PAY8kVn4NWqfFayCp0Pb6l_vFC4K4';
  function urlB64ToUint8(base64String) {
    var padding = '='.repeat((4 - base64String.length % 4) % 4);
    var base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    var raw = atob(base64);
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function setBtn(btn, text, disabled) {
    btn.innerHTML = '<i class="fas fa-bell"></i> ' + text;
    btn.disabled = !!disabled;
  }
  async function currentSub() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;
    var reg = await navigator.serviceWorker.ready;
    return reg.pushManager.getSubscription();
  }
  async function refresh(btn) {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      setBtn(btn, 'Notif tidak didukung', true); return;
    }
    if (Notification.permission === 'denied') { setBtn(btn, 'Notif diblokir browser', true); return; }
    var sub = await currentSub().catch(function () { return null; });
    if (sub && Notification.permission === 'granted') setBtn(btn, 'Notif Update Aktif ✓', false);
    else setBtn(btn, 'Notif Update', false);
  }
  async function toggle(btn) {
    btn.disabled = true;
    try {
      var sub = await currentSub();
      if (sub && Notification.permission === 'granted') {
        await fetch(API + '/unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(function () {});
        await sub.unsubscribe();
      } else {
        var perm = await Notification.requestPermission();
        if (perm !== 'granted') { await refresh(btn); return; }
        var reg = await navigator.serviceWorker.ready;
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToUint8(VAPID_PUBLIC) });
        var res = await fetch(API + '/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sub) });
        if (!res.ok) throw new Error('subscribe gagal');
      }
    } catch (e) {
      setBtn(btn, 'Gagal, coba lagi', false);
      setTimeout(function () { refresh(btn); }, 2500);
      return;
    }
    await refresh(btn);
  }

  // Bar notif kecil di tiap halaman publik (Bos 26 Des 2026): label pendek,
  // posisi konsisten di bawah header/nav. Halaman yang sudah punya tombol
  // (index, stockunlimited) tidak didobel.
  function injectBar() {
    if (document.querySelector('[data-notif-stock]')) return;
    var style = document.createElement('style');
    style.textContent = '.ak-notif-bar{display:flex;align-items:center;justify-content:center;gap:.55rem;flex-wrap:wrap;padding:.45rem .8rem;font-size:.72rem;color:var(--muted,#9a9ab0);text-align:center}' +
      '.ak-notif-bar button{min-height:40px;padding:.4rem .9rem;border-radius:999px;border:1px solid rgba(255,221,87,.35);background:rgba(255,221,87,.1);color:var(--accent,#ffdd57);font-weight:700;font-size:.78rem;cursor:pointer;font-family:inherit}' +
      '.ak-notif-bar button:disabled{opacity:.55;cursor:not-allowed}';
    document.head.appendChild(style);
    var bar = document.createElement('div');
    bar.className = 'ak-notif-bar';
    bar.innerHTML = '<span>Update stock &amp; manga langsung ke HP</span>' +
      '<button type="button" data-notif-stock><i class="fas fa-bell"></i> Notif Update</button>';
    var anchor = document.querySelector('.breadcrumb') || document.querySelector('nav.navbar') || document.querySelector('header') || document.querySelector('nav');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);
  }
  injectBar();
  document.querySelectorAll('[data-notif-stock]').forEach(function (btn) {
    btn.addEventListener('click', function () { toggle(btn); });
    refresh(btn);
  });
})();
