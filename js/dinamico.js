/* =========================================================
   ANIMACIONES POR SCROLL · VOLFRAME
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const $ = (s) => document.querySelector(s);

  /* ---- Escena "Proceso": capas que se separan ---- */
  const story = $('#proceso'), stack = $('#stack'), bar = $('#storyBar');
  const plates = [...document.querySelectorAll('.plate')];
  const steps = [...document.querySelectorAll('#storySteps li')];
  function storyFrame() {
    if (!story || !stack || !bar) return;
    const r = story.getBoundingClientRect();
    const p = clamp(-r.top / (story.offsetHeight - innerHeight));
    const n = plates.length;
    const f = p * (n - 1);
    const active = Math.round(f);
    stack.style.transform = 'none';
    plates.forEach((el, i) => {
      const delta = i - f, dist = Math.abs(delta);
      const x = Math.sign(delta) * Math.min(dist, 3) * (innerWidth < 992 ? 42 : 110);
      const angle = Math.max(-30, Math.min(30, -delta * 18));
      el.style.transform = `translate3d(${x}px, ${Math.min(dist,3)*8}px, ${-dist*95}px) rotateY(${angle}deg) scale(${1-Math.min(dist,3)*.1})`;
      el.style.zIndex = String(100-Math.round(dist*20));
      el.style.opacity = String(Math.max(.12, 1-dist*.38));
      el.classList.toggle('on', i === active);
    });
    steps.forEach((el, i) => el.classList.toggle('on', i === active));
    bar.style.transform = `scaleX(${p})`;
  }

  /* ---- Cinta: se desplaza y se inclina según la velocidad ---- */
  const track = $('#bandTrack');
  let bandX = 0, lastY = scrollY, skew = 0;
  function bandFrame() {
    if (!track) return;
    const dy = scrollY - lastY; lastY = scrollY;
    skew += (clamp(dy * .25, -8, 8) - skew) * .15;
    bandX -= 1.2 + Math.abs(dy) * .6;
    const w = track.scrollWidth / 2;
    if (-bandX >= w) bandX += w;
    track.style.transform = `translateX(${bandX}px) skewX(${-skew}deg)`;
  }

  /* ---- Frase palabra por palabra ---- */
  const st = $('#statementText');
  let words = [];
  if (st) {
    st.innerHTML = st.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
    words = [...st.querySelectorAll('.w')];
  }
  function statementFrame() {
    if (!st) return;
    const r = st.getBoundingClientRect();
    const p = clamp((innerHeight * .85 - r.top) / (innerHeight * .5));
    words.forEach((w, i) => w.classList.toggle('lit', reduce || p * words.length > i + .3));
  }

  /* ---- Contadores ---- */
  const counters = document.querySelectorAll('.count');
  const co = new IntersectionObserver((es) => es.forEach(e => {
    if (!e.isIntersecting) return; co.unobserve(e.target);
    const to = +e.target.dataset.to, t0 = performance.now();
    (function tick(t) {
      const k = clamp((t - t0) / 1400);
      e.target.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1 && !reduce) requestAnimationFrame(tick); else e.target.textContent = to;
    })(t0);
  }), { threshold: .6 });
  counters.forEach(c => co.observe(c));

  /* ---- Barra de progreso, parallax del hero ---- */
  const sb = $('#scrollBar'), heroVis = $('.hero-visual'), panel = $('.hero-panel');
  function globalFrame() {
    if (sb) sb.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight)})`;
    if (!reduce && panel && scrollY < innerHeight * 1.2) panel.style.transform = `translateY(${scrollY * .25}px)`;
  }

  /* ---- Inclinación 3D de tarjetas con el puntero ---- */
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    document.addEventListener('pointermove', (e) => {
      const c = e.target.closest?.('.team-card, .work-card');
      if (!c) return;
      const b = c.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      c.style.setProperty('--ry', (x * 10) + 'deg'); c.style.setProperty('--rx', (-y * 10) + 'deg');
    });
    document.addEventListener('pointerout', (e) => {
      const c = e.target.closest?.('.team-card, .work-card');
      if (c) { c.style.removeProperty('--ry'); c.style.removeProperty('--rx'); }
    });
  }

  /* ---- Equipo: baraja que se abre en abanico 3D ---- */
  const scene = $('#teamScene'), mcards = [...document.querySelectorAll('.mcard')];
  const tNum = $('#teamNum'); let tActive = 0;
  function teamFrame() {
    if (!scene || !tNum || !mcards.length) return;
    const r = scene.getBoundingClientRect();
    const p = clamp(-r.top / (scene.offsetHeight - innerHeight));
    const open = reduce ? 1 : ease(clamp(p / .2));
    const f = clamp((p - .2) / .75) * (mcards.length - 1);
    const sp = innerWidth < 992 ? 78 : 190;
    mcards.forEach((c, i) => {
      const d = i - f, ad = Math.min(Math.abs(d), 3.2);
      const x = d * sp * open + (1 - open) * (i - 3.5) * 5;
      const y = (1 - open) * (i - 3.5) * -3;
      const z = -ad * 90 * open + (1 - open) * (i - 3.5) * 5;
      const ry = -Math.max(-3, Math.min(3, d)) * 24 * open;
      const rz = (1 - open) * (i - 3.5) * 2.5;
      c.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${1 - ad * .05})`;
      c.style.opacity = open < 1 ? 1 : Math.max(.25, 1 - ad * .22);
      c.style.zIndex = 100 - Math.round(Math.abs(d) * 10) + (open < 1 ? i : 0);
      c.classList.toggle('on', open === 1 && Math.abs(d) < .5);
    });
    tActive = clamp(Math.round(f), 0, mcards.length - 1);
    tNum.textContent = '0' + (tActive + 1);
  }
  const goTo = (i) => {
    if (!scene || !mcards.length) return;
    const top = scene.getBoundingClientRect().top + scrollY, H = scene.offsetHeight - innerHeight;
    scrollTo({ top: top + (.2 + .75 * i / (mcards.length - 1)) * H + 2, behavior: 'smooth' });
  };
  mcards.forEach((c, i) => c.addEventListener('click', () => {
    if (i === tActive || reduce) window.abrirPerfil?.(c.dataset.m); else goTo(i);
  }));
  const teamOpen = $('#teamOpen');
  if (teamOpen && mcards.length) teamOpen.addEventListener('click', () => window.abrirPerfil?.(mcards[tActive].dataset.m));

  let ticking = false;
  function frame() { storyFrame(); teamFrame(); statementFrame(); globalFrame(); ticking = false; }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();
  if (!reduce) (function loop() { bandFrame(); requestAnimationFrame(loop); })();
});
