/** Sends the lead. To use a different service, change only this file. */
export async function submitLead(url, lead) {
  if (!url) {
    // Preview only: a live build can't have an empty URL (see config/site.ts).
    await new Promise((r) => setTimeout(r, 400));
    return { preview: true };
  }
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lead),
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`Form endpoint returned ${res.status}`);
  return {};
}
