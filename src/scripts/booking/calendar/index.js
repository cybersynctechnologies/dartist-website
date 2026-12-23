/**
 * Every calendar is one function: mount(el, { url, timeZone, times, lead, onBooked, sendTime }).
 * To add a tool, write a file like calendly.js, add it here and set
 * calendar.provider in src/config/site.ts.
 */
const providers = {
  request: () => import('./request.js'),
  calendly: () => import('./calendly.js'),
  iframe: () => import('./iframe.js'),
};

export async function mountCalendar(provider, el, options) {
  const { mount } = await providers[provider]();
  return mount(el, options);
}
