/* ==========================================================================
   CareerBridge BD — owner configuration
   --------------------------------------------------------------------------
   This is the only file a buyer needs to edit to rebrand the theme at runtime.
   Everything else (headers, footer, WhatsApp messages, forms, JSON-LD) reads
   these values through CONFIG.
   ========================================================================== */

const CONFIG = {
  /* ---- Brand -------------------------------------------------------- */
  brandName: 'CareerBridge BD',
  brandTagline: 'Recruitment, done properly.',
  refPrefix: 'CB', // used at the top of every WhatsApp reference ID

  /* ---- WhatsApp & contact ------------------------------------------ */
  whatsappNumber: '8801817807594', // international format, no + or spaces
  whatsappDisplay: '+880 1817 807594',
  phone: '+880 2 5881 4477',
  email: 'hello@careerbridgebd.com',
  address: 'Level 5, House 42, Road 11, Block F, Banani, Dhaka 1213',
  hours: 'Sat–Thu · 9:00am – 7:00pm',
  closedNote: 'Friday closed · WhatsApp replies until 9:00pm',

  /* ---- Commercial settings ----------------------------------------- */
  currency: '৳',
  fraudNotice: 'We never charge candidates to apply.',
  feeNote: 'Free for candidates. Employer fees are agreed in writing before we shortlist.',
  serviceArea: 'Bangladesh and overseas',
  responseTime: 'Within 1 business day',

  /* ---- Social links (leave any blank to hide it) -------------------- */
  socials: {
    facebook: 'https://facebook.com/careerbridgebd',
    instagram: 'https://instagram.com/careerbridgebd',
    youtube: 'https://youtube.com/@careerbridgebd',
    tiktok: 'https://tiktok.com/@careerbridgebd'
  },

  /* ---- Prefilled WhatsApp messages --------------------------------- */
  waMessages: {
    help: 'Hi, I am looking for a job.',
    alerts: 'Hi, I want new job alerts on WhatsApp.',
    employer: 'Hi, I want to hire staff.',
    cv: 'Hi, I would like a free CV review.'
  },

  /* ---- Local storage keys (versioned) ------------------------------ */
  storageKeys: {
    saved: 'cb.saved.v1',
    profile: 'cb.profile.v1',
    applicants: 'cb.applicants.v1',
    history: 'cb.history.v1',
    recent: 'cb.recent.v1',
    theme: 'cb.theme.v1',
    bubble: 'cb.bubble.v1'
  }
};

window.CONFIG = CONFIG;
