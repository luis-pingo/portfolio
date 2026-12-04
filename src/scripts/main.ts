import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, ScrollSmoother, DrawSVGPlugin, CustomEase);
CustomEase.create('hood', '0.16, 1, 0.3, 1');
gsap.defaults({ ease: 'hood', duration: 1 });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!location.hash) scrollTo(0, 0);

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

/* ---------- Loader ---------- */
function loader(onUnlock: () => void, onReveal: () => void) {
  const el = $('[data-loader]');
  const unlock = () => { document.body.classList.remove('is-loading'); ScrollTrigger.refresh(); onUnlock(); };
  if (!el || reduced) { el?.remove(); unlock(); onReveal(); return; }
  const seen = sessionStorage.getItem('loader-seen') === '1';
  try { sessionStorage.setItem('loader-seen', '1'); } catch {}
  const mark = $('.loader__mark', el)!;
  const paths = $$('path', mark);
  const counter = $('[data-count]', el)!;
  const texts = [$('.loader__count', el), $('.loader__label', el)].filter(Boolean) as HTMLElement[];
  const state = { v: 0 };
  const tl = gsap.timeline({ onComplete: () => { el.style.display = 'none'; } });
  if (seen || innerWidth <= 760) {
    tl.to(mark, { scale: 0.85, opacity: 0, duration: 0.3 }).call(unlock, [], '-=0.05')
      .to(el, { yPercent: -100, duration: 0.7, ease: 'power3.inOut' })
      .call(onReveal, [], '<0.1');
    return;
  }
  tl.set(paths, { drawSVG: '0% 0%' })
    .to(paths, { drawSVG: '0% 100%', duration: 1.1, stagger: 0.1 }, 0)
    .to(state, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => { counter.textContent = String(Math.round(state.v)); } }, 0)
    .to(texts, { yPercent: 110, opacity: 0, duration: 0.5, stagger: 0.05 }, '-=0.2')
    .to(mark, { scale: 0.85, opacity: 0, duration: 0.5 }, '-=0.4')
    .call(unlock, [], '-=0.05')
    .to(el, { yPercent: -100, duration: 1, ease: 'power3.inOut' })
    .call(onReveal, [], '<0.15');
}

/* ---------- Entrada del hero tras el loader: mitades que entran, textos que suben, terminal línea a línea ---------- */
function heroIntro(): gsap.core.Timeline | null {
  const root = $('[data-split]');
  if (!root || reduced) return null;
  const tl = gsap.timeline({ paused: true });
  const from = (t: Element | Element[] | null, vars: gsap.TweenVars, at: number) => { if (t && (!Array.isArray(t) || t.length)) tl.from(t, { immediateRender: true, ...vars }, at); };
  from($('[data-half="front"] .scene', root), { xPercent: -101, duration: 1.15, ease: 'power4.out' }, 0);
  from($('[data-half="back"] .scene', root), { xPercent: 101, duration: 1.15, ease: 'power4.out' }, 0);
  // valores explícitos (fromTo): no dependen del estilo calculado en el momento de arrancar
  tl.fromTo($$('.half__title[data-t="a"]', root), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, immediateRender: true }, 0.45);
  from($$('[data-cap="open"] .caption__line > span', root), { yPercent: 110, duration: 1, stagger: 0.08 }, 0.55);
  from($('[data-banner-inner]', root), { scale: 0.4, opacity: 0, duration: 0.9, ease: 'back.out(1.8)' }, 0.8);
  from($$('[data-half="back"] g text', root), { opacity: 0, duration: 0.05, stagger: 0.07, ease: 'none' }, 0.9);
  const hintEl = $('[data-split-hint]', root);
  if (hintEl) tl.fromTo(hintEl, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6, immediateRender: true }, 1.15);
  // Hasta que cada animación empieza, su elemento se mantiene oculto por CSS (ScrollTrigger.refresh y split() reponen estilos en línea)
  root.classList.add('intro-wait-t', 'intro-wait-h');
  tl.call(() => root.classList.remove('intro-wait-t'), [], 0.62).call(() => root.classList.remove('intro-wait-h'), [], 1.18);
  tl.eventCallback('onComplete', () => root.classList.remove('intro-wait-t', 'intro-wait-h'));
  return tl;
}

/* ---------- Velo de transición entre páginas ---------- */
function veil() {
  const v = $('[data-veil]');
  if (!v || reduced) return;
  const mark = $('.veil__mark', v);
  const paths = $$('path', v);
  if (document.documentElement.classList.contains('veil-in')) {
    gsap.set(v, { y: 0, yPercent: 0 });
    gsap.timeline({ delay: 0.1, onComplete: () => document.documentElement.classList.remove('veil-in') })
      .to(mark, { opacity: 0, duration: 0.25 })
      .to(v, { yPercent: -100, duration: 0.75, ease: 'power3.inOut' });
  }
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest('a');
    const href = a?.getAttribute('href') ?? '';
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
    if (!href.startsWith('/') || href.startsWith('//') || href.includes('#')) return;
    e.preventDefault();
    try { sessionStorage.setItem('veil-next', '1'); } catch {}
    gsap.set(v, { y: 0, yPercent: 100 });
    gsap.timeline()
      .to('main', { opacity: 0, duration: 0.35, ease: 'power2.in' }, 0)
      .to(v, { yPercent: 0, duration: 0.55, ease: 'power3.inOut' }, 0)
      .fromTo(paths, { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.5, stagger: 0.08 }, 0.2)
      .fromTo(mark, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3 }, 0.25)
      .call(() => { window.location.href = href; }, [], '+=0.15');
  });
  addEventListener('pageshow', (e) => { if (e.persisted) { gsap.set(v, { y: 0, yPercent: 100 }); gsap.set('main', { opacity: 1 }); } });
}

/* ---------- Header: progreso, reloj, pulso, back to top ---------- */
function chrome() {
  const header = $('.site-header');
  const progress = $('[data-progress]');
  const pulse = $('[data-pulse]');
  if (header) ScrollTrigger.create({ start: 'top -80', end: 99999, onToggle: (s) => header.classList.toggle('is-stuck', s.isActive) });
  if (progress) gsap.to(progress, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  if (pulse && !reduced) gsap.to(pulse, { boxShadow: '0 0 0 8px rgba(31,158,82,0)', duration: 1.8, repeat: -1, ease: 'power2.out' });
  const clock = $('[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: clock.dataset.tz || 'UTC' });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 20000);
  }
  $('[data-to-top]')?.addEventListener('click', (e) => { e.preventDefault(); gsap.to(window, { scrollTo: 0, duration: 1.1, ease: 'power3.inOut' }); });
  const navBtn = $('[data-nav-toggle]');
  const navDrawer = $('[data-nav-drawer]');
  if (navBtn && navDrawer) {
    const closeNav = () => {
      navDrawer.classList.remove('is-open');
      navDrawer.setAttribute('aria-hidden', 'true');
      navBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
    };
    navBtn.addEventListener('click', () => {
      const open = !navDrawer.classList.contains('is-open');
      navDrawer.classList.toggle('is-open', open);
      navDrawer.setAttribute('aria-hidden', String(!open));
      navBtn.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('nav-open', open);
    });
    $$('a', navDrawer).forEach((a) => a.addEventListener('click', closeNav));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && navDrawer.classList.contains('is-open')) closeNav(); });
  }
  // anclas internas con scroll suave
  $$<HTMLAnchorElement>('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href')!.split('?')[0];
    const t = id.length > 1 ? $(id) : null;
    if (t) { e.preventDefault(); gsap.to(window, { scrollTo: { y: t, offsetY: 0 }, duration: 1.1, ease: 'power3.inOut' }); }
  }));
}

