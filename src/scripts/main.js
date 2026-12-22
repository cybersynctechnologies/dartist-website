import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

const motion = document.documentElement.classList.contains('motion');
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* header */
const head = $('[data-head]');
const fab = $('[data-fab]');
let last = 0;
const onScroll = () => {
  const y = scrollY;
  head.classList.toggle('solid', y > 80);
  fab?.classList.toggle('on', y > innerHeight * 0.9);
  if (Math.abs(y - last) > 6) {
    head.classList.toggle('up', y > last && y > 400);
    last = y;
  }
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const menu = $('[data-menu]');
if (menu) {
  $('[data-menu-open]').addEventListener('click', () => menu.showModal());
  $('[data-menu-close]').addEventListener('click', () => menu.close());
  matchMedia('(min-width:801px)').addEventListener('change', () => menu.close());
}

/* hero photos: pause button, and no auto-play when reduced motion is on */
const heroEl = $('[data-hero]');
if (heroEl) {
  const slides = $$('.hs', heroEl);
  const words = $$('.words b', heroEl);
  const btn = $('[data-pause]', heroEl);
  let at = 0;
  let timer = null;
  const next = () => {
    const was = at;
    at = (at + 1) % slides.length;
    [slides, words].forEach((set) => set.forEach((el, i) => { el.classList.toggle('was', i === was); el.classList.toggle('on', i === at); }));
  };
  const set = (run) => {
    clearInterval(timer);
    timer = run ? setInterval(next, 3600) : null;
    btn.toggleAttribute('data-off', !run);
    btn.setAttribute('aria-label', run ? 'Pause the photos' : 'Play the photos');
  };
  btn.addEventListener('click', () => set(!timer));
  set(motion);
}

/* before / after phone */
for (const el of $$('[data-listing]')) {
  const set = (s) => {
    el.dataset.state = s;
    $$('[data-set]', el).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === s)));
  };
  let timer;
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); timer = setTimeout(() => set('after'), 1400); } }, { threshold: 0.6 }).observe(el);
  $$('[data-set]', el).forEach((b) => b.addEventListener('click', () => { clearTimeout(timer); set(b.dataset.set); }));
}

/* slider: arrows and mouse drag; touch uses native scrolling */
for (const root of $$('[data-slider]')) {
  const track = $('.slider', root);
  const step = () => track.children[1].offsetLeft - track.children[0].offsetLeft;
  $$('[data-dir]', root).forEach((b) => b.addEventListener('click', () => track.scrollBy({ left: step() * Number(b.dataset.dir), behavior: motion ? 'smooth' : 'auto' })));
  let from = null;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    from = { x: e.clientX, left: track.scrollLeft };
    track.classList.add('drag');
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', (e) => { if (from) track.scrollLeft = from.left - (e.clientX - from.x); });
  const end = () => {
    if (!from) return;
    const to = Math.round(track.scrollLeft / step()) * step();
    from = null;
    track.scrollTo({ left: to, behavior: motion ? 'smooth' : 'auto' });
    setTimeout(() => track.classList.remove('drag'), 450);
  };
  track.addEventListener('pointerup', end);
  track.addEventListener('pointercancel', end);
}

