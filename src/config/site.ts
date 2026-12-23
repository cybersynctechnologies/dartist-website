/**
 * The one file to edit when real links and files arrive.
 * Change a value, run `npm run build`, upload dist/.
 */
/** Public preview build (`npm run build:pages`): no phone number, and the form says nothing is sent. */
const publicPreview = Boolean(process.env.PAGES_PREVIEW);
/** The real website (`npm run build:live`): locked behind the countdown until launch.at, then it opens by itself. */
const live = Boolean(process.env.LIVE);

export const site = {
  publicPreview,
  live,

  name: 'D’Artist',

  /** For review: search engines are blocked and the form sends nothing if submitUrl is empty. */
  previewMode: !live,

  /** Launch: midnight US Eastern. LAUNCH_AT is only for testing. */
  launch: {
    at: process.env.LAUNCH_AT ?? '2027-01-01T00:00:00-05:00',
    label: 'January 1',
    /** How many days new visitors see the "We just launched" pop-up. */
    popupDays: 7,
  },

  contact: {
    /** Shown on the contact page, legal page and footer. Hidden while empty. */
    email: '',
    /** Country code and number, digits only. Set WHATSAPP_NUMBER in .env, so it stays out of the repo. */
    whatsapp: publicPreview ? '' : (import.meta.env.WHATSAPP_NUMBER ?? ''),
  },

  video: {
    /** Set to true when Ali's real video is in place. Until then the live site leaves the video out. */
    ready: false,
    /** File in public/, or a full https link to an .mp4. */
    src: '/video/intro.mp4',
    poster: '/video/intro.jpg',
    /** Captions file (.vtt). Leave empty if there is none. */
    captions: '',
    lengthLabel: '30 seconds',
    /** WhatsApp and booking stay locked until this % has really been watched. */
    unlockPercent: 90,
  },

  form: {
    /** URL that receives each lead as a JSON POST. See README for the fields. While empty, the live site sends call requests by WhatsApp. */
    submitUrl: '',
  },

  calendar: {
    /**
     * 'request'  = our own picker. The visitor asks for a time and it is sent to form.submitUrl.
     * 'calendly' = Calendly. 'iframe' = CyberFunnels or any other booking page.
     */
    provider: 'request' as 'request' | 'calendly' | 'iframe',
    /** The booking link. Not needed for 'request'. */
    url: '',
    /** For 'request': the time zone selected at first (Eastern switches between EST and EDT by itself). */
    timeZone: 'America/New_York',
    /** For 'request': call times on weekdays, in the time zone above, 24-hour clock. */
    times: ['9:00', '10:30', '12:00', '14:00', '15:30', '17:00'],
  },
};

/** The stand-in video is only ever shown in previews. */
export const showVideo = site.video.ready || site.previewMode;

if (!site.previewMode) {
  const missing = [
    !site.contact.whatsapp && 'WHATSAPP_NUMBER in .env',
    site.calendar.provider !== 'request' && !site.calendar.url && 'calendar',
  ].filter(Boolean);
  if (missing.length) {
    throw new Error(`src/config/site.ts is missing: ${missing.join(', ')}`);
  }
}