/* ---------- Cursor personalizado ---------- */
function cursor() {
  const c = $('.cursor');
  if (!c || touch || reduced) return;
  const dot = $('.cursor__dot', c)!, ring = $('.cursor__ring', c)!, label = $('.cursor__label', c)!;
  const red = getComputedStyle(document.documentElement).getPropertyValue('--red').trim() || '#ea1d0f';
  const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' }), dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
  addEventListener('mousemove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
  const border = () => (c.classList.contains('is-night') ? 'rgba(244,241,234,.45)' : 'rgba(22,19,15,.35)');
  const hot = (txt: string | false) => {
    gsap.to(ring, { scale: !!txt ? 1.15 : 1, backgroundColor: !!txt ? red : 'rgba(0,0,0,0)', borderColor: !!txt ? red : border(), duration: 0.4, overwrite: 'auto' });
    gsap.to(dot, { scale: !!txt ? 0 : 0.6, duration: 0.3, overwrite: 'auto' });
    label.textContent = txt || '';
    gsap.to(label, { opacity: txt ? 1 : 0, duration: 0.25, overwrite: 'auto' });
  };
  document.addEventListener('mouseover', (e) => {
    const t = e.target as Element;
    const night = !!t.closest('[data-night]');
    if (night !== c.classList.contains('is-night')) { c.classList.toggle('is-night', night); gsap.to(ring, { borderColor: border(), duration: 0.3, overwrite: 'auto' }); }
    if (t.closest('[data-card],[data-shop]')) hot('Ver');
    else if (t.closest('a,button,input,textarea,[data-hover]')) hot('');
  });
  document.addEventListener('mouseout', (e) => {
    if ((e.target as Element).closest('a,button,input,textarea,[data-card],[data-shop],[data-hover]')) {
      gsap.to(ring, { scale: 0.6, backgroundColor: 'rgba(0,0,0,0)', borderColor: border(), duration: 0.4, overwrite: 'auto' });
      gsap.to(dot, { scale: 1, duration: 0.3, overwrite: 'auto' });
      gsap.to(label, { opacity: 0, duration: 0.2, overwrite: 'auto' });
    }
  });
}

/* ---------- Hero partido: pin + scrub ---------- */
function split(intro?: gsap.core.Timeline | null) {
  const root = $('[data-split]');
  if (!root) return;
  const q = (s: string) => $(s, root)!;
  const front = q('[data-half="front"]'), back = q('[data-half="back"]'), hero = q('[data-hero]');
  const strokes = $$('.hoodie__stroke', root), name = q('[data-name]'), nameText = q('[data-name-text]');
  const full = nameText.textContent ?? '';
  const cap = (k: string) => $$(`[data-cap="${k}"]`, root);
  const len = { n: 0 };
  const stage = q('.hero__stage'), heroTitle = q('.hero__title');
  gsap.set(stage, { yPercent: 105 });
  const spread = (d: number) => () => d * (innerWidth < innerHeight ? 100 : 62);
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
    .fromTo(q('[data-split-hint]'), { opacity: 1, y: 0 }, { opacity: 0, duration: 0.05 }, 0.02)
    .to(q('[data-banner]'), { opacity: 0, scale: 0.85, duration: 0.1 }, 0.08)
    .to(cap('open'), { opacity: 0, y: -20, duration: 0.08 }, 0.12)
    .fromTo(front, { xPercent: 0 }, { xPercent: spread(-1), duration: 0.22, ease: 'power2.inOut' }, 0.18)
    .fromTo(back, { xPercent: 0 }, { xPercent: spread(1), duration: 0.22, ease: 'power2.inOut' }, 0.18)
    .fromTo(heroTitle, { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.26)
    .fromTo(stage, { yPercent: 105 }, { yPercent: 0, duration: 0.2, ease: 'power2.out' }, 0.24)
    .fromTo(cap('pick'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.04 }, 0.38)
    .to(cap('pick'), { opacity: 0, y: -16, duration: 0.03 }, 0.51)
    .fromTo(strokes, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.3 }, 0.4)
    .fromTo($$('.scan', root), { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.14, ease: 'power1.out', stagger: 0.0055 }, 0.4)
    .fromTo(cap('hood'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.04 }, 0.55)
    .to(cap('hood'), { opacity: 0, y: -16, duration: 0.03 }, 0.71)
    .fromTo(name, { opacity: 0 }, { opacity: 1, duration: 0.02 }, 0.57)
    .fromTo(len, { n: 0 }, { n: full.length, duration: 0.13, onUpdate: () => { nameText.textContent = full.slice(0, Math.round(len.n)); } }, 0.58)
    .to(front, { xPercent: 0, duration: 0.18, ease: 'power2.inOut' }, 0.74)
    .to(back, { xPercent: 0, duration: 0.18, ease: 'power2.inOut' }, 0.74)
    .fromTo(q('[data-split-cta]'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.06 }, 0.9)
    // Al cerrarse las mitades, los titulares cambian y el personaje se queda al frente.
    .fromTo($$('[data-t="a"]', root), { opacity: 1, y: 0 }, { opacity: 0, y: -14, duration: 0.06 }, 0.08)
    .fromTo($$('[data-t="b"]', root), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.06 }, 0.8)
    .to({}, { duration: 0.06 }, 0.94);
  if (reduced) { tl.progress(1); return; }
  nameText.textContent = '';
  const pins = parseFloat(root.dataset.splitPin || '3') || 3;
  const header = $('.site-header');
  ScrollTrigger.create({
    trigger: root, pin: true, start: 'top top', end: () => `+=${Math.round(pins * innerHeight)}`,
    scrub: true, animation: tl, anticipatePin: 1, invalidateOnRefresh: true,
    // El logo queda sobre la mitad crema (aunque se abra), así que la cabecera se mantiene en modo "hero".
    // Mientras la portada se abre, la cabecera se esconde por completo (entre 6 % y 96 % del recorrido)
    onUpdate: (self) => {
      if (self.progress > 0.01 && intro && intro.progress() < 1) { intro.progress(1); tl.progress(self.progress); }
      if (header) { header.dataset.header = 'hero'; header.classList.toggle('is-tucked', self.progress > 0.06 && self.progress < 0.96); }
    },
    onLeave: () => header?.classList.remove('is-tucked'),
    onLeaveBack: () => { if (header) { header.dataset.header = 'hero'; header.classList.remove('is-tucked'); } },
  });
}

/* ---------- Degradado de la cabecera: solo se enciende cuando hay un titular bajo ella ---------- */
function headerFade() {
  const header = $('.site-header');
  if (!header) return;
  const heads = $$('h1, h2, .title, [data-t], .cs-h, .closing__t').filter((e) => !header.contains(e));
  // Las letras del titular se desvanecen al acercarse al borde superior (máscara propia del titular),
  // así que funciona igual sobre cualquier fondo: no hay capa de color sobre la cabecera.
  const FADE_TOP = 112, FADE_LEN = 70;
  const masked = new Set<HTMLElement>();
  let n = 0;
  gsap.ticker.add(() => {
    if (++n % 2) return;
    // En reposo arriba (portada, inicio de cada página) los titulares no se tocan: evita parpadeos en la animación de entrada
    if (scrollY < 40) { masked.forEach((e) => { e.style.webkitMaskImage = ''; e.style.maskImage = ''; }); masked.clear(); return; }
    for (const e of heads) {
      const r = e.getBoundingClientRect();
      const inZone = r.height > 0 && r.top < FADE_TOP && r.bottom > 0;
      if (inZone) {
        const cut = FADE_TOP - r.top; // posición (en coordenadas del titular) donde ya se ve completo
        const m = `linear-gradient(to bottom, transparent ${cut - FADE_LEN}px, #000 ${cut}px)`;
        e.style.webkitMaskImage = m; e.style.maskImage = m; masked.add(e);
      } else if (masked.has(e)) {
        e.style.webkitMaskImage = ''; e.style.maskImage = ''; masked.delete(e);
      }
    }
  });

  // Contraste: el color del logo y del menú se decide por el fondo REAL que tienen debajo
  // (p. ej. la tarjeta crema de la presentación), no solo por la sección.
  const bgLum = (x: number, y: number): number | null => {
    for (const el of document.elementsFromPoint(x, y)) {
      if (header.contains(el)) continue;
      for (let n: Element | null = el; n && n !== document.documentElement; n = n.parentElement) {
        const m = getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
        if (m && (m.length < 4 || Number(m[3]) > 0.85)) return (0.299 * +m[0] + 0.587 * +m[1] + 0.114 * +m[2]) / 255;
      }
      return null;
    }
    return null;
  };
  const apply = (target: Element | null, x: number, y: number) => {
    if (!target) return;
    const l = bgLum(x, y);
    (target as HTMLElement).dataset.ink = l === null ? '' : l > 0.62 ? 'dark' : l < 0.3 ? 'light' : '';
  };
  let frame = 0;
  gsap.ticker.add(() => {
    if (++frame % 4) return;
    if (header.classList.contains('is-tucked')) return;
    const brand = $('.brand', header);
    $$('.head-right nav, .head-clock', header).forEach((el) => { const r = el.getBoundingClientRect(); apply(el, r.left + r.width / 2, r.top + r.height / 2); });
    // El degradado de la cabecera toma el color de la superficie que tiene debajo (crema sobre tarjetas claras, oscuro sobre fondos oscuros)
    const ink = ($('.head-right nav', header) as HTMLElement | null)?.dataset.ink;
    header.dataset.fade = header.dataset.header === 'hero' ? '' : ink === 'dark' ? 'cream' : ink === 'light' ? 'dark' : '';
    if (brand) { const r = brand.getBoundingClientRect(); apply(brand, r.left + r.width * 0.7, r.top + r.height / 2); }
  });
}