if (motion) {
  gsap.registerPlugin(ScrollTrigger, SplitText);

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-rise]').forEach((el) => io.observe(el));

  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const lenis = new Lenis({ lerp: 0.12, anchors: { offset: -90 } });
    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    // Stop page scrolling behind any open dialog.
    $$('dialog').forEach((d) => new MutationObserver(() => (d.open ? lenis.stop() : lenis.start())).observe(d, { attributeFilter: ['open'] }));
  }

  document.fonts.ready.then(() => {
    const scrub = (trigger, extra = {}) => ({ trigger, start: 'top top', end: 'bottom bottom', scrub: 0.6, ...extra });

    $$('[data-lines]').forEach((h) => SplitText.create(h, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 1, stagger: 0.09, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 90%', once: true } }),
    }));

    const hero = heroEl;
    if (hero) {
      gsap.from('.hero-word i', { yPercent: 105, duration: 1.1, stagger: 0.05, ease: 'power4.out' });
      gsap.to('.hero-slides', { yPercent: 14, scale: 1.08, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    }

    $$('.st-copy > p').forEach((p) => {
      const s = SplitText.create(p, { type: 'words' });
      gsap.from(s.words, { opacity: 0.16, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 52%', scrub: true } });
    });

    const team = $('.team');
    if (team) {
      const spread = [[-55, -58, -9], [52, -44, 7], [-47, 46, 6], [58, 56, -8]];
      const cards = $$('.t-card:not(.us)', team);
      const tl = gsap.timeline({ scrollTrigger: scrub(team) });
      cards.forEach((c, i) => {
        gsap.set(c, { xPercent: spread[i][0], yPercent: spread[i][1], rotation: spread[i][2] });
        tl.to(c, { xPercent: 0, yPercent: 0, rotation: (i - 1.5) * 3, duration: 1, ease: 'power2.inOut' }, i * 0.08);
      });
      tl.from('.t-card.us', { y: () => innerHeight, rotation: 14, duration: 0.9, ease: 'power3.out' }, 1).to({}, { duration: 0.35 });
    }

    const story = $('.story');
    if (story) {
      gsap.from('.story-panel', { clipPath: 'inset(16% 14% 16% 14% round 28px)', ease: 'none', scrollTrigger: { trigger: story, start: 'top 85%', end: 'top top', scrub: true } });
      gsap.from('.story-copy', { opacity: 0, ease: 'none', scrollTrigger: { trigger: story, start: 'top 45%', end: 'top 5%', scrub: true } });
      gsap.fromTo('.story-bg', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: scrub(story) });
      gsap.timeline({ scrollTrigger: scrub(story, { end: 'bottom 120%' }) })
        .from('.thread .msg', { autoAlpha: 0, y: 46, scale: 0.94, stagger: 0.8, duration: 0.5, ease: 'power2.out' });
    }

    const zoom = $('.zoom');
    if (zoom) {
      const layers = $$('.zoom-layer', zoom);
      const line = $('.zoom-line path');
      const len = line.getTotalLength();
      gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
      const tl = gsap.timeline({ scrollTrigger: scrub(zoom) });
      layers.forEach((l, i) => {
        if (i) tl.fromTo(l, { clipPath: 'inset(50% 50% 50% 50% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1, ease: 'power2.inOut' }, i - 0.6);
        tl.fromTo(l.firstElementChild, { scale: 1.45 }, { scale: 1, duration: 1.4, ease: 'none' }, Math.max(0, i - 0.6));
      });
      tl.to(line, { strokeDashoffset: 0, duration: 1.3, ease: 'power1.inOut' }, layers.length - 0.9);
    }

    $$('.proj .pv-m').forEach((m) => gsap.fromTo(m, { yPercent: 16 }, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('.sv-bg, .st-bg, .cta-photo, .page-photo').forEach((m) => gsap.fromTo(m, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('.sv-ui').forEach((m) => gsap.fromTo(m, { y: 46 }, { y: -26, ease: 'none', scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('.tr-row').forEach((r, i) => {
      const far = () => -(r.scrollWidth - innerWidth);
      gsap.fromTo(r, { x: i ? far : 0 }, { x: i ? 0 : far, ease: 'none', scrollTrigger: { trigger: '.trades', start: 'top bottom', end: 'bottom top', scrub: 0.8, invalidateOnRefresh: true } });
    });
    $$('.collage .photo').forEach((p, i) => gsap.from(p, { y: 160, rotation: i % 2 ? 16 : -16, opacity: 0, duration: 1.1, delay: i * 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.collage', start: 'top 80%' } }));
    $$('.steps li').forEach((p, i) => gsap.from(p, { y: 70, opacity: 0, duration: 0.9, delay: i * 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.steps ol', start: 'top 82%' } }));
    if ($('.slide')) gsap.from('.slide', { x: 180, duration: 1.1, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.slider', start: 'top 85%' } });

    /* photo that follows the cursor on the services list */
    const peek = $('.peek');
    if (peek && matchMedia('(hover:hover)').matches) {
      const x = gsap.quickTo(peek, 'x', { duration: 0.6, ease: 'power3' });
      const y = gsap.quickTo(peek, 'y', { duration: 0.6, ease: 'power3' });
      const list = $('.svc-list');
      list.addEventListener('pointermove', (e) => { x(innerWidth - 520 + (e.clientX - innerWidth / 2) * 0.12); y(e.clientY - 130); });
      list.addEventListener('pointerleave', () => peek.classList.remove('on'));
      $$('[data-peek]').forEach((a, i) => a.addEventListener('pointerenter', () => { peek.classList.add('on'); $$('.photo', peek).forEach((p, j) => p.classList.toggle('on', i === j)); }));
    }
  });
}
