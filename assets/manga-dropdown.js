/* Dropdown custom manga: select asli tetap sumber nilai/logika, tampilan diganti pill+panel gelap kompak. */
(function(){
  'use strict';
  var openWrap=null;
  function labelOf(sel){var o=sel.options[sel.selectedIndex];return o?o.textContent.trim():'';}
  function refresh(sel){
    if(!sel||!sel._akinoBtn)return;
    sel._akinoBtn.querySelector('.akino-select-label').textContent=labelOf(sel)||'Pilih';
    if(sel._akinoPanel&&!sel._akinoPanel.hidden)build(sel);
  }
  function close(wrap){
    if(!wrap)return;
    wrap.classList.remove('open');
    var btn=wrap.querySelector('.akino-select-btn'),panel=wrap.querySelector('.akino-select-panel');
    if(btn)btn.setAttribute('aria-expanded','false');
    if(panel)panel.hidden=true;
    if(openWrap===wrap)openWrap=null;
  }
  function build(sel){
    var panel=sel._akinoPanel;panel.innerHTML='';
    Array.prototype.forEach.call(sel.options,function(o,i){
      var b=document.createElement('button');
      b.type='button';b.className='akino-select-opt'+(o.value==='18+'?' is-18':'');
      b.setAttribute('role','option');b.setAttribute('aria-selected',String(i===sel.selectedIndex));
      b.dataset.index=i;
      var s=document.createElement('span');s.textContent=o.textContent.trim();
      var c=document.createElement('span');c.className='akino-select-check';c.textContent='✓';c.setAttribute('aria-hidden','true');
      b.appendChild(s);b.appendChild(c);
      b.addEventListener('click',function(){choose(sel,i);});
      panel.appendChild(b);
    });
    var cur=panel.children[sel.selectedIndex];
    if(cur)cur.scrollIntoView({block:'nearest'});
  }
  function choose(sel,i){
    var changed=sel.selectedIndex!==i;
    sel.selectedIndex=i;refresh(sel);close(sel._akinoWrap);
    sel._akinoBtn.focus();
    if(changed)sel.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function open(sel){
    if(openWrap&&openWrap!==sel._akinoWrap)close(openWrap);
    build(sel);
    sel._akinoPanel.hidden=false;
    sel._akinoWrap.classList.add('open');
    sel._akinoBtn.setAttribute('aria-expanded','true');
    openWrap=sel._akinoWrap;
    var cur=sel._akinoPanel.children[sel.selectedIndex];
    if(cur){cur.classList.add('focused');cur.focus();}
  }
  function enhance(sel){
    if(sel._akinoWrap)return;
    var wrap=document.createElement('span');wrap.className='akino-select';
    sel.parentNode.insertBefore(wrap,sel);wrap.appendChild(sel);
    var btn=document.createElement('button');
    btn.type='button';btn.className='akino-select-btn';
    btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false');
    var lab=document.createElement('span');lab.className='akino-select-label';
    var chev=document.createElement('span');chev.className='akino-select-chev';chev.textContent='▾';chev.setAttribute('aria-hidden','true');
    btn.appendChild(lab);btn.appendChild(chev);wrap.appendChild(btn);
    var panel=document.createElement('div');
    panel.className='akino-select-panel';panel.setAttribute('role','listbox');panel.hidden=true;
    wrap.appendChild(panel);
    sel._akinoWrap=wrap;sel._akinoBtn=btn;sel._akinoPanel=panel;
    sel.setAttribute('aria-hidden','true');sel.tabIndex=-1;
    btn.addEventListener('click',function(e){e.stopPropagation();panel.hidden?open(sel):close(wrap);});
    btn.addEventListener('keydown',function(e){
      if(['ArrowDown','ArrowUp','Enter',' '].indexOf(e.key)>-1){e.preventDefault();open(sel);}
    });
    panel.addEventListener('keydown',function(e){
      var opts=Array.prototype.slice.call(panel.children);
      var idx=opts.indexOf(document.activeElement);
      if(e.key==='Escape'){e.preventDefault();close(wrap);btn.focus();}
      else if(e.key==='ArrowDown'){e.preventDefault();(opts[Math.min(opts.length-1,idx+1)]||opts[0]).focus();}
      else if(e.key==='ArrowUp'){e.preventDefault();(opts[Math.max(0,idx-1)]||opts[0]).focus();}
      else if(e.key==='Home'){e.preventDefault();opts[0]&&opts[0].focus();}
      else if(e.key==='End'){e.preventDefault();opts[opts.length-1]&&opts[opts.length-1].focus();}
      else if(e.key==='Tab'){close(wrap);}
    });
    sel.addEventListener('change',function(){refresh(sel);});
    new MutationObserver(function(){refresh(sel);}).observe(sel,{childList:true,attributes:true,attributeFilter:['value']});
    refresh(sel);
  }
  document.addEventListener('click',function(e){if(openWrap&&!openWrap.contains(e.target))close(openWrap);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&openWrap)close(openWrap);});
  function init(){document.querySelectorAll('select').forEach(enhance);}
  window.akinoSelectRefresh=function(sel){if(sel){enhance(sel);refresh(sel);}};
  window.akinoSelectInit=init;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
