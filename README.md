# D’Artist website

Agency website plus a separate booking page (`/book/`). Built with [Astro](https://astro.build), GSAP and Lenis. The build is plain HTML, CSS and JavaScript, so it runs on any web host.

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # writes the finished site to dist/
npm run build:pages   # preview for GitHub Pages, in dist-pages/
```

## Before going live

Settings are in **`src/config/site.ts`**: contact email, video file, form URL and calendar. The WhatsApp number goes in a `.env` file as `WHATSAPP_NUMBER=` (country code and number, digits only). Set `video.ready: true` once the real video is in place.

Every build except `build:live` tells search engines not to index the site.

The logo is `src/components/Logo.astro` and `public/favicon.svg` (option 1, chosen 23 December 2026). All its files are in `../logo/option-1/`. Ali should read `src/pages/legal.astro` before launch.

## Booking page

1. **Video.** WhatsApp and booking are visible but locked until `video.unlockPercent` has been watched. `src/scripts/booking/video.js` counts the parts actually played, so skipping ahead doesn’t unlock them. If the video can’t load, they unlock.
2. **Choice and form.** The visitor picks WhatsApp or a call and fills in the short form. It is sent as a JSON POST to `form.submitUrl`:

   ```json
   { "name": "", "business": "", "location": "", "phone": "", "email": "", "website": "", "choice": "whatsapp or call",
     "video": { "percent": 95, "seconds": 114, "duration": 120 }, "page": "", "submittedAt": "" }
   ```

   With the built-in picker, a second POST adds `requestedTime: { day, time, zone, startsAt }` (`startsAt` is the exact moment in UTC). The URL must accept JSON from the site’s domain (CORS). While `submitUrl` is empty nothing is sent anywhere.
3. **WhatsApp** opens the number in `.env` with a short message ready.
4. **Calendar.** `calendar.provider`: `request` is our own picker (Ali confirms by email). It starts in `calendar.timeZone` (US Eastern), visitors can change it, and `calendar.times` sets the open times. `calendly` needs `calendar.url`. `iframe` works for CyberFunnels, Cal.com or any page that can be framed; it can’t detect a finished booking.

The video has to be a file (`.mp4`). `intro.mp4` is a silent stand-in until Ali’s video is ready.

## Launch

`npm run build:live` writes `dist-live/`: the whole website, ready to upload. It launches by itself.

- **Until `launch.at`** (January 1, 2027, midnight US Eastern) every page shows a countdown.
- **At that moment** the site opens and the countdown is gone. For `launch.popupDays` days, each new visitor sees “We just launched” once.
- To check the open site early, add `?launched` to the address. It stays open in that tab.
- The countdown runs in the browser, so someone technical could look behind it. Don’t put secrets on the site.
- While `video.ready` is false, the booking page has no video. While `form.submitUrl` is empty, call requests go to Ali by WhatsApp.

`/logos/` (logo options) and `/launch/` (the countdown on its own) are only in the `build:pages` preview. Delete `src/pages/logos.astro` and `public/logos/` once one is chosen.

## Where things are

| Folder | What |
|---|---|
| `src/config/site.ts` | Links and settings |
| `src/data/` | Services, sample projects, questions |
| `src/pages/` | One file per page |
| `src/components/`, `src/layouts/` | Shared parts |
| `src/scripts/` | Animation and booking code |
| `src/styles/` | Colors, type, layout |

Work shown in `src/data/work.ts` is sample projects. Don’t describe them as D’Artist clients.

Photos: Unsplash License, see `src/assets/photos/CREDITS.md`. Font: Archivo (SIL Open Font License). GSAP: standard no-charge license.
