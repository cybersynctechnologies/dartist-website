/**
 * Tracks how much of the video was actually watched.
 * Uses the browser's own record of played parts, so replaying the same bit
 * or jumping ahead does not raise the number.
 */
const KEY = 'dartist-video';

export function trackVideo(video, onChange) {
  let saved = { percent: 0, seconds: 0 };
  try { saved = { ...saved, ...JSON.parse(sessionStorage.getItem(KEY)) }; } catch { /* storage blocked */ }

  const read = () => {
    let seconds = 0;
    for (let i = 0; i < video.played.length; i++) seconds += video.played.end(i) - video.played.start(i);
    let percent = video.duration ? Math.round((seconds / video.duration) * 100) : 0;
    if (percent >= 98) percent = 100;
    // Keep the best result if the visitor reloads the page.
    if (percent >= saved.percent) saved = { percent, seconds: Math.round(seconds) };
    return { ...saved, duration: Math.round(video.duration) || 0 };
  };
  const update = () => {
    const r = read();
    try { sessionStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* storage blocked */ }
    onChange?.(r);
  };
  ['timeupdate', 'pause', 'ended'].forEach((e) => video.addEventListener(e, update));
  return read;
}
