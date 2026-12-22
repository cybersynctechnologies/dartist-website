/** For CyberFunnels or any other booking page that can be shown in a frame. */
export function mount(el, { url }) {
  const f = document.createElement('iframe');
  f.src = url;
  f.title = 'Pick a time for your call';
  el.append(f);
}