/* ---------- Cabecera por sección, riel de capítulos y navegación activa ---------- */
function chapters() {
  const header = $('.site-header');
  const railItems = $$('[data-rail-item]');
  const navLinks = $$('.head-right nav a');
  // Se mide en cada scroll qué sección está bajo la cabecera (incluyendo el espacio del pin),
  // en lugar de depender de eventos: así el color del menú nunca se desincroniza.
  const secs = $$('[data-chapter]').map((el) => ({ box: (el.closest('.pin-spacer') as HTMLElement | null) ?? el, idx: Number(el.dataset.chapter), mode: el.dataset.header }));
  const update = () => {
    let cur: (typeof secs)[number] | null = null;
    for (const s of secs) { const r = s.box.getBoundingClientRect(); if (r.top <= 80 && r.bottom > 80) cur = s; }
    if (!cur) return;
    const c = cur;
    $('.skip')?.classList.toggle('is-hidden', c.idx === 5 || c.idx === 3);
    $('.rail')?.classList.toggle('is-hidden', c.idx === 3); // la presentación va sola, sin riel ni botón encima
    railItems.forEach((li, k) => li.classList.toggle('is-on', k === c.idx));
    if ($('#two-sides')) navLinks.forEach((a, k) => a.classList.toggle('is-active', k === (c.idx === 0 ? 0 : c.idx === 5 ? 2 : 1)));
    if (header && c.mode) header.dataset.header = c.mode;
  };
  gsap.ticker.add(update);
  ScrollTrigger.addEventListener('refresh', update);
  update();
}

/* ---------- Fábrica: una prensa aplasta cada caja y se abre en tarjeta ---------- */
function factoryPress(section: HTMLElement, track: HTMLElement) {
  const crates = $$('[data-crate]', section);
  const press = $('[data-press]', section) as HTMLElement | null;
  const rod = $('[data-press-rod]', section) as HTMLElement | null;
  const plate = $('[data-press-plate]', section) as HTMLElement | null;
  const belt = $('.belt', section) as HTMLElement | null;
  const beam = $('.press__beam', section) as HTMLElement | null;
  const shipped = $('[data-shipped]', section);
  if (!crates.length || !press || !rod || !plate) return;
  const smooth = (k: number) => k * k * (3 - 2 * k);
  let centers: number[] = [];
  let hitY = 14;
  const measure = () => {
    centers = crates.map((c) => (c as HTMLElement).offsetLeft + (c as HTMLElement).offsetWidth / 2);
    const pr = press.getBoundingClientRect();
    const cr = crates[0].getBoundingClientRect();
    hitY = Math.max(10, cr.top - pr.bottom - plate.offsetHeight + 2);
  };
  measure();
  addEventListener('resize', measure);

  let lastOpened = -1;
  const update = () => {
    const tx = Number(gsap.getProperty(track, 'x')) || 0;
    const px = innerWidth / 2;
    let minD = Infinity, opened = 0;
    for (let i = 0; i < crates.length; i++) {
      const c = crates[i] as HTMLElement;
      const d = (centers[i] ?? 0) + tx - px;
      const e = smooth(gsap.utils.clamp(0, 1, (20 - d) / 56));
      const box = c.firstElementChild as HTMLElement, card = c.lastElementChild as HTMLElement;
      box.style.opacity = String(gsap.utils.clamp(0, 1, 1 - e * 1.8));
      const cardIn = gsap.utils.clamp(0, 1, (e - 0.2) / 0.65);
      card.style.opacity = String(cardIn);
      card.style.setProperty('--cy', `${(1 - cardIn) * 14}px`);
      card.style.setProperty('--cs', String(0.96 + cardIn * 0.04));
      if (e > 0.5) opened++;
      if (Math.abs(d) < minD) minD = Math.abs(d);
    }
    const drop = smooth(1 - gsap.utils.clamp(0, 1, (minD - 4) / 76));
    const y = 3 + drop * (hitY - 3);
    rod.style.transform = `scaleY(${y / 64})`;
    plate.style.transform = `translate3d(0,${y}px,0)`;
    press.style.setProperty('--rot', `${-tx * 0.8}deg`);
    const bx = `${tx}px`;
    belt?.style.setProperty('--bx', bx);
    beam?.style.setProperty('--bx', bx);
    if (shipped && opened !== lastOpened) { lastOpened = opened; shipped.textContent = String(opened).padStart(2, '0'); }
  };
  update();
  return update;
}

/* ---------- Tiras horizontales (scroll vertical -> lateral, con pin) ---------- */
function strips() {
  if (reduced) return;
  $$('[data-strip]').forEach((section) => {
    const track = $('[data-track]', section) as HTMLElement | null;
    if (!track) return;
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const span = () => Math.round(dist() * (innerWidth <= 760 ? 1.55 : 1.15));
    const isFactory = section.id === 'the-factory';
    const pressUpdate = isFactory ? factoryPress(section as HTMLElement, track) : undefined;
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      onUpdate: pressUpdate,
      scrollTrigger: { trigger: section, pin: true, start: 'top top', end: () => `+=${span()}`, scrub: 0.25, anticipatePin: 1, invalidateOnRefresh: true },
    });
    // Parallax: cada capa de fondo se mueve a su propia velocidad mientras la cinta avanza.
    const range = { trigger: section, start: 'top top', end: () => `+=${span()}`, scrub: 0.25, invalidateOnRefresh: true };
    $$('[data-par]', section).forEach((layer) => {
      const k = Number(layer.dataset.par) || 0.3;
      gsap.to(layer, { x: () => -dist() * k, ease: 'none', scrollTrigger: range });
    });
  });
}

