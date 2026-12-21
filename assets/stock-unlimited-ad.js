/* Iklan Stock Unlimited semua halaman publik (perintah Bos 21 Des 2026).
   Menggantikan banner jastip + promo stock mobil lama. */
(function () {
  var path = window.location.pathname;
  if (/stockunlimited\.html$|admin|login\.html$/i.test(path)) return;
  function insert() {
    if (document.querySelector('.stock-unlimited-ad')) return true;
    if (document.querySelector('.promo-banner a[href="stockunlimited.html"]')) return true;
    var anchor = document.querySelector('.page-hero, .hero, .hero-slider, .browse-header, .reader-header, .profile-header, .detail-hero, .navbar, nav, header');
    if (!anchor) return false;
    if (!document.getElementById('stock-unlimited-ad-css')) {
      var st = document.createElement('style');
      st.id = 'stock-unlimited-ad-css';
      st.textContent = '.stock-unlimited-ad{max-width:960px;margin:14px auto;padding:0 14px;box-sizing:border-box}' +
        '.stock-unlimited-ad a{display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:14px;text-decoration:none;' +
        'background:linear-gradient(145deg,rgba(251,146,60,.16),rgba(251,146,60,.05));border:1px solid rgba(251,146,60,.4);color:inherit}' +
        '.stock-unlimited-ad .sua-icon{font-size:1.35rem;color:#fb923c;flex-shrink:0}' +
        '.stock-unlimited-ad .sua-text{flex:1;font-size:.86rem;line-height:1.45;text-align:left}' +
        '.stock-unlimited-ad .sua-text strong{color:#fb923c}' +
        '.stock-unlimited-ad .sua-arrow{flex-shrink:0;color:#fb923c}' +
        '@media(max-width:560px){.stock-unlimited-ad{padding:0 10px}.stock-unlimited-ad a{padding:10px 12px}.stock-unlimited-ad .sua-text{font-size:.8rem}}';
      document.head.appendChild(st);
    }
    var ad = document.createElement('div');
    ad.className = 'stock-unlimited-ad';
    ad.innerHTML = '<a href="stockunlimited.html" aria-label="Lihat Stock Unlimited">' +
      '<i class="fas fa-infinity sua-icon"></i>' +
      '<span class="sua-text"><strong>Stock Unlimited/Tidak Terbatas!</strong> Mobil Mesin W16 + Sirine mulai <strong>Rp3.000</strong> via data akun &middot; <strong>Rp5.000</strong> via room</span>' +
      '<i class="fas fa-arrow-right sua-arrow"></i></a>';
    anchor.after(ad);
    return true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', insert);
  else insert();
})();
