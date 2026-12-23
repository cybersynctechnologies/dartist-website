const box = document.querySelector('[data-countdown]');
const next = box?.querySelector('[data-next]')?.href;

if (box && (next || document.documentElement.classList.contains('locked'))) {
  const at = Date.parse(box.dataset.countdown);
  let timer;
  const tick = () => {
    const left = Math.ceil((at - Date.now()) / 1000);
    if (left <= 0 || /[?&]launched/.test(location.search)) {
      clearInterval(timer);
      if (next) location.replace(next);
      else location.reload(); // the page is no longer locked, so it opens
      return;
    }
    const v = { days: Math.floor(left / 86400), hours: Math.floor(left / 3600) % 24, minutes: Math.floor(left / 60) % 60, seconds: left % 60 };
    for (const k in v) box.querySelector(`[data-u=${k}]`).textContent = String(v[k]).padStart(2, '0');
    box.querySelector('.ln-clock').hidden = false;
  };
  timer = setInterval(tick, 1000);
  tick();
}
