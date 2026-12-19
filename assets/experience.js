(() => {
  'use strict';
  const root = document.documentElement;
  const motion = document.querySelector('.motion-control');
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  let muted = new URL(location.href).searchParams.get('motion') === 'off';
  try { if (!new URL(location.href).searchParams.has('motion')) muted = localStorage.getItem('falcon-motion') === 'off'; } catch (_) {}
  function update() {
    root.classList.toggle('reduce-motion', muted || system.matches);
    motion.setAttribute('aria-pressed', String(muted || system.matches));
    const ru = root.lang === 'ru';
    motion.title = ru ? 'Уменьшить анимации' : 'Reduce motion';
    motion.setAttribute('aria-label', motion.title);
    const u = new URL(location.href);
    if(muted) u.searchParams.set('motion','off'); else u.searchParams.delete('motion');
    try { history.replaceState(null,'',u.href); } catch (_) {}
    document.querySelectorAll('a[href]').forEach(a => {
      const h = a.getAttribute('href');
      if (!/^[a-z0-9-]+\.html(?:[?#]|$)/i.test(h)) return;
      const dest = new URL(h,location.href);
      dest.searchParams.set('lang',ru?'ru':'en');
      if(muted) dest.searchParams.set('motion','off'); else dest.searchParams.delete('motion');
      a.href=dest.pathname.split('/').pop()+dest.search+dest.hash;
    });
  }
  motion.addEventListener('click',()=> { muted=!muted; try{localStorage.setItem('falcon-motion',muted?'off':'on');}catch(_){} update(); });
  system.addEventListener?.('change',update);
  const nav=document.querySelector('.nav nav'), menu=document.querySelector('.menu-toggle');
  function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('open')){closeMenu();menu.focus();}});
  document.addEventListener('click',e=>{if(!e.target.closest('.nav'))closeMenu();});
  const gallery = document.querySelector('.experience-gallery');
  let syncGallery=()=>{};
  if(gallery){
    const figures=[...gallery.querySelectorAll('figure')], filters=[...document.querySelectorAll('[data-filter]')], count=document.querySelector('.gallery-count'), dialog=document.querySelector('.lightbox');
    let visible=figures, current=0, opener=null, startX=0;
    const image=dialog.querySelector('img'), cap=dialog.querySelector('.lightbox-caption'), position=dialog.querySelector('.lightbox-index');
    function updateCount(){count.textContent=`${visible.length} / ${figures.length} ${root.lang==='ru'?'скриншотов':'screenshots'}`;}
    function show(i){current=(i+visible.length)%visible.length;const f=visible[current],img=f.querySelector('img');image.src=img.src;image.alt=f.querySelector('strong').textContent;cap.textContent=image.alt;position.textContent=`${String(current+1).padStart(2,'0')} / ${String(visible.length).padStart(2,'0')}`;dialog.querySelector('[data-original]').href=img.src;}
    filters.forEach(b=>b.addEventListener('click',()=>{filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));visible=figures.filter(f=>b.dataset.filter==='all'||f.dataset.category===b.dataset.filter);figures.forEach(f=>{f.hidden=!visible.includes(f); if(!f.hidden)f.classList.add('is-visible');});updateCount();}));
    figures.forEach(f=>f.querySelector('a').addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!dialog.showModal)return;e.preventDefault();opener=e.currentTarget;show(visible.indexOf(f));dialog.showModal();document.body.style.overflow='hidden';dialog.querySelector('[data-close]').focus();}));
    dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());dialog.querySelector('[data-prev]').addEventListener('click',()=>show(current-1));dialog.querySelector('[data-next]').addEventListener('click',()=>show(current+1));dialog.addEventListener('close',()=>{document.body.style.overflow='';opener?.focus();});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1));}});image.addEventListener('touchstart',e=>{startX=e.changedTouches[0].clientX;},{passive:true});image.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>50)show(current+(dx<0?1:-1));},{passive:true});syncGallery=()=>{updateCount();if(dialog.open)show(current);};
  }
  document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{update();syncGallery();}));update();syncGallery();
})();
