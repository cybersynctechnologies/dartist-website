const SRC = 'https://assets.calendly.com/assets/external/widget.js';

const load = () => new Promise((resolve, reject) => {
  if (window.Calendly) return resolve();
  const s = document.createElement('script');
  s.src = SRC;
  s.async = true;
  s.onload = resolve;
  s.onerror = () => reject(new Error('Calendly did not load'));
  document.head.append(s);
});

export async function mount(el, { url, lead, onBooked }) {
  await load();
  addEventListener('message', (e) => {
    if (e.origin === 'https://calendly.com' && e.data?.event === 'calendly.event_scheduled') onBooked();
  });
  window.Calendly.initInlineWidget({
    url,
    parentElement: el,
    prefill: { name: lead.name, email: lead.email },
    utm: { utmContent: `video-${lead.video.percent}` },
  });
}