/* ---------- Páginas de caso: aparición, barras, contador y parallax de capturas ---------- */
function caseFx() {
  if (!$('.cs-hero') || reduced) return;
  const csHint = $('.cs-hint');
  if (csHint) gsap.fromTo(csHint, { opacity: 1, y: 0 }, { opacity: 0, y: 12, ease: 'none', scrollTrigger: { trigger: '.cs-hero', start: 'top -20', end: 'top -140', scrub: true } });
  const reveals = $$('[data-reveal]');
  gsap.set(reveals, { opacity: 0, y: 30 });
  ScrollTrigger.batch(reveals, { start: 'top 90%', once: true, onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }) });
  $$('.cs-bar i').forEach((i) => gsap.fromTo(i, { scaleX: 0 }, { scaleX: 1, duration: 1.2, scrollTrigger: { trigger: i, start: 'top 92%', once: true } }));
  $$('[data-countup]').forEach((el) => {
    const end = parseInt(el.textContent || '0', 10), o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true }, onUpdate: () => { el.textContent = String(Math.round(o.v)); } });
  });
  $$('.cs-frame').forEach((f) => {
    const img = $<HTMLImageElement>('img', f), view = $('.cs-frame__view', f);
    if (!img || !view) return;
    const go = () => {
      const dy = img.offsetHeight - view.offsetHeight;
      if (dy > 0) gsap.fromTo(img, { y: 0 }, { y: -dy, ease: 'none', scrollTrigger: { trigger: f, start: 'top 75%', end: 'bottom 25%', scrub: true } });
      ScrollTrigger.refresh();
    };
    if (img.complete) go(); else img.addEventListener('load', go);
  });
}

/* ---------- Cierre: se anima mientras la sección sube por la pantalla (sin fijarla), con el scroll exacto ---------- */
function closingFx() {
  const scene = $('.closing__scene');
  if (!scene || reduced) return;
  const l = $('.closing__l', scene), r = $('.closing__r', scene);
  if (!l || !r) return;
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  const from = (sel: string, vars: gsap.TweenVars, at: number) => {
    const t = $$(sel, scene);
    if (t.length) tl.from(t, vars, at);
  };
  // Secuencia y tiempos del ticker:
  tl.from(l, { xPercent: -100, duration: 0.6, ease: 'power2.out' }, 0)           // las mitades entran
    .from(r, { xPercent: 100, duration: 0.6, ease: 'power2.out' }, 0);
  from('.closing__miner', { yPercent: 100, duration: 0.45, ease: 'power2.out' }, 0.3);   // sube el personaje
  from('.closing__miner .hoodie__stroke', { drawSVG: '0%', duration: 0.4 }, 0.5);        // se dibuja su contorno
  from('.closing__miner .scan', { scaleX: 0, transformOrigin: '0% 50%', duration: 0.3, stagger: 0.004 }, 0.5);
  from('.closing__t > span', { yPercent: 110, duration: 0.2, stagger: 0.05 }, 0.6);      // titulares línea a línea
  from('.closing__vs', { scale: 0.4, opacity: 0, duration: 0.15 }, 0.75);                // pill FRONT + BACK
  from('.closing__l .pill, .chip-mail', { y: 30, opacity: 0, duration: 0.15 }, 0.85);    // botón y correo
  // Una sola pantalla de recorrido: de "arriba de la sección en el borde inferior" a "arriba de la sección en el borde superior"
  ScrollTrigger.create({ trigger: scene, start: 'top bottom', end: 'top 8%', scrub: true, animation: tl, invalidateOnRefresh: true });
  // el pie entra una sola vez al llegar
  const foot = $$('.site-footer .foot-grid > *');
  if (foot.length) {
    gsap.from(foot, { y: 24, opacity: 0, duration: 0.8, stagger: 0.1, scrollTrigger: { trigger: '.site-footer', start: 'top 88%', once: true } });
  }
}

/* ---------- Escena de la balanza (ilustrativa): camión → peso en el tablero LED → captura en la PC → sale ---------- */
function weighScene() {
  const root = $('[data-weigh]');
  if (!root) return;
  const g = (k: string) => $(`[data-w="${k}"]`, root) as unknown as SVGElement;
  const truck = g('truck'), idle = g('idle'), led = g('led'), ledv = g('ledv'), pcv = g('pcv'), btn = g('btn'), btnr = g('btnr'), pcok = g('pcok'), pclot = g('pclot');
  const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const reset = () => {
    gsap.set(truck, { x: -760 });
    gsap.set(idle, { opacity: 1 }); gsap.set(led, { opacity: 0 });
    gsap.set([pcok, pclot], { opacity: 0 }); gsap.set(btn, { opacity: 1, scale: 1, svgOrigin: '114 282' }); gsap.set(btnr, { fill: '#ffb547' });
    pcv.textContent = '— kg';
  };
  reset();
  if (reduced) { gsap.set(truck, { x: 0 }); gsap.set(idle, { opacity: 0 }); gsap.set(led, { opacity: 1 }); ledv.textContent = '38 540'; pcv.textContent = '38 540 kg'; gsap.set([pcok, pclot], { opacity: 1 }); return; }
  let tl: gsap.core.Timeline | null = null;
  let visible = false;
  const cycle = () => {
    const target = Math.round((28000 + Math.random() * 14000) / 10) * 10;
    const w = { v: 0 };
    reset();
    tl = gsap.timeline({ onComplete: () => { gsap.delayedCall(1.2, () => { cycle(); if (!visible) tl?.pause(); }); } });
    tl.to(truck, { x: 0, duration: 2.6, ease: 'power2.out' })
      .set(idle, { opacity: 0 }).set(led, { opacity: 1 })
      .to(w, { v: target * 1.04, duration: 1.4, ease: 'power1.out', onUpdate: () => { const t = fmt(w.v); ledv.textContent = t; pcv.textContent = t + ' kg'; } })
      .to(w, { v: target, duration: 0.9, ease: 'sine.inOut', onUpdate: () => { const t = fmt(w.v); ledv.textContent = t; pcv.textContent = t + ' kg'; } })
      .to(btn, { scale: 0.92, duration: 0.14, yoyo: true, repeat: 1, ease: 'power1.inOut' }, '+=0.5')
      .to(btnr, { fill: '#6fae4e', duration: 0.2 }, '<')
      .to(led, { opacity: 0.25, duration: 0.09, yoyo: true, repeat: 3 }, '<')
      .to(pcok, { opacity: 1, duration: 0.3 })
      .to(pclot, { opacity: 1, duration: 0.4 }, '+=0.1')
      .to(truck, { x: 980, duration: 2, ease: 'power2.in' }, '+=1.6')
      .set(led, { opacity: 0 }, '-=1.6').set(idle, { opacity: 1 }, '<')
      .to([pcok, pclot], { opacity: 0, duration: 0.4 }, '-=0.6')
      .call(() => { pcv.textContent = '— kg'; gsap.set(btnr, { fill: '#ffb547' }); }, [], '-=0.2');
  };
  cycle(); tl?.pause();
  ScrollTrigger.create({ trigger: root, start: 'top 85%', end: 'bottom 10%', onToggle: (s) => { visible = s.isActive; if (s.isActive) tl?.play(); else tl?.pause(); } });
}

