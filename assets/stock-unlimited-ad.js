/* Iklan Stock Unlimited semua halaman publik (perintah Bos 21 Des 2026).
   Menggantikan banner jastip + promo stock mobil lama. */
(function () {
  var path = window.location.pathname;
  if (/stockunlimited\.html$|admin|login\.html$/i.test(path)) return;
  function insert() {
    if (document.querySelector('.stock-unlimited-ad')) return true;
    if (document.querySelector('.promo-banner a[href="stockunlimited.html"]')) return true;
    /* Jangkar dipilih menurut PRIORITAS, bukan urutan dokumen: querySelector
       berkoma mengembalikan elemen pertama di dokumen, jadi .navbar (fixed)
       selalu menang atas .page-hero dan iklan nyangkut terpotong di bawah
       navbar (keluhan Bos 21 Des 2026). Iklan wajib utuh di bawah hero. */
    var anchor = null;
    var candidates = ['.page-hero', '.wallpaper-hero', '.hero', '.hero-slider',
      '.browse-header', '.reader-header', '.profile-header', '.detail-hero',
      '.catalog-intro', '.breadcrumb', 'main', 'header'];
    for (var i = 0; i < candidates.length && !anchor; i++) {
      var el = document.querySelector(candidates[i]);
      if (el && !el.classList.contains('navbar')) anchor = el;
    }
    if (!anchor) anchor = document.querySelector('.navbar, nav');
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
    /* Pengaman: bila tepi atas iklan masih di bawah navbar fixed/sticky
       (halaman tanpa hero), geser turun sampai tampil utuh. */
    var nav = document.querySelector('.navbar');
    if (nav) {
      var pos = window.getComputedStyle(nav).position;
      if (pos === 'fixed' || pos === 'sticky') {
        var navBottom = nav.getBoundingClientRect().bottom;
        var adTop = ad.getBoundingClientRect().top;
        if (adTop < navBottom + 8) {
          ad.style.marginTop = (14 + (navBottom + 8 - adTop)) + 'px';
        }
      }
    }
    return true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', insert);
  else insert();
})();
