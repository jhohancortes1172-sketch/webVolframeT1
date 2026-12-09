/* =========================================================
   FICHAS DEL EQUIPO Y PORTAFOLIO · VOLFRAME
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const make = (tag, props = {}) => Object.assign(document.createElement(tag), props);

  const ICONOS = {
    whatsapp: 'whatsapp', telefono: 'telephone', correo: 'envelope-at', instagram: 'instagram',
    tiktok: 'tiktok', facebook: 'facebook', linkedin: 'linkedin', youtube: 'youtube',
    person: 'person', tag: 'tag', behance: 'behance', github: 'github', web: 'globe'
  };

  /* ---- Ficha de integrante ---- */
  const modalEl = $('memberModal');
  const carouselEl = $('mbCarousel');
  let total = 0;

  function showGallery(show) {
    if (!modalEl || !carouselEl) return;
    $('mbInfo').classList.toggle('d-none', show);
    $('mbGallery').classList.toggle('d-none', !show);
    modalEl.querySelector('.modal-body').scrollTop = 0;
  }

  function openMember(id) {
    if (!modalEl || !carouselEl) return;
    const m = EQUIPO[id];
    if (!m) return;
    $('mbPhoto').src = m.foto;
    $('mbPhoto').alt = 'Foto de ' + m.nombre;
    $('mbName').textContent = $('mbGalleryName').textContent = m.nombre;
    $('mbRole').textContent = m.rol;

    $('mbLinks').replaceChildren(...m.contactos.map((c) => {
      const li = make('li');
      const a = c.url ? make('a', { href: c.url }) : make('div', {className:'member-static'});
      if (/^https?:/.test(c.url)) { a.target = '_blank'; a.rel = 'noopener'; }
      const icon = make('span', { className: 'member-icon' });
      icon.append(make('i', { className: 'bi bi-' + (ICONOS[c.tipo] || 'link-45deg') }));
      icon.setAttribute('aria-hidden', 'true');
      a.append(icon, make('span', { className: 'member-bar', textContent: c.texto }));
      a.setAttribute('aria-label', c.tipo + ': ' + c.texto);
      li.append(a);
      return li;
    }));

    total = m.fotos.length;
    $('mbSlides').replaceChildren(...m.fotos.map((src, i) => {
      const slide = make('div', { className: 'carousel-item' + (i === 0 ? ' active' : '') });
      const link = make('a', {href:src,target:'_blank',rel:'noopener',title:'Abrir fotografía completa'}); link.append(make('img', { src, alt: `Fotografía ${i + 1} de ${m.nombre}`, loading: 'lazy' })); slide.append(link);
      return slide;
    }));
    $('mbCount').textContent = total ? `1 / ${total}` : '';
    carouselEl.querySelectorAll('[data-bs-slide]').forEach(b => b.classList.toggle('d-none', total < 2));
    $('mbShowPhotos').classList.toggle('d-none', total === 0);

    bootstrap.Carousel.getInstance(carouselEl)?.dispose();
    showGallery(false);
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  window.abrirPerfil = openMember;
  document.querySelectorAll('.team-card[data-member]').forEach((card) => {
    card.addEventListener('click', () => openMember(card.dataset.member));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
    });
  });
  $('mbShowPhotos').addEventListener('click', () => {
    showGallery(true);
    bootstrap.Carousel.getOrCreateInstance(carouselEl, { interval: false, ride: false, touch: true });
    $('mbBack').focus();
  });
  $('mbBack').addEventListener('click', () => { showGallery(false); $('mbShowPhotos').focus(); });
  carouselEl.addEventListener('slid.bs.carousel', (e) => { $('mbCount').textContent = `${e.to + 1} / ${total}`; });

  /* ---- Portafolio desde js/datos.js ---- */
  if (!PORTAFOLIO.length) return;
  const grid = $('portfolioGrid');
  const bar = document.querySelector('.filter-bar');
  const videoEl = $('videoModal');
  const player = $('vdPlayer');
  const areas = ['Videos','Reels','Animaciones','Diseño'];
  const imageEl = $('vdImage');
  const empty = make('p', {className:'text-center mt-4 d-none',textContent:'Próximamente, nuevos proyectos en esta categoría.'}); grid.after(empty);

  function play(v) {
    $('vdTitle').textContent = v.titulo;
    player.classList.toggle('d-none', !!v.imagen); imageEl.classList.toggle('d-none', !v.imagen); if(v.imagen){imageEl.src=v.src;imageEl.alt=v.titulo;} else {player.src=v.src;}
    document.getElementById('heroVideo')?.pause();
    bootstrap.Modal.getOrCreateInstance(videoEl).show();
    if (!v.imagen) player.play().catch(() => {});
  }
  videoEl.addEventListener('hidden.bs.modal', () => { player.pause(); player.removeAttribute('src'); player.load(); imageEl.removeAttribute('src'); });

  grid.replaceChildren(...PORTAFOLIO.map((v) => {
    const item = make('div', { className: 'col-md-6 col-lg-4 portfolio-item' });
    item.dataset.category = v.area;
    const card = make('div', { className: 'work-card' + (v.vertical ? ' tall' : ''), tabIndex: 0 });
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', 'Ver ' + v.titulo);
    const media = make('div', { className: 'work-media' });
    const thumb = make('img', {src:v.poster || v.src, alt:v.titulo, loading:'lazy'});
    media.append(thumb);
    const playIcon = make('span', { className: 'work-play' });
    playIcon.append(make('i', { className: v.imagen ? 'bi bi-arrows-fullscreen' : 'bi bi-play-fill' }));
    const overlay = make('div', { className: 'work-overlay' });
    overlay.append(make('span', { className: 'work-cat', textContent: v.area }), make('h5', { textContent: v.titulo }));
    card.append(media, playIcon, overlay);
    card.addEventListener('click', () => play(v));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); }
    });
    item.append(card);
    return item;
  }));

  bar.replaceChildren(...['all', ...areas].map((area, i) => {
    const btn = make('button', { type: 'button', className: 'filter-btn' + (i ? '' : ' active'), textContent: i ? area : 'Todos' });
    btn.addEventListener('click', () => {
      bar.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b === btn));
      grid.querySelectorAll('.portfolio-item').forEach(it =>
        it.classList.toggle('d-none', area !== 'all' && it.dataset.category !== area));
      empty.classList.toggle('d-none', area === 'all' || PORTAFOLIO.some(v=>v.area===area));
    });
    return btn;
  }));
});
