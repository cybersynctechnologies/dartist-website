import { trackVideo } from './video.js';
import { submitLead } from './submit.js';
import { mountCalendar } from './calendar/index.js';

const root = document.querySelector('[data-booking]');
const $ = (n) => root.querySelector(`[data-${n}]`);
const settings = JSON.parse(root.dataset.settings);
const video = $('video');
const form = $('form');
const play = $('play');
const options = $('options');
const choices = [...root.querySelectorAll('[data-choose]')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function goTo(section) {
  const top = section.getBoundingClientRect().top + scrollY - 90;
  if (window.lenis) window.lenis.scrollTo(top, { force: true });
  else scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
  section.querySelector('h2')?.focus({ preventScroll: true });
}

/* video: both options stay locked until enough of it has been watched */
let unlocked = false;
let videoFailed = false;
const watched = video ? trackVideo(video, ({ percent }) => showProgress(percent)) : () => ({ percent: 0, seconds: 0, duration: 0 });

function showProgress(percent) {
  if (unlocked) return;
  const p = Math.min(100, Math.round((percent / settings.unlockPercent) * 100));
  options.style.setProperty('--p', p / 100);
  root.querySelectorAll('[data-pct]').forEach((e) => { e.textContent = `${p}%`; });
  if (p >= 100) unlock();
}
function unlock() {
  unlocked = true;
  options.style.setProperty('--p', 1);
  options.removeAttribute('data-locked');
  $('title').textContent = 'How do you want to talk?';
  $('status').textContent = !video ? 'Choose one.' : videoFailed ? 'The video didn’t load, so you can go straight on.' : 'Thanks for watching. Choose one.';
  choices.forEach((c) => c.removeAttribute('aria-disabled'));
}
if (video) {
  play.addEventListener('click', () => video.play());
  video.addEventListener('play', () => { play.hidden = true; });
  video.addEventListener('ended', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    if (unlocked) goTo(options);
    else $('status').textContent = 'You skipped some parts. Watch those to open the options.';
  });
  // Never trap a visitor behind a video that can't play.
  video.addEventListener('error', () => { videoFailed = true; unlock(); });
  if (video.error) { videoFailed = true; unlock(); }
  showProgress(watched().percent);
} else unlock();

/* choice */
let choice = null;
choices.forEach((c) => c.addEventListener('click', () => {
  if (!unlocked) {
    $('status').textContent = 'Watch the video first. Then this opens.';
    goTo(root.querySelector('.bk-top'));
    video.play().catch(() => { play.hidden = false; });
    return;
  }
  video?.pause();
  choice = c.dataset.choose;
  choices.forEach((o) => o.setAttribute('aria-pressed', String(o === c)));
  $('submit-label').textContent = submitLabel();
  $('time').hidden = true;
  $('booked').hidden = true;
  if (sent) proceed(sent);
  else { $('details').hidden = false; goTo($('details')); }
}));
const submitLabel = () => (choice === 'whatsapp' ? 'Continue to WhatsApp' : 'Continue to the calendar');

/* form */
const valid = (i) => {
  const v = i.value.trim();
  if (!i.required) return true;
  if (i.name === 'phone') return v.replace(/\D/g, '').length >= 10;
  if (i.name === 'email') return /^\S+@\S+\.\S+$/.test(v);
  return v.length > 0;
};
const check = (i) => {
  const ok = valid(i);
  i.setAttribute('aria-invalid', String(!ok));
  const err = document.getElementById(`${i.name}-e`);
  if (err) err.textContent = ok ? '' : i.dataset.msg;
  return ok;
};
const inputs = [...form.querySelectorAll('input')];
inputs.forEach((i) => i.addEventListener('input', () => { if (i.getAttribute('aria-invalid') === 'true') check(i); }));

const buildLead = () => ({
  ...Object.fromEntries(inputs.map((i) => [i.name, i.value.trim()])),
  choice,
  video: watched(),
  page: location.href,
  submittedAt: new Date().toISOString(),
});

let sent = null; // the lead, once sent, so switching options doesn't ask again
let busy = false;
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy || !unlocked) return;
  const bad = inputs.filter((i) => !check(i));
  if (bad.length) { bad[0].focus(); return; }

  busy = true;
  const btn = form.querySelector('[type=submit]');
  btn.disabled = true;
  $('submit-label').textContent = 'Sending…';
  $('fail').hidden = true;
  const lead = buildLead();
  try {
    await submitLead(settings.submitUrl, lead);
    proceed(lead);
  } catch {
    $('fail').hidden = false;
  }
  busy = false;
  btn.disabled = false;
  $('submit-label').textContent = submitLabel();
});
$('anyway').addEventListener('click', () => proceed(buildLead()));

function proceed(lead) {
  sent = lead;
  $('details').hidden = true;
  if (choice === 'whatsapp') openWhatsApp(lead); else openCalendar(lead);
}

function finish(title, text, whatsapp) {
  const box = $('booked');
  box.querySelector('h2').textContent = title;
  box.querySelector('p').textContent = text;
  $('wa').hidden = !whatsapp;
  if (whatsapp) $('wa').href = whatsapp;
  $('time').hidden = true;
  box.hidden = false;
  goTo(box);
}

function openWhatsApp(lead) {
  if (!settings.whatsapp) { finish('Say hi to Ali', 'This is a preview. On the finished site, this opens WhatsApp with a short message ready.'); return; }
  const text = `Hi Ali, I’m ${lead.name} from ${lead.business}. ${video ? 'I watched your video and I’d like to talk.' : 'I’d like to talk.'}`;
  finish('Say hi to Ali', 'WhatsApp opens with a short message ready. Press send and Ali will reply there.', `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(text)}`);
}

let calendarReady = false;
async function openCalendar(lead) {
  $('time').hidden = false;
  $('thanks').textContent = `Thanks, ${lead.name}. Choose what works for you.`;
  const box = $('calendar');
  if (!calendarReady) {
    calendarReady = true;
    try {
      await mountCalendar(settings.calendar.provider, box, {
        ...settings.calendar,
        lead,
        onBooked,
        sendTime: (time) => submitLead(settings.submitUrl, { ...lead, requestedTime: time }),
      });
    } catch {
      calendarReady = false;
      box.innerHTML = '<p class="bk-fail">The calendar didn’t load. Refresh the page to try again.</p>';
      if (settings.calendar.url) {
        box.append(Object.assign(document.createElement('a'), { href: settings.calendar.url, textContent: 'Open the calendar in a new tab', target: '_blank', rel: 'noopener', className: 'link' }));
      }
    }
  }
  goTo($('time'));
}
function onBooked(request) {
  if (settings.viaWhatsApp && request) {
    const about = [`Business: ${sent.business}, ${sent.location}`, `Phone: ${sent.phone}`, `Email: ${sent.email}`, sent.website && `Website: ${sent.website}`].filter(Boolean).join('\n');
    const text = `Hi Ali, I’m ${sent.name}. I’d like a call on ${request}.\n\n${about}`;
    finish('One last step', `Send your request to Ali on WhatsApp: ${request}. The message is ready. He’ll confirm the time there.`, `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(text)}`);
  } else if (settings.preview) finish('Preview only', 'No call was booked. On the finished site, Ali gets this request and confirms by email.');
  else if (request) finish('Request received', `You asked for ${request}. Ali will confirm by email.`);
  else finish('You’re booked', 'Ali will look you up before the call. Check your email for the details.');
}
