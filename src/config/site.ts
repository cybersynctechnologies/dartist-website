/**
 * The one file to edit when real links and files arrive.
 * Change a value, run `npm run build`, upload dist/.
 */
/** Public preview build (`npm run build:pages`): no phone number, and the form says nothing is sent. */
const publicPreview = Boolean(process.env.PAGES_PREVIEW);

export const site = {
  publicPreview,

  name: 'D’Artist',

  /**
   * true  = for review: search engines are blocked and the form sends nothing if submitUrl is empty.
   * false = for going live. The build stops if a required value is still missing,
   *         so the site can't go live with a form that sends nowhere.
   */
  previewMode: true,

  /** Launch day: midnight US Eastern. Used by the countdown page and the "Just launched" note on the home page. */
  launch: {
    at: '2027-01-01T00:00:00-05:00',
    label: 'January 1',
    /** How many days the home page says "Just launched". */
    noteDays: 14,
  },

  contact: {
    /** Shown on the contact page, legal page and footer. Hidden while empty. */
    email: '',
    /** Country code and number, digits only. Set WHATSAPP_NUMBER in .env, so it stays out of the repo. */
    whatsapp: publicPreview ? '' : (import.meta.env.WHATSAPP_NUMBER ?? ''),
  },

  video: {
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
    /** URL that receives each lead as a JSON POST. See README for the fields. */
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

if (!site.previewMode) {
  const missing = [
    !site.contact.whatsapp && 'WHATSAPP_NUMBER in .env',
    site.video.src === '/video/intro.mp4' && 'video.src',
    !site.form.submitUrl && 'form.submitUrl',
    site.calendar.provider !== 'request' && !site.calendar.url && 'calendar',
  ].filter(Boolean);
  if (missing.length) {
    throw new Error(`src/config/site.ts is missing: ${missing.join(', ')}`);
  }
}