/* ---------- Flujo del lote (ilustrativo): balanza → ticket → humedad → laboratorio → liquidación → pago y chancado ---------- */
function flowScene() {
  const root = $('[data-flow]');
  if (!root) return;
  const q = (k: string) => $(`[data-f="${k}"]`, root) as HTMLElement;
  const steps = ['bal', 'tic', 'hum', 'lab', 'liq'].map(q);
  const lot = q('lot'), lot2 = q('lot2'), fill = q('fill'), gauge = q('gauge'), pag = q('pag'), cha = q('cha');
  const allOn = [...steps, pag, cha];
  const card = (el: Element) => $('.fs__card', el) as HTMLElement;
  const x = (i: number) => `${((i + 0.5) / 6) * 100}%`;
  const reset = () => {
    allOn.forEach((e) => e.classList.remove('is-on'));
    gsap.set(allOn.map(card), { opacity: 0, y: 14 });
    gsap.set(fill, { scaleX: 0 }); gsap.set(gauge, { scaleX: 0 });
    gsap.set([lot, lot2], { opacity: 0, y: 0, left: x(0) });
  };
  const on = (el: HTMLElement) => { el.classList.add('is-on'); gsap.to(card(el), { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }); };
  reset();
  if (reduced) { allOn.forEach((e) => { e.classList.add('is-on'); gsap.set(card(e), { opacity: 1, y: 0 }); }); gsap.set(fill, { scaleX: 1 }); gsap.set(gauge, { scaleX: 0.41 }); return; }
  let tl: gsap.core.Timeline | null = null;
  let visible = false;
  const cycle = () => {
    reset();
    tl = gsap.timeline({ onComplete: () => { gsap.delayedCall(0.6, () => { cycle(); if (!visible) tl?.pause(); }); } });
    tl.set(lot, { opacity: 1, left: x(0) }).call(() => on(steps[0])).to({}, { duration: 1.2 });
    for (let i = 1; i < 5; i++) {
      tl.to(lot, { left: x(i), duration: 0.9, ease: 'power2.inOut' }).to(fill, { scaleX: i / 5, duration: 0.9, ease: 'power2.inOut' }, '<')
        .call(() => on(steps[i]));
      if (i === 2) tl.to(gauge, { scaleX: 0.41, duration: 0.9, ease: 'power2.out' }, '<0.2');
      tl.to({}, { duration: 1.1 });
    }
    // liquidación → pago y chancado a la vez
    tl.to(lot, { left: x(5), duration: 0.9, ease: 'power2.inOut' }).to(fill, { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, '<')
      .set(lot2, { opacity: 1, left: x(5), y: 0 })
      .call(() => { on(pag); const dy = (cha.querySelector('.fs__node') as HTMLElement).getBoundingClientRect().top - (pag.querySelector('.fs__node') as HTMLElement).getBoundingClientRect().top; gsap.to(lot2, { y: dy, duration: 0.8, ease: 'power2.inOut' }); gsap.delayedCall(0.7, () => on(cha)); })
      .to({}, { duration: 3 })
      .to([lot, lot2], { opacity: 0, duration: 0.5 });
  };
  cycle(); tl?.pause();
  ScrollTrigger.create({ trigger: root, start: 'top 85%', end: 'bottom 10%', onToggle: (s) => { visible = s.isActive; if (s.isActive) tl?.play(); else tl?.pause(); } });
}

/* ---------- Escena en tres actos (ilustrativa): pruebas → liquidador negocia y emite el ticket → pago ---------- */
function storyScene() {
  const root = $('[data-story]');
  if (!root) return;
  const svg = $('svg', root) as unknown as SVGElement;
  const s1 = (k: string) => $(`[data-s="${k}"]`, root) as unknown as SVGElement;
  const sa = (k: string) => $$(`[data-s="${k}"]`, root) as unknown as SVGElement[];
  const vap = sa('vap')[0]?.children ? Array.from(s1('vap').children) : [];
  const bub = Array.from(s1('bub').children);
  const chips = [s1('c1'), s1('c2'), s1('c3')], bs = [s1('b1'), s1('b2'), s1('b3')];
  const liq = s1('liq'), glow = s1('glow'), melt = s1('melt'), tk = s1('tk'), pwait = s1('pwait'), pok = s1('pok'), coins = sa('co');
  const reset = () => {
    gsap.set(svg, { opacity: 1 });
    gsap.set([...chips, ...bs, glow, melt, tk, ...coins, pok], { opacity: 0 });
    gsap.set(vap, { opacity: 0, y: 0 }); gsap.set(bub, { opacity: 0, y: 0 });
    gsap.set(liq, { y: 0 }); gsap.set(tk, { x: 470, y: 292 }); gsap.set(coins, { x: 0, y: 0 });
    gsap.set(pwait, { opacity: 1 }); gsap.set(pok, { opacity: 0, scale: 0, svgOrigin: '840 208' });
  };
  reset();
  if (reduced) { gsap.set([...chips, pok], { opacity: 1 }); gsap.set(pok, { scale: 1 }); gsap.set(pwait, { opacity: 0 }); gsap.set(liq, { y: -52 }); gsap.set(tk, { opacity: 1, x: 566, y: 292 }); return; }
  let tl: gsap.core.Timeline | null = null;
  let visible = false;
  const cycle = () => {
    reset();
    tl = gsap.timeline({ onComplete: () => { gsap.delayedCall(0.5, () => { cycle(); if (!visible) tl?.pause(); }); } });
    // 1 · pruebas
    tl.to(vap, { opacity: 1, y: -9, duration: 0.7, stagger: 0.18, repeat: 2, yoyo: true, ease: 'sine.inOut' })
      .to(chips[0], { opacity: 1, duration: 0.4 })
      .to(liq, { y: -52, duration: 1.6, ease: 'power1.inOut' }, '+=0.2')
      .to(bub, { opacity: 1, y: -10, duration: 0.5, stagger: 0.15, repeat: 3, yoyo: true }, '<0.3')
      .to(chips[1], { opacity: 1, duration: 0.4 })
      .to(melt, { opacity: 1, duration: 0.3 }, '+=0.2')
      .to(glow, { opacity: 0.75, duration: 0.5, repeat: 3, yoyo: true, ease: 'sine.inOut' }, '<')
      .to(chips[2], { opacity: 1, duration: 0.4 })
      // 2 · liquidador y minero
      .to(bs[0], { opacity: 1, duration: 0.35 }, '+=0.6').to(bs[0], { opacity: 0, duration: 0.3 }, '+=1.5')
      .to(bs[1], { opacity: 1, duration: 0.35 }).to(bs[1], { opacity: 0, duration: 0.3 }, '+=1.4')
      .to(bs[2], { opacity: 1, duration: 0.35 })
      .set(tk, { opacity: 1 }, '+=0.2')
      .to(tk, { x: 566, y: 286, duration: 1.1, ease: 'power2.inOut' })
      .to(bs[2], { opacity: 0, duration: 0.3 }, '+=0.3')
      // 3 · pago
      .set(coins, { opacity: 1 }, '+=0.2')
      .to(coins, { x: 320, duration: 1.3, ease: 'none', stagger: 0.18 })
      .to(coins, { y: -190, duration: 0.65, ease: 'power2.out', stagger: 0.18 }, '<')
      .to(coins, { y: -114, duration: 0.65, ease: 'power2.in', stagger: 0.18 }, '<0.65')
      .to(coins, { opacity: 0, duration: 0.15 })
      .to(pwait, { opacity: 0, duration: 0.2 }, '<')
      .to(pok, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, '<')
      .to({}, { duration: 2.2 })
      .to(svg, { opacity: 0, duration: 0.5 });
  };
  cycle(); tl?.pause();
  ScrollTrigger.create({ trigger: root, start: 'top 85%', end: 'bottom 10%', onToggle: (s) => { visible = s.isActive; if (s.isActive) tl?.play(); else tl?.pause(); } });
}

/* ---------- Orden de compra (ilustrativo): necesidad → proveedor y precios → orden emitida ---------- */
function purchaseScene() {
  const root = $('[data-po]');
  if (!root) return;
  const q = (k: string) => $(`[data-p="${k}"]`, root) as HTMLElement;
  const rows = [0, 1, 2].map((i) => q(`r${i}`)), pus = [0, 1, 2].map((i) => q(`pu${i}`)), sts = [0, 1, 2].map((i) => q(`st${i}`));
  const steps = [q('s1'), q('s2'), q('s3')];
  const prov = q('prov'), tot = q('tot'), go = q('go'), doc = q('doc'), stamp = q('stamp'), empty = q('empty'), cnt = q('cnt');
  const NAME = 'Proveedor de ejemplo S.A.C.';
  const setStep = (n: number) => steps.forEach((s, i) => s.classList.toggle('is-on', i === n));
  const reset = () => {
    setStep(0); prov.textContent = '—'; cnt.textContent = '0';
    gsap.set(root, { opacity: 1 }); gsap.set(rows, { opacity: 0, y: 10 }); gsap.set([...pus, ...sts], { opacity: 0 });
    gsap.set(tot, { opacity: 0 }); gsap.set(go, { opacity: 0.35, scale: 1 }); gsap.set(doc, { opacity: 0, y: 26 }); gsap.set(stamp, { opacity: 0, scale: 1.7 }); gsap.set(empty, { display: 'block', opacity: 1 });
  };
  reset();
  if (reduced) { setStep(2); prov.textContent = NAME; cnt.textContent = '1'; gsap.set([...rows, ...pus, ...sts, tot, go, doc, stamp], { opacity: 1, y: 0, scale: 1 }); gsap.set(stamp, { scale: 1 }); gsap.set(empty, { display: 'none' }); return; }
  let tl: gsap.core.Timeline | null = null;
  let visible = false;
  const cycle = () => {
    reset();
    const typing = { n: 0 };
    tl = gsap.timeline({ onComplete: () => { gsap.delayedCall(0.5, () => { cycle(); if (!visible) tl?.pause(); }); } });
    tl.to(rows, { opacity: 1, y: 0, duration: 0.45, stagger: 0.5 }, 0.5)
      .call(() => setStep(1), [], '+=0.9')
      .to(typing, { n: NAME.length, duration: 1.3, ease: 'none', onUpdate: () => { prov.textContent = NAME.slice(0, Math.round(typing.n)); } })
      .to([...pus, ...sts], { opacity: 1, duration: 0.4, stagger: 0.12 }, '+=0.1')
      .to(tot, { opacity: 1, duration: 0.5 }, '+=0.2')
      .call(() => setStep(2), [], '+=1.0')
      .to(go, { opacity: 1, duration: 0.3 })
      .to(go, { scale: 0.93, duration: 0.14, yoyo: true, repeat: 1 }, '+=0.3')
      .set(empty, { display: 'none' })
      .to(doc, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' })
      .to(stamp, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2.2)' }, '+=0.3')
      .call(() => { cnt.textContent = '1'; })
      .to({}, { duration: 2.6 })
      .to(root, { opacity: 0, duration: 0.5 });
  };
  cycle(); tl?.pause();
  ScrollTrigger.create({ trigger: root, start: 'top 85%', end: 'bottom 10%', onToggle: (s) => { visible = s.isActive; if (s.isActive) tl?.play(); else tl?.pause(); } });
}

/* ---------- Generador de oficios (ilustrativo): subir → leer y extraer → revisar → generar → carpeta de salidas ---------- */
function docsScene() {
  const root = $('[data-docs]');
  if (!root) return;
  const d = (k: string) => $(`[data-d="${k}"]`, root) as HTMLElement;
  const step = d('step'), drop = d('drop'), read = d('read'), bar = d('bar'), rt = d('rt'), fields = d('fields'), go = d('go'), cnt = d('cnt'), paper = d('paper'), r1 = d('r1');
  const chips = [d('f1'), d('f2'), d('f3')], fl = [0, 1, 2, 3, 4].map((i) => d(`fl${i}`)), outs = [d('o1'), d('o2'), d('o3')];
  const reset = () => {
    drop.style.display = ''; drop.classList.remove('is-over');
    read.style.display = 'none'; fields.style.display = 'none'; go.style.display = 'none';
    r1.classList.remove('is-pulse'); fl.forEach((f) => f.classList.remove('is-edit'));
    step.textContent = '1 · Selecciona las resoluciones'; rt.textContent = 'Leyendo documentos…'; cnt.textContent = '0';
    gsap.set(chips, { opacity: 0, x: -160, y: -50 }); gsap.set(fl, { opacity: 0, y: 8 }); gsap.set(outs, { opacity: 0, x: 18 });
    gsap.set(paper, { opacity: 0, y: 24 }); gsap.set(bar, { scaleX: 0 }); gsap.set(go, { scale: 1 }); gsap.set(root, { opacity: 1 });
  };
  reset();
  if (reduced) { drop.style.display = 'none'; fields.style.display = 'grid'; go.style.display = 'block'; gsap.set(fl, { opacity: 1, y: 0 }); gsap.set(outs, { opacity: 1, x: 0 }); gsap.set(paper, { opacity: 1, y: 0 }); gsap.set(chips, { opacity: 0 }); cnt.textContent = '3'; step.textContent = '4 · Oficios listos'; return; }
  let tl: gsap.core.Timeline | null = null;
  let visible = false;
  const cycle = () => {
    reset();
    tl = gsap.timeline({ onComplete: () => { gsap.delayedCall(0.5, () => { cycle(); if (!visible) tl?.pause(); }); } });
    // 1 · se arrastran los documentos a la zona de carga
    tl.call(() => drop.classList.add('is-over'), [], 0.6)
      .to(chips, { opacity: 1, x: 0, y: 0, duration: 0.8, stagger: 0.3, ease: 'power3.out' })
      .call(() => drop.classList.remove('is-over'), [], '+=0.3')
      // 2 · lectura y extracción de datos
      .call(() => { step.textContent = '2 · Leyendo y extrayendo los datos'; drop.style.display = 'none'; read.style.display = 'grid'; }, [], '+=0.4')
      .to(bar, { scaleX: 1, duration: 1.6, ease: 'power1.inOut' })
      .call(() => { rt.textContent = 'Datos detectados'; fields.style.display = 'grid'; })
      .to(fl, { opacity: 1, y: 0, duration: 0.35, stagger: 0.25 })
      .call(() => { step.textContent = '3 · Revisa y corrige en pantalla'; fl[1].classList.add('is-edit'); }, [], '+=0.3')
      .call(() => { fl[1].classList.remove('is-edit'); r1.classList.add('is-pulse'); go.style.display = 'block'; }, [], '+=1.1')
      // 3 · se genera
      .to(go, { scale: 0.94, duration: 0.14, yoyo: true, repeat: 1 }, '+=0.9')
      .call(() => { step.textContent = '4 · Oficios listos'; r1.classList.remove('is-pulse'); })
      .to(paper, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '+=0.2')
      .to(outs, { opacity: 1, x: 0, duration: 0.45, stagger: 0.4, ease: 'power2.out', onStart: () => { let n = 0; const t = setInterval(() => { n++; cnt.textContent = String(Math.min(n, 3)); if (n >= 3) clearInterval(t); }, 420); } }, '+=0.1')
      .to({}, { duration: 2.6 })
      .to(root, { opacity: 0, duration: 0.5 });
  };
  cycle(); tl?.pause();
  ScrollTrigger.create({ trigger: root, start: 'top 85%', end: 'bottom 10%', onToggle: (s) => { visible = s.isActive; if (s.isActive) tl?.play(); else tl?.pause(); } });
}

/* ---------- Página de trabajos: filtros de la calle ---------- */
function workPage() {
  const grid = $('[data-wk-grid]');
  if (!grid) return;
  const cells = $$('.wk__cell', grid);
  const count = $('[data-wk-count]');
  const chips = $$<HTMLButtonElement>('[data-filter]');
  const apply = (key: string) => {
    chips.forEach((c) => c.classList.toggle('is-on', c.dataset.filter === key));
    const show = cells.filter((c) => key === 'all' || c.dataset.cat === key);
    cells.forEach((c) => { if (!show.includes(c)) c.classList.add('is-hide'); });
    show.forEach((c) => c.classList.remove('is-hide'));
    if (count) count.textContent = String(show.length);
    if (!reduced) gsap.fromTo(show, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, overwrite: 'auto' });
    ScrollTrigger.refresh();
  };
  chips.forEach((c) => c.addEventListener('click', () => apply(c.dataset.filter || 'all')));
}

/* ---------- Página de contacto: misión → primera línea del mensaje, terminal en vivo, envío por correo ---------- */
function contactPage() {
  const form = $<HTMLFormElement>('[data-ct-form]');
  if (!form) return;
  const msg = form.elements.namedItem('mensaje') as HTMLTextAreaElement;
  const note = $('[data-ct-note]');
  const live = $$('[data-live]');
  const sync = () => live.forEach((s) => { const el = form.elements.namedItem(s.dataset.live || '') as HTMLInputElement | null; s.textContent = (el?.value || '').replace(/\s*\n\s*/g, ' ').slice(0, 90); });
  form.addEventListener('input', sync);
  let lastLine = '';
  const choose = (card: HTMLElement) => {
    $$('.ct-card').forEach((c) => c.classList.toggle('is-on', c === card));
    $$('.ct-card__sel').forEach((s) => (s.textContent = 'Elegir'));
    const sel = $('.ct-card__sel', card); if (sel) sel.textContent = 'Elegida ✓';
    const line = `Hola, me interesa un proyecto de ${(card.dataset.title || '').toLowerCase()}.`;
    msg.value = msg.value && lastLine && msg.value.startsWith(lastLine) ? line + msg.value.slice(lastLine.length) : line + (msg.value ? '\n' + msg.value : '\n');
    lastLine = line; sync();
    if (!reduced) gsap.to(window, { scrollTo: { y: '#ct-form', offsetY: 0 }, duration: 1.1, ease: 'power3.inOut' }); else $('#ct-form')?.scrollIntoView();
  };
  $$('.ct-card').forEach((c) => c.addEventListener('click', () => choose(c)));
  const pre = new URLSearchParams(location.search).get('mision');
  if (pre) { const c = $(`.ct-card[data-mission="${pre}"]`); if (c) { $$('.ct-card').forEach((x) => x.classList.toggle('is-on', x === c)); const line = `Hola, me interesa un proyecto de ${(c.dataset.title || '').toLowerCase()}.`; msg.value = line + '\n'; lastLine = line; sync(); } }
  // Envío directo al servicio de contacto (límite por visitante, señuelo anti-bots y token de un solo uso en el servidor)
  const isStaticHost = location.hostname.endsWith('github.io');
  let token = '';
  const getToken = async () => { if (isStaticHost) return; try { const r = await fetch('/api/contact/token', { cache: 'no-store', signal: AbortSignal.timeout(4000) }); token = r.ok ? (await r.json()).token : ''; } catch { token = ''; } };
  getToken();
  const say = (txt: string, err = false) => { if (note) { note.textContent = txt; note.classList.toggle('is-err', err); } };
  const sendStatic = async (n: string, c: string, m: string, web: string) => {
    if (web) { say('¡Listo! Tu mensaje llegó. Te respondo pronto.'); form.reset(); lastLine = ''; sync(); return; }
    const now = Date.now(), key = 'lp_ct_rate';
    let log: number[] = [];
    try {
      log = (JSON.parse(localStorage.getItem(key) || '[]') as number[]).filter((t) => now - t < 600_000);
      if (log.length && now - log[log.length - 1] < 10_000) { say('Espera unos segundos antes de enviar otro mensaje.', true); return; }
      if (log.length >= 5) { say('Ya enviaste varios mensajes. Si es urgente, escríbeme por WhatsApp o a ' + form.dataset.to + '.', true); return; }
    } catch {}
    const to = form.dataset.to || '';
    const fs = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
      method: 'POST',
      signal: AbortSignal.timeout(60000),
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        Nombre: n,
        Correo: c,
        Mensaje: m,
        _subject: `Nuevo proyecto · ${n}`,
        _replyto: c,
        _template: 'box',
        _honey: web,
        _captcha: 'false',
      }),
    });
    const fj = await fs.json().catch(() => ({} as Record<string, unknown>));
    if (!fs.ok || fj.success === false || fj.success === 'false') {
      const rawMsg = typeof fj.message === 'string' ? fj.message : '';
      const msgTxt = rawMsg.toLowerCase().includes('activ')
        ? `Revisa ${to} (y spam) para activar el formulario por única vez.`
        : '';
      if (msgTxt) { say(msgTxt, true); return; }
      throw new Error(rawMsg || 'static_fail');
    }
    try { localStorage.setItem(key, JSON.stringify([...log, now])); } catch {}
    say('¡Listo! Tu mensaje llegó. Te respondo pronto.');
    form.reset(); lastLine = ''; sync();
  };
  const MENSAJES: Record<string, string> = { nombre: 'Escribe tu nombre.', correo: 'Revisa tu correo: no parece válido.', mensaje: 'El mensaje es muy corto.' };
  const btn = form.querySelector('button[type=submit]') as HTMLButtonElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const val = (k: string) => (form.elements.namedItem(k) as HTMLInputElement).value.trim();
    const n = val('nombre'), c = val('correo'), m = msg.value.trim(), web = val('web');
    if (n.length < 2 || !c.includes('@') || !c.includes('.') || m.length < 10) { say('Completa tu nombre, un correo válido y un mensaje de al menos 10 caracteres.', true); return; }
    btn.disabled = true; say('Enviando…');
    try {
      if (isStaticHost) { await sendStatic(n, c, m, web); return; }
      if (!token) await getToken();
      const r = await fetch('/api/contact', { method: 'POST', signal: AbortSignal.timeout(8000), headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre: n, correo: c, mensaje: m, web, token }) });
      const j = await r.json().catch(() => ({} as Record<string, string>));
      if (r.ok) { say('¡Listo! Tu mensaje llegó. Te respondo pronto.'); form.reset(); lastLine = ''; sync(); }
      else if (r.status === 429) say(j.error === 'muy_seguido' ? 'Espera unos segundos antes de enviar otro mensaje.' : 'Ya enviaste varios mensajes. Si es urgente, escríbeme por WhatsApp o a ' + form.dataset.to + '.', true);
      else if (r.status === 400 && j.error === 'rapido') say('Un momento… vuelve a pulsar enviar en unos segundos.', true);
      else if (r.status === 400) say(MENSAJES[j.error] ?? 'Revisa los datos e inténtalo de nuevo.', true);
      else await sendStatic(n, c, m, web);
    } catch {
      try { await sendStatic(n, c, m, web); }
      catch { say('No se pudo enviar directo ahora; escríbeme a ' + form.dataset.to + ' o por WhatsApp.', true); }
    }
    finally { btn.disabled = false; getToken(); }
  });
  sync();
}

