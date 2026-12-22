/** Our own picker: the visitor asks for a time, Ali confirms it by email. */
const TIMES = ['9:00 AM', '10:30 AM', '12:00 PM', '2:00 PM', '3:30 PM', '5:00 PM'];

function nextWeekdays(count) {
  const days = [];
  const d = new Date();
  while (days.length < count) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() % 6) days.push(new Date(d));
  }
  return days;
}
const fmt = (d, o) => d.toLocaleDateString('en-US', o);

export function mount(el, { onBooked, sendTime }) {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const days = nextWeekdays(10);
  el.innerHTML = `<form class="rq">
    <fieldset><legend>Day</legend><div class="rq-days">${days.map((d) => `<label><input type="radio" name="day" value="${fmt(d, { weekday: 'long', month: 'long', day: 'numeric' })}"><span>${fmt(d, { weekday: 'short' })}<b>${d.getDate()}</b>${fmt(d, { month: 'short' })}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>Time</legend><div class="rq-times">${TIMES.map((t) => `<label><input type="radio" name="time" value="${t}"><span>${t}</span></label>`).join('')}</div></fieldset>
    <div class="rq-end"><button class="btn btn-red" type="submit"><span>Ask for this time</span></button><p>Times are in your time zone (${zone.replace(/_/g, ' ')}).</p><p class="err" role="alert"></p></div>
  </form>`;
  const form = el.firstElementChild;
  const err = form.querySelector('.err');
  const btn = form.querySelector('button');
  form.addEventListener('change', () => { err.textContent = ''; });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { day, time } = Object.fromEntries(new FormData(form));
    if (!day || !time) { err.textContent = `Pick a ${day ? 'time' : 'day'} first.`; return; }
    btn.disabled = true;
    try {
      await sendTime({ day, time, zone });
      onBooked(`${day} at ${time}`);
    } catch {
      err.textContent = 'We couldn’t send your request. Check your connection and try again.';
    }
    btn.disabled = false;
  });
}
