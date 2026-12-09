/* =========================================================
   EXTRAS CINEMATOGRÁFICOS · VOLFRAME
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  /* ---- Título del hero: letra por letra ---- */
  const heroTitle = document.querySelector('.hero-title');
  if (!heroTitle) return;
  let idx = 0;
  (function split(node) {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { frag.append(' '); return; }
          const w = document.createElement('span'); w.className = 'wd';
          [...tok].forEach((c) => { const s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', idx++); s.textContent = c; w.append(s); });
          frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) split(n);
    });
  })(heroTitle);
  heroTitle.setAttribute('aria-label', '¿Qué es Volframe?');

  /* ---- Entrada: cuenta regresiva + claqueta ---- */
  const pre = $('preloader');
  let finished = false;
  function finish() {
    if (finished) return; finished = true;
    root.classList.remove('pre-active'); root.classList.add('loaded');
    if (pre) { pre.classList.add('out'); setTimeout(() => pre.remove(), 1400); }
    try { sessionStorage.setItem('vfPre', '1'); } catch (e) {}
  }
  if (!pre || reduce || root.classList.contains('no-pre')) { pre?.remove(); finished = true; root.classList.add('loaded'); }
  else {
    root.classList.add('pre-active');
    $('preSkip').addEventListener('click', finish);
    (async () => {
      for (const n of [3, 2, 1]) {
        if (finished) return;
        const b = $('preNum'); b.textContent = n; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
        await wait(480);
      }
      if (finished) return;
      pre.querySelector('.clap').classList.add('snap'); pre.classList.add('flashing');
      $('preNum').textContent = '●'; $('preAction').classList.add('show');
      await wait(900); finish();
    })();
    setTimeout(finish, 6500);
  }

  /* ---- Cursor propio ---- */
  const ring = $('curRing'), dot = $('curDot'), lab = $('curLabel');
  if (fine && !reduce) {
    root.classList.add('has-cursor');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY; root.classList.add('cur-on');
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      const t = e.target instanceof Element ? e.target : null;
      const lbl = t?.closest('[data-cursor]');
      const hot = t?.closest('a, button, [role=button], label, .work-card, .mcard');
      ring.classList.toggle('hot', !!hot && !lbl);
      ring.classList.toggle('lbl', !!lbl);
      lab.textContent = lbl ? lbl.dataset.cursor : '';
      const c = t?.closest('.work-card, .mcard');
      if (c) { const b = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - b.left) + 'px'); c.style.setProperty('--my', (e.clientY - b.top) + 'px'); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => root.classList.remove('cur-on'));
    (function loop() { rx += (mx - rx) * .2; ry += (my - ry) * .2; ring.style.transform = `translate(${rx}px, ${ry}px)`; requestAnimationFrame(loop); })();
    document.querySelectorAll('.work-card').forEach(c => c.dataset.cursor = 'VER');
    document.querySelectorAll('.mcard').forEach(c => c.dataset.cursor = 'PERFIL');
    // Botones magnéticos
    document.querySelectorAll('.btn-vf, .btn-vf-outline, .btn-conect, #toTop, .social-big a, .hero-sound').forEach((el) => {
      el.addEventListener('pointermove', (e) => { const b = el.getBoundingClientRect(); el.style.translate = `${(e.clientX - b.left - b.width / 2) * .28}px ${(e.clientY - b.top - b.height / 2) * .35}px`; });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }
  // Onda al hacer clic
  document.addEventListener('click', (e) => {
    if (reduce) return;
    const p = document.createElement('i'); p.className = 'ping'; p.style.left = e.clientX + 'px'; p.style.top = e.clientY + 'px';
    document.body.append(p); setTimeout(() => p.remove(), 750);
  });

  /* ---- Texto "decodificándose" en las etiquetas ---- */
  const GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>';
  function scramble(el) {
    const end = el.textContent; let f = 0;
    const t = setInterval(() => {
      f++; el.textContent = [...end].map((c, i) => c === ' ' || i < f / 18 * end.length ? c : GL[Math.floor(Math.random() * GL.length)]).join('');
      if (f >= 18) { el.textContent = end; clearInterval(t); }
    }, 38);
  }
  if (!reduce) {
    const so = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { so.unobserve(e.target); scramble(e.target); } }), { threshold: 1 });
    document.querySelectorAll('.section-tag').forEach(el => so.observe(el));
  }

  /* ---- Inclinación 3D del video del hero + código de tiempo ---- */
  const hv = $('heroVisual'), hero = $('inicio'), vid = $('heroVideo'), tc = $('heroTC');
  if (hv && hero && fine && !reduce) {
    hero.addEventListener('pointermove', (e) => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      hv.style.transform = `perspective(900px) rotateY(${x * 16}deg) rotateX(${-y * 12}deg)`;
    });
    hero.addEventListener('pointerleave', () => { hv.style.transform = ''; });
  }
  const pad = (n) => String(Math.floor(n)).padStart(2, '0');
  const fmt = (t) => `${pad(t / 3600)}:${pad(t % 3600 / 60)}:${pad(t % 60)}:${pad(t % 1 * 24)}`;

  /* ---- Cinta de filmación, badge, mega texto ---- */
  const film = $('filmTrack'), mega = $('mega');
  function fitMega() {
    if (!mega) return;
    mega.style.removeProperty('font-size');
    const range = document.createRange(); range.selectNodeContents(mega);
    const width = range.getBoundingClientRect().width;
    const available = mega.clientWidth - 8;
    if (width > available && available > 0) {
      mega.style.fontSize = `${parseFloat(getComputedStyle(mega).fontSize) * available / width}px`;
    }
  }
  fitMega();
  document.fonts?.ready.then(fitMega);
  window.addEventListener('resize', fitMega);
  let fx = 0, lastY = scrollY;
  const bokeh = [...document.querySelectorAll('.bokeh i')];
  function loop() {
    const dy = scrollY - lastY; lastY = scrollY;
    if (!reduce) {
      if (film) {
        fx += .8 + dy * .7; const w = film.scrollWidth / 2; if (fx >= w) fx -= w; if (fx < 0) fx += w;
        film.style.transform = `translateX(${-fx}px)`;
      }
      bokeh.forEach((b, i) => b.style.transform = `translateY(${-scrollY * (.03 + i * .02)}px)`);
    }
    if (vid && tc) tc.textContent = fmt(vid.currentTime || 0);
    if (mega) {
      const mr = mega.getBoundingClientRect();
      mega.style.setProperty('--fill', clamp((innerHeight - mr.top) / (innerHeight * .55)).toFixed(3));
    }
    requestAnimationFrame(loop);
  }
  loop();

  /* ---- Zero: integración de la mascota ---- */
  const zeroStage = $('zeroStage');
  const zeroFloat = $('zeroFloat');
  const zeroOpen = $('zeroOpen');
  const zeroModal = $('zeroModal');
  const zeroPlayer = $('zeroPlayer');
  const zeroInline = $('zeroInline');
  const zeroSpeech = $('zeroSpeech');
  const zeroSection = $('zero');
  const zeroLines = [
    'Hola, soy Zero. Bienvenido a la dimensión creativa de Volframe.',
    'Estoy aquí para darle más vida, ritmo y energía a la experiencia.',
    'Video, diseño, sonido y web: todo conecta dentro del universo Volframe.',
    'Sigue bajando y explora el talento del equipo y su portafolio.'
  ];
  if (zeroSpeech && !reduce) {
    let zi = 0;
    setInterval(() => {
      zi = (zi + 1) % zeroLines.length;
      zeroSpeech.style.opacity = '0';
      setTimeout(() => { zeroSpeech.textContent = zeroLines[zi]; zeroSpeech.style.opacity = '1'; }, 180);
    }, 4200);
  }
  if (zeroStage && fine && !reduce) {
    zeroStage.addEventListener('pointermove', (e) => {
      const b = zeroStage.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - .5;
      const y = (e.clientY - b.top) / b.height - .5;
      zeroStage.style.transform = `perspective(1000px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
    });
    zeroStage.addEventListener('pointerleave', () => { zeroStage.style.transform = ''; });
  }
  if (zeroFloat && zeroSection) {
    const toggleFloat = () => zeroFloat.classList.toggle('show', window.scrollY > 240);
    toggleFloat();
    window.addEventListener('scroll', toggleFloat, { passive: true });
    zeroFloat.addEventListener('click', () => zeroSection.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
  if (zeroOpen && zeroModal && zeroPlayer) {
    zeroOpen.addEventListener('click', () => {
      bootstrap.Modal.getOrCreateInstance(zeroModal).show();
      zeroPlayer.currentTime = 0;
      zeroPlayer.play().catch(() => {});
    });
    zeroModal.addEventListener('hidden.bs.modal', () => {
      zeroPlayer.pause();
      zeroPlayer.currentTime = 0;
    });
  }
  if (zeroInline) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) zeroInline.play().catch(() => {});
      else zeroInline.pause();
    }, { threshold: .35 }).observe(zeroInline);
  }
});