/* ---------- Presentación: una pantalla completa y negra que se detiene un momento (sin asomar la sección siguiente) ---------- */
function playerPin() {
  const sec = $('.player__screen');
  if (!sec || reduced) return;
  gsap.matchMedia().add('(min-width: 901px) and (min-height: 560px)', () => {
    const root = $('#under-the-hood')!;
    // Sin tramo fijo (pin): la pantalla se desplaza con el scroll y las animaciones siguen al scroll mientras entra,
    // así nunca hay una pausa "pegada". Terminan justo cuando la pantalla queda alineada arriba.
    const counters = $$('[data-count-up]', root).map((el) => {
      if (!el.dataset.orig) el.dataset.orig = el.textContent || '';
      const m = /^(\D*)([\d,]+)(.*)$/.exec(el.dataset.orig);
      return m && !(parseInt(m[2].replace(/,/g, ""), 10) >= 1900 && parseInt(m[2].replace(/,/g, ""), 10) <= 2100) ? { el, pre: m[1], post: m[3], end: parseInt(m[2].replace(/,/g, ''), 10), o: { v: 0 } } : null;
    }).filter(Boolean) as { el: HTMLElement; pre: string; post: string; end: number; o: { v: number } }[];
    const bal = $('[data-balance]', root);
    const texts = $$('.card-player .lead2, .card-player > p:not(.role), .card-player .stats, .card-player .balance', root);
    const art = $('.player__art', root);
    const tl = gsap.timeline({ defaults: { ease: 'none' } });
    tl.fromTo(texts, { opacity: 0.12, y: 18 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.07 }, 0.02);
    counters.forEach((c) => tl.to(c.o, { v: c.end, duration: 0.8, ease: 'power1.out', onUpdate: () => { c.el.textContent = c.pre + Math.round(c.o.v) + c.post; } }, 0.1));
    if (bal) tl.fromTo(bal, { left: '4%' }, { left: '50%', duration: 0.58, ease: 'power1.out' }, 0.4);
    if (art) tl.fromTo(art, { y: 26, scale: 0.97 }, { y: -8, scale: 1.02, duration: 1, transformOrigin: '50% 100%' }, 0);
    const run = ScrollTrigger.create({ trigger: sec, start: 'top 70%', end: 'top 5%', scrub: true, animation: tl, invalidateOnRefresh: true });
    return () => { run.kill(); tl.kill(); };
  });
}

