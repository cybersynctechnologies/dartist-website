/** Time zone helpers. The browser knows every zone and its daylight saving dates. */
export const US_ZONES = [
  ['America/New_York', 'Eastern Time'],
  ['America/Chicago', 'Central Time'],
  ['America/Denver', 'Mountain Time'],
  ['America/Phoenix', 'Arizona Time'],
  ['America/Los_Angeles', 'Pacific Time'],
  ['America/Anchorage', 'Alaska Time'],
  ['Pacific/Honolulu', 'Hawaii Time'],
];

const part = (date, zone, options, type) => new Intl.DateTimeFormat('en-US', { timeZone: zone, ...options }).formatToParts(date).find((p) => p.type === type).value;

/** EST or EDT, depending on the date. */
export const shortName = (date, zone) => part(date, zone, { timeZoneName: 'short' }, 'timeZoneName');
export const clock = (date, zone) => date.toLocaleTimeString('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' }).replace(/\s/g, ' ');
export const dayKey = (date, zone) => date.toLocaleDateString('en-CA', { timeZone: zone });

export function zoneName(zone) {
  const us = US_ZONES.find(([id]) => id === zone);
  return us ? us[1] : zone.split('/').pop().replace(/_/g, ' ').replace('Calcutta', 'Kolkata');
}

export function deviceZone() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; }
}

export function otherZones() {
  const all = Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : [];
  return all.filter((z) => z.includes('/') && !z.startsWith('Etc/') && !US_ZONES.some(([id]) => id === z));
}

/** The exact moment when clocks in `zone` show this date and time. */
export function moment(y, m, d, minutes, zone) {
  const wanted = Date.UTC(y, m - 1, d, 0, minutes);
  const shown = (t) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(t)).map((x) => [x.type, Number(x.value)]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  };
  let t = wanted;
  for (let i = 0; i < 2; i++) t += wanted - shown(t);
  return new Date(t);
}
