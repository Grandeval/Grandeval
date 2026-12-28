/* Akino Layout — penempatan ulang DOM ringan, fungsi lama tidak disentuh */
(function(){
  var page=(location.pathname.split('/').pop()||'index.html').replace('.html','').toLowerCase();
  var map={index:'index',carparkingmultiplayer:'cpm',stockunlimited:'stock',manga:'manga',browse:'browse',detail:'detail',reader:'reader',wallpaper:'wallpaper','wallpaper-detail':'wallpaper',order:'order',jastip:'jastip',katalog:'katalog',microstock:'microstock',about:'about','template-digital':'template',admin:'admin',login:'login',designedit:'layanan',sosialmedia:'layanan',toe3:'layanan',bookmarks:'manga',profile:'login',privacy:'info',terms:'info'};
  document.body.classList.add('ak-layout','ak-'+(map[page]||'umum'));
  if(page==='index'){
    var hero=document.querySelector('.hero-content'),trust=document.querySelector('.trust-strip'),promo=document.querySelector('.promo-banner');
    if(hero&&trust){
      var side=document.createElement('div');side.className='ak-hero-side';
      var main=document.createElement('div');main.className='ak-hero-main';
      while(hero.firstChild)main.appendChild(hero.firstChild);
      if(promo)side.appendChild(promo);
      side.appendChild(trust);
      hero.appendChild(main);hero.appendChild(side);
    }
    /* urutan baru: layanan dulu, baru hub pintu, lalu sisanya */
    var services=document.getElementById('services'),hub=document.getElementById('hub');
    if(services&&hub&&services.compareDocumentPosition(hub)&Node.DOCUMENT_POSITION_PRECEDING){
      hub.parentNode.insertBefore(services,hub);
    }
  }
})();