/* ---------- Teléfonos en 3D: se inclinan con el mouse y giran al desplazarse ---------- */
function phones3d() {
  if (reduced) return;
  if (!touch) {
    $$('[data-tilt]').forEach((box) => {
      const targets = $$('[data-tilt-t]', box);
      targets.forEach((t) => gsap.set(t, { rotateY: Number(t.dataset.baseY) || 0, rotateX: Number(t.dataset.baseX) || 0, transformPerspective: 1500 }));
      const move = (e: PointerEvent) => {
        const r = box.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width - 0.5) * 2, ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        targets.forEach((t) => gsap.to(t, { rotateY: (Number(t.dataset.baseY) || 0) + nx * 16, rotateX: (Number(t.dataset.baseX) || 0) - ny * 10, duration: 0.7, ease: 'power3.out', overwrite: 'auto' }));
      };
      const leave = () => targets.forEach((t) => gsap.to(t, { rotateY: Number(t.dataset.baseY) || 0, rotateX: Number(t.dataset.baseX) || 0, duration: 1, ease: 'power3.out', overwrite: 'auto' }));
      box.addEventListener('pointermove', move as EventListener); box.addEventListener('pointerleave', leave);
    });
  }
  // Al llegar a la sección, cada teléfono gira de lado hacia el frente (ida y vuelta)
  $$('.cs-screens__ph').forEach((ph, i) => {
    gsap.fromTo(ph, { rotateY: i ? -22 : 22, y: 60, transformPerspective: 1600 }, { rotateY: i ? -7 : 7, y: 0, ease: 'none', scrollTrigger: { trigger: ph, start: 'top 95%', end: 'center 55%', scrub: true } });
  });
}

