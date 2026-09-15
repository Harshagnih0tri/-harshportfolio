(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- theme toggle ---------- */
  const toggle = document.querySelector('.theme-toggle');
  function currentTheme() {
    return root.dataset.theme ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  function syncToggle() {
    if (!toggle) return;
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    toggle.setAttribute('aria-label', `Switch to ${next} theme`);
    toggle.title = `Switch to ${next} theme`;
  }
  if (toggle) {
    toggle.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked */ }
      syncToggle();
      document.dispatchEvent(new CustomEvent('themechange'));
    });
    syncToggle();
  }

  /* ---------- mobile menu ---------- */
  const menuBtn = document.querySelector('.menu-btn');
  const links = document.getElementById('nav-links');
  if (menuBtn && links) {
    menuBtn.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', e => {
      if (!links.classList.contains('open')) return;
      if (e.target.closest('.nav-inner')) return;
      links.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && links.classList.contains('open')) {
        links.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.focus();
      }
    });
  }

  /* ---------- rotating word ---------- */
  const rot = document.getElementById('rot');
  if (rot && !reduce) {
    const words = ['RAG pipelines', 'REST APIs', 'CNN models', 'AI features', 'LLM agents'];
    let i = 0;
    setInterval(() => {
      rot.classList.add('out');
      setTimeout(() => { i = (i + 1) % words.length; rot.textContent = words[i]; rot.classList.remove('out'); }, 300);
    }, 2400);
  }

  /* ---------- 43-class grid (one cell per traffic-sign class) ---------- */
  const cg = document.getElementById('classes');
  if (cg) for (let k = 0; k < 43; k++) cg.appendChild(document.createElement('i'));

  /* ---------- pointer spotlight on cards ---------- */
  document.querySelectorAll('.card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- footer year ---------- */
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- neural-network field (home hero) ---------- */
  const cv = document.getElementById('net');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const palettes = {
    dark: { cols: ['255,181,71', '255,92,122', '143,107,255'], line: .28, dot: .85 },
    light: { cols: ['200,118,0', '224,48,79', '101,69,234'], line: .22, dot: .7 }
  };
  let pal = palettes[currentTheme()];
  let W = 0, H = 0, nodes = [], pulses = [], running = true, raf = 0;
  const mouse = { x: -999, y: -999 };
  const LINK = 130;

  function size() {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, Math.max(34, W * H / 14000)));
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25,
      r: Math.random() * 1.6 + .8, c: (Math.random() * 3) | 0
    }));
    pulses = [];
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const p of nodes) {
      if (!reduce) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 120 && d > 0) { p.x += dx / d * .6; p.y += dy / d * .6; }
    }
    ctx.lineWidth = 1;
    for (let a = 0; a < nodes.length; a++) {
      for (let b = a + 1; b < nodes.length; b++) {
        const A = nodes[a], B = nodes[b];
        const d = Math.hypot(A.x - B.x, A.y - B.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(${pal.cols[A.c]},${(1 - d / LINK) * pal.line})`;
          ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
          if (!reduce && pulses.length < 14 && Math.random() < .0008) pulses.push({ a: A, b: B, t: 0 });
        }
      }
    }
    for (const p of nodes) {
      ctx.fillStyle = `rgba(${pal.cols[p.c]},${pal.dot})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    pulses = pulses.filter(q => (q.t += .02) < 1);
    for (const q of pulses) {
      const x = q.a.x + (q.b.x - q.a.x) * q.t, y = q.a.y + (q.b.y - q.a.y) * q.t;
      const col = pal.cols[q.a.c];
      const g = ctx.createRadialGradient(x, y, 0, x, y, 8);
      g.addColorStop(0, `rgba(${col},.95)`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
    }
    if (running && !reduce) raf = requestAnimationFrame(frame);
  }

  size(); frame();
  window.addEventListener('resize', () => { size(); if (reduce) frame(); });
  document.addEventListener('themechange', () => { pal = palettes[currentTheme()]; if (reduce) frame(); });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    pal = palettes[currentTheme()]; syncToggle(); if (reduce) frame();
  });
  const hero = cv.parentElement;
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  if ('IntersectionObserver' in window && !reduce) {
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !running) { running = true; raf = requestAnimationFrame(frame); }
      if (!en.isIntersecting) { running = false; cancelAnimationFrame(raf); }
    }).observe(cv);
  }
})();
