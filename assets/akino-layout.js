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

/* Bottom nav mobile + paksa SW versi baru (v4.9.60) */
(function(){
  var page=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  if(['reader.html','admin.html','login.html','profile.html','manga.html','browse.html','detail.html','bookmarks.html'].indexOf(page)<0){
    var items=[['index.html','fa-house','Beranda'],['stockunlimited.html','fa-car','Stock'],['manga.html','fa-book-open','Manga'],['wallpaper.html','fa-image','Wallpaper'],['order.html','fa-cart-shopping','Order']];
    var nav=document.createElement('nav');nav.className='ak-bottomnav';nav.setAttribute('aria-label','Navigasi bawah');
    nav.innerHTML=items.map(function(it){
      var active=(page===it[0]||(it[0]==='manga.html'&&['browse.html','detail.html','bookmarks.html'].indexOf(page)>=0))?' class="ak-active"':'';
      return '<a href="'+it[0]+'"'+active+'><i class="fas '+it[1]+'"></i>'+it[2]+'</a>';
    }).join('');
    document.body.appendChild(nav);
  }
  if('serviceWorker' in navigator&&location.protocol==='https:'){
    navigator.serviceWorker.getRegistration().then(function(r){if(r)r.update();}).catch(function(){});
    var hadController=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',function(){
      if(hadController&&!sessionStorage.getItem('ak-sw-reloaded')){
        sessionStorage.setItem('ak-sw-reloaded','1');location.reload();
      }
    });
  }
})();
