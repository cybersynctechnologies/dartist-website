const KEY = 'dartist-launch-seen';
const box = document.querySelector('[data-popup]');
const since = Date.now() - Date.parse(box.dataset.at);
const test = /[?&]launched/.test(location.search);
let seen = false;
try { seen = Boolean(localStorage.getItem(KEY)); } catch { /* storage blocked */ }
const due = since >= 0 && since < Number(box.dataset.days) * 864e5 && !seen;

if ((due || test) && !document.documentElement.classList.contains('locked')) {
  setTimeout(() => {
    box.showModal();
    if (!test) try { localStorage.setItem(KEY, '1'); } catch { /* storage blocked */ }
    if (document.documentElement.classList.contains('motion')) sparkle(box.querySelector('canvas'));
  }, 500);
  box.querySelector('[data-close]').addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
}

/** Four-pointed sparkles and confetti for a few seconds. */
function sparkle(canvas) {
  const c = canvas.getContext('2d');
  const scale = Math.min(devicePixelRatio, 2);
  const w = innerWidth;
  const h = innerHeight;
  canvas.width = w * scale;
  canvas.height = h * scale;
  c.scale(scale, scale);
  const colours = ['#ffffff', '#ff3b4e', '#c6d9fb', '#ffffff', '#c8102e'];
  const between = (a, b) => a + Math.random() * (b - a);
  const bits = Array.from({ length: Math.min(220, 90 + w / 9) }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const burst = i % 3 > 0;
    return {
      x: burst ? w / 2 - side * w * 0.5 : between(0, w), y: burst ? h * 0.8 : between(-h * 0.7, 0),
      vx: burst ? side * between(0.15, 1) * Math.min(w, 1500) * 0.75 : between(-30, 30), vy: burst ? -between(0.5, 1.15) * h : between(60, 160),
      size: between(5, 13), turn: between(0, 6), spin: between(-5, 5), star: i % 4 !== 0, colour: colours[i % colours.length], blink: between(3, 9),
    };
  });
  const end = 5;
  let from;
  let last;
  requestAnimationFrame(function frame(now) {
    from ??= now;
    const t = (now - from) / 1000;
    const dt = Math.min(0.04, (now - (last ?? now)) / 1000);
    last = now;
    c.clearRect(0, 0, w, h);
    if (t > end || !box.open) return;
    for (const b of bits) {
      b.vy += h * 0.75 * dt;
      b.vx *= 1 - 1.1 * dt;
      b.vy = Math.min(b.vy, 190);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.turn += b.spin * dt;
      c.save();
      c.translate(b.x, b.y);
      c.rotate(b.turn);
      c.globalAlpha = Math.min(1, end - t) * (b.star ? 0.55 + 0.45 * Math.sin(t * b.blink + b.size) : 1);
      c.fillStyle = b.colour;
      if (b.star) {
        const s = b.size * 1.5;
        c.beginPath();
        c.moveTo(0, -s);
        for (const [x, y] of [[s, 0], [0, s], [-s, 0], [0, -s]]) c.quadraticCurveTo(0, 0, x, y);
        c.fill();
      } else c.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
      c.restore();
    }
    requestAnimationFrame(frame);
  });
}
