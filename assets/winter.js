/* FALCONARYX Winter Edition • v1.1.5 */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root.classList.contains('winter-season')) return;

  const addDrift = (element, variant, right = false) => {
    if (!element) return;
    element.classList.add('winter-ledge');
    const drift = document.createElement('span');
    drift.className = `winter-drift winter-drift--${variant}${right ? ' winter-drift--right' : ''}`;
    drift.setAttribute('aria-hidden', 'true');
    element.appendChild(drift);
  };

  // Snow collects along architectural edges and small callout frames.
  const header = document.querySelector('.header');
  const hero = document.querySelector('.hero, .error-page');
  const footer = document.querySelector('footer');
  [false, true].forEach(right => {
    addDrift(header, 'header', right);
    addDrift(hero, 'hero', right);
    addDrift(footer, 'wide', right);
  });
  document.querySelectorAll('main .card, main .panel, main .feature, main .project-details, main .contact-aside, main .hub-photo').forEach((el, i) => {
    // Vary the size and side, rather than repeating identical decorations.
    addDrift(el, i % 3 === 1 ? 'small' : 'card', i % 2 === 1);
  });
  document.querySelectorAll('main .image-note').forEach((el, i) => {
    const drift = document.createElement('span');
    drift.className = `winter-drift winter-drift--note${i % 2 ? ' winter-drift--right' : ''}`;
    drift.setAttribute('aria-hidden', 'true');
    el.appendChild(drift);
  });

  const canvas = document.createElement('canvas');
  canvas.className = 'winter-snow';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('role', 'presentation');
  canvas.hidden = true;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const photoViewer = document.querySelector('.lightbox');
  const random = (min, max) => min + Math.random() * (max - min);
  const sprites = {};
  let width = 0, height = 0, pixelRatio = 1;
  let particles = [];
  let raf = 0, lastTime = 0;

  // A tiny reusable 6-armed snow crystal, drawn once to a canvas sprite.
  function makeCrystal() {
    const side = 64;
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = side;
    const pen = sprite.getContext('2d');
    if (!pen) return null;
    pen.translate(side / 2, side / 2);
    pen.strokeStyle = '#f3faff';
    pen.lineWidth = 2.3;
    pen.lineCap = 'round';
    for (let arm = 0; arm < 6; arm++) {
      pen.save();
      pen.rotate(arm * Math.PI / 3);
      pen.beginPath();
      pen.moveTo(0, 0); pen.lineTo(0, -24);
      pen.moveTo(0, -12); pen.lineTo(-7, -19);
      pen.moveTo(0, -12); pen.lineTo(7, -19);
      pen.moveTo(0, -5); pen.lineTo(-5, -10);
      pen.moveTo(0, -5); pen.lineTo(5, -10);
      pen.stroke();
      pen.restore();
    }
    return sprite;
  }
  sprites.crystal = makeCrystal();

  function createParticle(initial) {
    // The distant fine flakes are slow; closer crystals are fewer and larger.
    const layer = Math.random();
    const crystal = layer > .83 && !!sprites.crystal;
    const depth = crystal ? random(.65, 1) : layer;
    return {
      x: random(-25, width + 25),
      y: initial ? random(-30, height + 20) : random(-100, -15),
      size: crystal ? random(5.2, 10.4) : random(.65, 2.35) * (depth > .55 ? 1.45 : .88),
      speed: 15 + depth * 58 + random(0, 16),
      wind: random(-8, 16),
      sway: random(5, 17),
      frequency: random(.35, 1.15),
      phase: random(0, Math.PI * 2),
      angle: random(0, Math.PI * 2),
      spin: random(-.30, .30),
      opacity: crystal ? random(.43, .80) : random(.24, .76),
      crystal,
    };
  }

  function resize() {
    const oldWidth = width, oldHeight = height;
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    pixelRatio = Math.min(1.75, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    // Mobile devices deliberately use fewer particles; no per-frame DOM writes.
    const area = width * height;
    const mobile = width < 650;
    const desired = mobile ? Math.max(28, Math.min(45, Math.round(area / 10500))) : Math.max(55, Math.min(116, Math.round(area / 12500)));
    if (oldWidth && oldHeight) particles.forEach(p => { p.x *= width / oldWidth; p.y *= height / oldHeight; });
    particles.length = Math.min(particles.length, desired);
    while (particles.length < desired) particles.push(createParticle(true));
  }

  function allowed() {
    return !document.hidden && !media.matches && !root.classList.contains('reduce-motion') && !photoViewer?.open;
  }

  function draw(time) {
    raf = 0;
    if (!allowed()) { sync(); return; }
    const dt = Math.min((time - (lastTime || time)) / 1000, .05);
    lastTime = time;
    ctx.clearRect(0, 0, width, height);
    const gust = Math.sin(time / 6100) * 10;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += dt * p.frequency;
      p.angle += p.spin * dt;
      p.x += (p.wind + gust + Math.sin(p.phase) * p.sway) * dt;
      p.y += p.speed * dt;
      if (p.y > height + 25) { particles[i] = createParticle(false); continue; }
      if (p.x < -30) p.x = width + 30;
      else if (p.x > width + 30) p.x = -30;
      ctx.globalAlpha = p.opacity * (.91 + .09 * Math.sin(p.phase));
      if (p.crystal) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.drawImage(sprites.crystal, -p.size, -p.size, p.size * 2, p.size * 2);
        ctx.restore();
      } else {
        ctx.fillStyle = p.size > 2 ? '#e5f4ff' : '#f7fbff';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  }

  function sync() {
    if (!allowed()) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0; lastTime = 0;
      canvas.hidden = true;
      ctx.clearRect(0, 0, width, height);
    } else {
      canvas.hidden = false;
      if (!raf) { lastTime = 0; raf = requestAnimationFrame(draw); }
    }
  }
  window.addEventListener('resize', () => { resize(); sync(); }, { passive: true });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  if (media.addEventListener) media.addEventListener('change', sync);
  else media.addListener?.(sync);
  // The original motion button toggles this class; cooperate with it rather
  // than add another setting. Pause while the gallery's native dialog is open.
  const observer = new MutationObserver(sync);
  observer.observe(root, { attributes: true, attributeFilter: ['class'] });
  if (photoViewer) observer.observe(photoViewer, { attributes: true, attributeFilter: ['open'] });
  resize();
  sync();
})();
