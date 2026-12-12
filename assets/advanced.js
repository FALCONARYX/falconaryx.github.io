(() => {
  'use strict';
  const root=document.documentElement, header=document.querySelector('.header'), hero=document.querySelector('.hero');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(pointer: fine) and (hover: hover)');
  const muted=()=>reduce.matches||root.classList.contains('reduce-motion');
  function scrollHeader(){header?.classList.toggle('is-scrolled',scrollY>12)}
  addEventListener('scroll',scrollHeader,{passive:true});scrollHeader();
  if(hero){
    const reset=()=>{hero.style.setProperty('--pointer-x','0px');hero.style.setProperty('--pointer-y','0px')};
    hero.addEventListener('pointermove',e=>{if(muted()||!fine.matches||e.pointerType!=='mouse'){reset();return}const r=hero.getBoundingClientRect();hero.style.setProperty('--pointer-x',`${((e.clientX-r.left)/r.width-.5)*12}px`);hero.style.setProperty('--pointer-y',`${((e.clientY-r.top)/r.height-.5)*8}px`)});
    hero.addEventListener('pointerleave',reset);reduce.addEventListener?.('change',reset);document.querySelector('.motion-control')?.addEventListener('click',reset);
  }
  if(document.body.dataset.page==='index'&&!muted()){
    let show=true;try{show=!sessionStorage.getItem('falcon-intro-v07');sessionStorage.setItem('falcon-intro-v07','1')}catch(_){show=performance.getEntriesByType('navigation')[0]?.type==='navigate'&&!document.referrer}
    if(show){const intro=document.createElement('div');intro.className='brand-intro';intro.setAttribute('aria-hidden','true');intro.innerHTML='<div class="brand-intro-inner"><img src="assets/falcon.webp" alt=""><strong>FALCONARYX</strong><small>DEVELOPMENT STUDIO</small><span class="intro-line"></span></div>';document.body.append(intro);const remove=()=>intro.remove();setTimeout(remove,1450);addEventListener('pointerdown',remove,{once:true});addEventListener('keydown',remove,{once:true});addEventListener('pagehide',remove,{once:true});}
  }
  const hub=document.querySelector('.project-hub');if(!hub)return;
  const list=hub.querySelector('.hub-tabs'), tabs=[...list.querySelectorAll('[role=tab]')], panels=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')));
  list.hidden=false;panels.forEach(p=>{p.setAttribute('role','tabpanel');p.tabIndex=0});
  function activate(i,{focus=false,hash=true,animate=true}={}){
    tabs.forEach((t,j)=>{t.setAttribute('aria-selected',String(i===j));t.tabIndex=i===j?0:-1;panels[j].hidden=j!==i;panels[j].classList.remove('panel-arrive')});
    // Existing scroll reveals may have been initialized while panels were visible.
    panels[i].querySelectorAll('.reveal').forEach(el=>el.classList.add('is-visible'));
    if(animate&&!muted()){void panels[i].offsetWidth;panels[i].classList.add('panel-arrive')}
    if(hash){const u=new URL(location.href);u.hash=panels[i].id;try{history.replaceState(null,'',u.href)}catch(_){location.hash=panels[i].id}}
    if(focus)tabs[i].focus();
  }
  function fromHash(){const i=panels.findIndex(p=>'#'+p.id===location.hash);activate(i<0?0:i,{hash:false,animate:false})}
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>activate(i));t.addEventListener('keydown',e=>{let j;if(e.key==='ArrowRight')j=(i+1)%tabs.length;else if(e.key==='ArrowLeft')j=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=tabs.length-1;else return;e.preventDefault();activate(j,{focus:true})})});
  document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>list.setAttribute('aria-label',root.lang==='ru'?'Разделы проекта':'Project sections')));
  list.setAttribute('aria-label',root.lang==='ru'?'Разделы проекта':'Project sections');fromHash();addEventListener('hashchange',fromHash);
  if(panels.some(p=>'#'+p.id===location.hash)){const align=()=>requestAnimationFrame(()=>{const active=panels.find(p=>'#'+p.id===location.hash);if(active)hub.scrollIntoView({behavior:'instant',block:'start'});});if(document.readyState==='complete')align();else addEventListener('load',align,{once:true});}
})();
