/* SCU Whole Health — configuration.
   Edit this file to change settings without touching the app code. */

window.SCU_CONFIG = {
  appName: 'SCU Whole Health',
  org: 'Southern California University of Health Sciences',

  // Public URL used for the "open on your phone" QR code. Leave blank to use the current page.
  siteUrl: 'https://scu-whole-health.netlify.app/',

  study: {
    title: 'Vicarious massage',
    status: 'In development. Not yet submitted for IRB review.',

    // Set after SCU IRB approval, e.g. 'SCU-IRB-2027-014'. Shown to participants.
    irbProtocol: '',

    // KEY 1 of 2. Anonymous submissions also require the Netlify environment variables
    // STUDY_COLLECTION_ENABLED=true and IRB_PROTOCOL_ID=<protocol>. Both keys must be on.
    collectionEnabled: false,

    // 10-minute SCU Ayurvedic massage film. YouTube, Vimeo or a direct .mp4 link.
    // Leave blank to show the in-production placeholder.
    videoUrl: '',

    // Optional matched control film. When set, sessions alternate between the two
    // films (randomized crossover) as described in the reviewer brief.
    controlVideoUrl: '',

    durationSec: 600,
    followupDays: 14,
    consentVersion: 'draft-2026-12'
  },

  care: {
    name: 'SCU Health University Health Center',
    address: '16200 Amber Valley Drive, Whittier, CA 90604',
    phone: '(562) 582-8562',
    hours: 'Monday to Saturday, 8 am to 5 pm',
    appointmentUrl: 'https://scuhealth.org/contact/',
    servicesUrl: 'https://scuhealth.org/services/',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=16200+Amber+Valley+Drive+Whittier+CA+90604'
  },

  reviewer: {
    demoName: 'Zia',
    // In reviewer mode the 10-minute film plays in this many seconds.
    fastForwardSec: 30
  }
};