/* ---------- Reflejo de luz en las vitrinas: una luz fija que recorre TODAS a la vez según su posición (ida y vuelta) ---------- */
function shine() {
  const wins = $$('.shop').map((shop) => ({ shop, win: $('.shop__window', shop) as HTMLElement | null, last: NaN })).filter((w) => w.win);
  if (!wins.length || reduced) return;
  gsap.ticker.add(() => {
    const vw = innerWidth;
    for (const w of wins) {
      const r = w.shop.getBoundingClientRect();
      if (r.right < -40 || r.left > vw + 40) continue;
      // posición de la luz (fija en pantalla) dentro de la vitrina: 0 = borde izquierdo, 1 = borde derecho
      // la luz se repite con el ritmo de la calle: todas las vitrinas muestran el reflejo a la vez (el salto ocurre con la banda fuera de la vitrina)
      const raw = (vw * 0.55 - r.left) / r.width;
      const p = ((((raw + 0.2) % 1.4) + 1.4) % 1.4) - 0.2;
      const sx = Math.round((p / 0.24 - 0.5) * 1000) / 10;
      if (sx !== w.last) { w.last = sx; w.win!.style.setProperty('--sx', sx + '%'); }
    }
  });
}

/* ---------- Las farolas se encienden (parpadeo) al llegar a la calle ---------- */
function lamps() {
  const street = $('#the-street');
  if (!street) return;
  ScrollTrigger.create({ trigger: street, start: 'top 60%', once: true, onEnter: () => street.classList.add('is-lit') });
}

/* ---------- Under the hood ---------- */
function player() {
  const root = $('#under-the-hood');
  if (!root || reduced) return;
  const stage = $('.player__stage', root)!;
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: stage, start: 'top 80%', end: 'center 20%', scrub: true } })
    .fromTo($$('.hoodie__stroke', root), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.7 }, 0.2)
    .fromTo($$('.scan', root), { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.35, ease: 'power1.out', stagger: 0.012 }, 0.25);
  // La luz se enciende con parpadeo al llegar (y se apaga al volver arriba)
  const light = $('[data-player-light]', root);
  if (light) {
    gsap.set(light, { opacity: 0, scaleY: 0.5 });
    const ignite = gsap.timeline({ paused: true })
      .to(light, { opacity: 0.9, duration: 0.14, ease: 'none' }, 0)
      .to(light, { opacity: 0.08, duration: 0.12, ease: 'none' }, 0.14)
      .to(light, { opacity: 1, duration: 0.14, ease: 'none' }, 0.26)
      .to(light, { opacity: 0.3, duration: 0.16, ease: 'none' }, 0.42)
      .to(light, { opacity: 0.7, duration: 0.14, ease: 'none' }, 0.58)
      .to(light, { opacity: 1, duration: 0.3, ease: 'none' }, 0.72)
      .to(light, { scaleY: 1, duration: 1.8, ease: 'power2.out' }, 0.1);
    ScrollTrigger.create({ trigger: stage, start: 'top 60%', onEnter: () => ignite.timeScale(1).play(), onLeaveBack: () => ignite.timeScale(2.5).reverse() });
  }
  // En pantallas grandes (donde la sección se fija) el marcador y los contadores van atados al scroll: ver playerPin().
  // En pantallas pequeñas, sin fijar, se disparan una vez al llegar.
  gsap.matchMedia().add('(max-width: 900px), (max-height: 559px)', () => {
    const bal = $('[data-balance]', root);
    if (bal) gsap.fromTo(bal, { left: '4%' }, { left: '50%', duration: 1.8, ease: 'elastic.out(1, 0.45)', scrollTrigger: { trigger: bal, start: 'top 92%', once: true } });
    $$('[data-count-up]', root).forEach((el) => {
      const m = /^(\D*)([\d,]+)(.*)$/.exec(el.textContent || '');
      if (!m || (parseInt(m[2].replace(/,/g, ""), 10) >= 1900 && parseInt(m[2].replace(/,/g, ""), 10) <= 2100)) return; // los años no cuentan
      const end = parseInt(m[2].replace(/,/g, ''), 10), o = { v: 0 };
      gsap.to(o, { v: end, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true }, onUpdate: () => { el.textContent = m[1] + Math.round(o.v) + m[3]; } });
    });
  });
}

/* ---------- Missions ---------- */
function missions() {
  const root = $('#missions');
  if (!root) return;
  const items = $$('[data-board-item]', root), panels = $$('[data-board-panel]', root);
  let cur = 0;
  const select = (i: number) => {
    if (i === cur || !panels[i]) return;
    cur = i;
    items.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    panels.forEach((p, k) => { p.hidden = k !== i; });
    if (!reduced) gsap.fromTo(panels[i].children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.04, overwrite: true });
  };
  items.forEach((b, i) => {
    b.addEventListener('click', () => select(i));
    b.addEventListener('focus', () => select(i));
    if (!touch) b.addEventListener('mouseenter', () => select(i));
  });
  // la misión elegida pre-rellena el formulario
  $$<HTMLAnchorElement>('[data-mission]', root).forEach((a) => a.addEventListener('click', () => {
    const f = $<HTMLInputElement>('[data-mission-field]');
    if (f) f.value = a.dataset.mission || '';
  }));
}

const intro = heroIntro();
loader(() => {}, () => { if (window.scrollY > 10) intro?.progress(1); else intro?.play(); });
veil();
// Desplazamiento suave con inercia (suavizado 1.1 s; en táctil queda nativo)
if (!reduced && !touch && $('#smooth-wrapper')) ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.1, smoothTouch: 0, normalizeScroll: false, ignoreMobileResize: true });
shine(); phones3d(); weighScene(); flowScene(); storyScene(); docsScene(); purchaseScene(); playerPin(); workPage(); contactPage(); headerFade(); chrome(); cursor(); split(intro); strips(); player(); missions(); chapters(); lamps(); caseFx(); closingFx();addEventListener('load', () => ScrollTrigger.refresh());
