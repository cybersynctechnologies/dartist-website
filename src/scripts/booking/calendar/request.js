/**
 * Our own picker: the visitor asks for a time, Ali confirms it by email.
 * Times are set in one zone (calendar.timeZone) and shown in the zone the visitor picks.
 */
import { US_ZONES, shortName, clock, dayKey, zoneName, deviceZone, otherZones, moment } from './zones.js';

const DAYS = 10;

/** Every open time on the next weekdays, as exact moments. */
function openTimes(times, zone) {
  const [y, m, d] = dayKey(new Date(), zone).split('-').map(Number);
  const slots = [];
  for (let i = 1, days = 0; days < DAYS; i++) {
    const day = new Date(Date.UTC(y, m - 1, d + i));
    if (day.getUTCDay() % 6 === 0) continue;
    days++;
    times.forEach((t) => {
      const [h, min] = t.split(':').map(Number);
      slots.push(moment(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), h * 60 + min, zone));
    });
  }
  return slots;
}

function zoneOptions(selected) {
  const now = new Date();
  const mine = deviceZone();
  const option = (z, label) => `<option value="${z}"${z === selected ? ' selected' : ''}>${label} (${shortName(now, z)})</option>`;
  const group = (label, zones) => (zones.length ? `<optgroup label="${label}">${zones.join('')}</optgroup>` : '');
  const others = otherZones();
  const extra = [...new Set([mine, selected])].filter((z) => z && !US_ZONES.some(([id]) => id === z));
  const byRegion = Object.groupBy ? Object.groupBy(others, (z) => z.split('/')[0]) : others.reduce((all, z) => { (all[z.split('/')[0]] ??= []).push(z); return all; }, {});
  return group('United States', US_ZONES.map(([z, label]) => option(z, label)))
    + group('Your device', extra.map((z) => option(z, zoneName(z))))
    + Object.entries(byRegion).map(([region, zones]) => group(region, zones.filter((z) => !extra.includes(z)).map((z) => option(z, zoneName(z))))).join('');
}

export function mount(el, { onBooked, sendTime, timeZone, times }) {
  const slots = openTimes(times, timeZone);
  const mine = deviceZone();
  let zone = timeZone;
  let picked = { day: '', slot: null };

  el.innerHTML = `<form class="rq">
    <div class="rq-zone"><label for="zone">Time zone</label>
      <div class="rq-select"><select id="zone" name="zone" aria-describedby="zone-now">${zoneOptions(zone)}</select><svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 7.5 5 5 5-5"/></svg></div>
      <p id="zone-now" aria-live="polite"></p>
      <button class="link rq-mine" type="button" hidden></button></div>
    <fieldset><legend>Day</legend><div class="rq-days"></div></fieldset>
    <fieldset><legend>Time <span></span></legend><div class="rq-times"></div></fieldset>
    <div class="rq-end"><button class="btn btn-red" type="submit"><span>Ask for this time</span></button><p class="rq-sum" aria-live="polite"></p><p class="err" role="alert"></p></div>
  </form>`;
  const form = el.firstElementChild;
  const $ = (s) => form.querySelector(s);
  const err = $('.err');
  const btn = $('[type=submit]');
  const useMine = $('.rq-mine');

  const fmt = (d, o) => d.toLocaleDateString('en-US', { timeZone: zone, ...o });
  const longDay = (d) => fmt(d, { weekday: 'long', month: 'long', day: 'numeric' });
  const summary = (d) => `${longDay(d)} at ${clock(d, zone)} ${shortName(d, zone)}`;

  function draw() {
    const days = new Map();
    slots.forEach((s) => { const k = dayKey(s, zone); days.set(k, [...(days.get(k) ?? []), s]); });
    const shown = days.get(picked.day) ?? days.values().next().value;

    $('.rq-days').innerHTML = [...days].map(([k, [s]]) => `<label><input type="radio" name="day" value="${k}"${k === picked.day ? ' checked' : ''}><span>${fmt(s, { weekday: 'short' })}<b>${fmt(s, { day: 'numeric' })}</b>${fmt(s, { month: 'short' })}</span></label>`).join('');
    $('.rq-times').innerHTML = shown.map((s) => `<label><input type="radio" name="time" value="${s.toISOString()}"${picked.slot && +s === +picked.slot ? ' checked' : ''}><span>${clock(s, zone)}</span></label>`).join('');
    form.querySelector('legend span').textContent = `(${shortName(shown[0], zone)})`;
    note();
  }
  function note() {
    $('#zone-now').textContent = `It’s ${clock(new Date(), zone)} there now.`;
    $('.rq-sum').textContent = picked.day && picked.slot ? `${summary(picked.slot)}.` : '';
    useMine.hidden = !mine || mine === zone;
    if (!useMine.hidden) useMine.textContent = `Use my device’s time zone (${zoneName(mine)})`;
  }
  /** Same moment, new clock. */
  function setZone(next) {
    zone = next;
    $('select').value = next;
    if (picked.slot) picked.day = dayKey(picked.slot, zone);
    else picked.day = '';
    draw();
  }

  form.addEventListener('change', ({ target }) => {
    err.textContent = '';
    if (target.name === 'zone') setZone(target.value);
    if (target.name === 'time') {
      picked.slot = new Date(target.value);
      if (picked.day) note();
    }
    if (target.name === 'day') {
      // Keep the same clock time when only the day changes
      const time = picked.slot && clock(picked.slot, zone);
      picked = { day: target.value, slot: slots.find((s) => dayKey(s, zone) === target.value && clock(s, zone) === time) ?? null };
      draw();
      $('[name=day]:checked').focus({ preventScroll: true });
    }
  });
  useMine.addEventListener('click', () => { setZone(mine); $('select').focus({ preventScroll: true }); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { day, slot } = picked;
    if (!day || !slot) { err.textContent = `Pick a ${day ? 'time' : 'day'} first.`; return; }
    btn.disabled = true;
    try {
      await sendTime({ day: longDay(slot), time: `${clock(slot, zone)} ${shortName(slot, zone)}`, zone, startsAt: slot.toISOString() });
      onBooked(summary(slot));
    } catch {
      err.textContent = 'We couldn’t send your request. Check your connection and try again.';
    }
    btn.disabled = false;
  });
  draw();
}
