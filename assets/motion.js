(() => {
  'use strict';
  const root = document.documentElement;
  const body = document.body;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero');
  const header = document.querySelector('.header');
  const main = document.querySelector('main');
  if (!header || !main) return;
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  header.append(progress);
  let frame = 0;
  function updateScroll() {
    frame = 0;
    const y = Math.max(0, window.scrollY);
    const extent = Math.max(1, root.scrollHeight - window.innerHeight);
    progress.style.transform = `scaleX(${Math.min(1, y / extent)})`;
    if (hero) {
      const limit = Math.min(9, hero.offsetHeight * .018);
      hero.style.setProperty('--hero-offset', reduced.matches ? '0px' : `${Math.min(limit, y * .025)}px`);
    }
  }
  function requestUpdate() { if (!frame) frame = requestAnimationFrame(updateScroll); }
  window.addEventListener('scroll', requestUpdate, { passive:true });
  window.addEventListener('resize', requestUpdate);
  requestUpdate();
  if (!reduced.matches) root.classList.add('motion-ready');
  let observer;
  const revealItems = [...document.querySelectorAll('main .section > .eyebrow, main .section > h2, main .section > p, main .section > .feature, main .section > .panel, main .section > .empty, main .grid > *, main .gallery > *')];
  function showAll() {
    if (observer) observer.disconnect();
    revealItems.forEach(el => el.classList.add('is-visible'));
  }
  if (!reduced.matches && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold:0.01 });
    revealItems.forEach(el => {
      const parent = el.parentElement;
      if (parent.matches('.grid,.gallery')) {
        el.style.setProperty('--reveal-delay', `${Math.min([...parent.children].indexOf(el) % 3, 2) * 70}ms`);
      }
      el.classList.add('reveal');
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-visible');
      else observer.observe(el);
    });
  }
  let leaving = false, navTimer;
  function resetPage() { clearTimeout(navTimer); leaving = false; body.classList.remove('page-leaving'); requestUpdate(); }
  window.addEventListener('pageshow', resetPage);
  // Only delay same-folder HTML navigation. Preserve external links, modified clicks,
  // the gallery's original image links, history, and native navigation without JS.
  document.addEventListener('click', event => {
    if (reduced.matches || root.classList.contains('reduce-motion') || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const a = event.target.closest('a[href]');
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    const href = a.getAttribute('href');
    if (!/^[a-z0-9-]+\.html(?:\?[^#]*)?$/i.test(href)) return;
    const destination = new URL(a.href, location.href);
    if (destination.href === location.href) return;
    event.preventDefault();
    if (leaving) return;
    leaving = true;
    body.classList.add('page-leaving');
    navTimer = setTimeout(() => location.assign(destination.href), 175);
  });
  document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => {
    if (reduced.matches) return;
    main.classList.remove('lang-switching');
    void main.offsetWidth;
    main.classList.add('lang-switching');
  }));
  main.addEventListener('animationend', e => { if (e.animationName === 'language-arrive') main.classList.remove('lang-switching'); });
  function motionPreferenceChanged() {
    if (reduced.matches) {
      root.classList.remove('motion-ready'); showAll();
      if (!leaving) resetPage();
    } else root.classList.add('motion-ready');
    requestUpdate();
  }
  if (reduced.addEventListener) reduced.addEventListener('change', motionPreferenceChanged);
  else if (reduced.addListener) reduced.addListener(motionPreferenceChanged);
})();
