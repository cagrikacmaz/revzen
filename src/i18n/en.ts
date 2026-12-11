import type { Dict } from './index';

export const en: Dict = {
  meta: {
    lang: 'en',
    locale: 'en-US',
    title: 'Revzen | Daylight that moves',
    description:
      'Daylight for rooms without a window. Revzen is a window of light for the ceiling or the wall that changes its colour, intensity and direction through the day.',
  },
  brandLine: 'Daylight that moves',

  ui: {
    skipToContent: 'Skip to content',
    primaryNav: 'Main navigation',
    footerNav: 'Footer navigation',
    menu: 'Menu',
    langSwitchLabel: 'View this page in Turkish',
    home: 'Revzen home',
    whatsapp: 'WhatsApp',
    whatsappCta: 'Message us on WhatsApp',
    whatsappMessage: 'Hello, I would like to know more about Revzen.',
    illustration: 'Illustration',
    rendered: 'Rendered image',
  },

  launch: {
    prelaunch: {
      eyebrow: 'Coming soon to Turkey',
      cta: 'Join the early list',
      ctaShort: 'Early list',
      contactHeading: 'Early list for the first installations',
    },
    live: {
      eyebrow: '',
      cta: 'Request a free survey',
      ctaShort: 'Free survey',
      contactHeading: 'Request a free survey',
    },
  },

  nav: [
    { id: 'how', label: 'How it works' },
    { id: 'install', label: 'Installation' },
    { id: 'uses', label: 'Where it fits' },
    { id: 'architects', label: 'For architects' },
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'Contact' },
  ],

  sun: {
    figureLabel: 'Sun clock: cross-sections of rooms with a window of light',
    svgTitle: 'Cross-section of a room with a window of light in the ceiling',
    svgDesc:
      'A beam of light enters through the ceiling window, leaves a patch of light on the floor and casts the shadow of a potted plant. As the time changes, the angle and colour of the light and the direction of the shadow change.',
    wallSvgTitle: 'Cross-section of a room with a window of light in the left wall',
    wallSvgDesc:
      'A beam of light enters sideways through the wall window, leaves a patch of light on the floor and casts the shadow of a potted plant. In the morning and evening the light reaches deep into the room at a low angle; at noon it stays close to the window.',
    sliderLabel: 'Time of day',
    quickLabel: 'Jump to',
    play: 'Play the day',
    modeLegend: 'Compare',
    modeColour: 'Colour-only panel',
    modeDirectional: 'Directional light',
    modeNoteColour: 'The panel changes only its colour and brightness. The light patch and the shadow stay where they are.',
    modeNoteDirectional: 'The angle of the light, its patch on the floor and the direction of the shadow move together through the day.',
    readTime: 'Time',
    readDirection: 'Ceiling light direction',
    readWall: 'Wall light angle',
    readLevel: 'Light level',
    readTone: 'Tone',
    dirEast: '{deg}° from east',
    dirWest: '{deg}° from west',
    dirOverhead: 'Overhead',
    dirFixed: 'Fixed, overhead',
    wallAngle: '{deg}°',
    wallFixed: 'Fixed',
    toneWarm: 'Warm amber',
    toneNeutral: 'Neutral white',
    toneOrange: 'Orange',
    level: '{n}%',
    valueText: '{time}, light {dir}, level {level}, tone {tone}',
    mountCeiling: 'On the ceiling',
    mountWall: 'On the wall',
  },

  hero: {
    headline: 'Daylight for rooms without a window.',
    subhead:
      'Revzen is a window of light that changes its colour, intensity and direction through the day. Mounted on the ceiling or the wall, it brings the feeling of a real day into the room, from morning to evening.',
    secondary: 'See how it works',
  },

  film: {
    open: 'Watch the film',
    title: 'The Revzen film',
    close: 'Close',
    captions: 'English captions',
  },

  dark: {
    heading: 'Every home has a room the daylight never reaches.',
    items: [
      { icon: 'stairs', title: 'Basements and inner rooms' },
      { icon: 'bath', title: 'Bathrooms and corridors' },
      { icon: 'desk', title: 'Windowless work and meeting spaces' },
    ],
    line: 'A ceiling lamp lights a room, but the day never moves. With Revzen, the light moves as the hours pass.',
  },

  how: {
    heading: 'The light follows the sun.',
    stepsLabel: 'Three moments of the day',
    steps: [
      { minutes: 480, time: '08:00', text: 'Morning starts with a warm, low light.' },
      { minutes: 720, time: '12:00', text: 'By noon it is whiter and higher.' },
      { minutes: 1020, time: '17:00', text: 'In the evening it turns golden again and the shadows grow long.' },
    ],
    line: 'The daily cycle runs on its own, and you can also hold a fixed light whenever you like.',
    control: 'Control: {list}.',
  },

  install: {
    heading: 'On the ceiling or on the wall.',
    ceiling: {
      title: 'Ceiling',
      text: 'For rooms with a suspended ceiling. The light comes from above, and the shadows turn around the room through the day.',
      depth: 'Ceiling void needed: {n} mm',
      drawing: 'Section drawing of a window of light in the ceiling: the light falls from above to the floor.',
    },
    wall: {
      title: 'Wall',
      text: 'For rooms with no suspended ceiling, or a low one. The light comes in from the side and reaches deep into the room in the morning and evening.',
      depth: 'Depth needed: {n} mm',
      drawing: 'Section drawing of a window of light in the wall: the light enters from the side and reaches across the floor.',
    },
    note: 'Installation is carried out by our team or an authorised installer after a site survey; an electrical connection is required.',
  },

  uses: {
    heading: 'Wherever daylight cannot reach.',
    items: [
      { icon: 'villa', title: 'Villas and residences', text: 'A daylight feeling for basements, inner rooms and bathrooms.' },
      { icon: 'spa', title: 'Hotels, spas and hammams', text: 'Windowless wet areas, corridors and lounges feel more open.' },
      { icon: 'office', title: 'Offices', text: 'Meeting rooms and inner workspaces look brighter and more natural all day.' },
      { icon: 'clinic', title: 'Clinics', text: 'A softer, more natural light for waiting and rest rooms.' },
      { icon: 'retail', title: 'Shops and showrooms', text: 'Your products, seen in a light that looks like day.' },
    ],
  },

  projects: { heading: 'Projects' },

  why: {
    heading: 'Why Revzen?',
    paragraphs: [
      'In Turkish architecture, light was never left to chance. Across the centuries from the Anatolian Seljuks through the beyliks to the Ottomans, master builders shaped a space around where light would enter, how much of it, and in what colour.',
      'The revzen is one of the most refined pieces of that tradition: a window of coloured glass set into fine carved plaster tracery. It does not simply let daylight in. It filters it, softens it and carries it through the room in tones that change over the day. In the hammams, small glass openings in the domes brought the sky down into rooms that had no windows at all.',
      "Revzen takes its name from that heritage. What those craftsmen did with plaster and glass, we do with today's optics and lighting technology: we bring daylight that changes in direction, colour and intensity from morning to evening into rooms without a window. The aim is not only to light a space, but to make light part of the architecture again.",
    ],
  },

  architects: {
    heading: 'Add a window of light to your project.',
    text: 'We support architects, interior designers and hotel projects with made-to-measure planning, site surveys and installation. The data sheet and drawing files will be shared once product testing is complete.',
    items: ['Size and layout planning', 'Data sheet and drawings (soon)', 'Installation support'],
    cta: 'Talk to us about a project',
  },

  specs: {
    heading: 'Specifications',
    empty: 'Technical values will be published here once product testing is complete.',
    sizes: 'Sizes',
    ceilingDepth: 'Void needed for ceiling mounting',
    wallDepth: 'Depth needed for wall mounting',
    power: 'Power',
    lumen: 'Luminous flux',
    cct: 'Colour temperature',
    cri: 'Colour rendering (CRI)',
    control: 'Control',
    installTime: 'Installation time',
    warranty: 'Warranty',
    hours: '{n} hours',
    years: '{n} years',
    controls: { remote: 'remote control', app: 'mobile app', 'wall switch': 'wall switch' },
  },

  process: {
    heading: 'How it works with us',
    steps: [
      { title: 'Request', text: 'Fill in the form or message us on WhatsApp.' },
      { title: 'Survey', text: 'We see the space and find the right spot on the ceiling or the wall.' },
      { title: 'Quote', text: 'We prepare a quote for your size and mounting.' },
      { title: 'Installation', text: 'We install it and try it out together with you.' },
    ],
    warranty: 'Revzen comes with a {n}-year warranty.',
  },

  faq: {
    heading: 'Frequently asked questions',
    real: {
      q: 'Is it real sunlight?',
      a: 'No. Revzen is an electric light and does not bring real sunlight into the room. It uses LED technology to reproduce the look of daylight and the way it moves through the day.',
    },
    direction: {
      q: 'Does the light really change direction?',
      a: 'Yes, that is the heart of the product. The colour, intensity and angle of the light change together through the day, and the shadows in the room move with them.',
    },
    fit: {
      q: 'Will it fit my ceiling or wall?',
      a: 'That depends on the depth and structure of your ceiling or wall. We check it on site during the survey and choose the right mounting together.',
    },
    diy: {
      q: 'Can I install it myself?',
      a: 'No. It needs an electrical connection, so our team or an authorised installer fits it for you.',
    },
    power: {
      q: 'How much electricity does it use?',
      a: 'About as much as a standard LED fixture. We will share the exact figure in the product data sheet.',
      known: 'Revzen draws {n} W.',
    },
    price: {
      q: 'How much does it cost?',
      a: 'The price depends on the size, the mounting and the project. We prepare a quote for you after the survey.',
    },
    cities: {
      q: 'Which cities do you serve?',
      a: 'We take requests from all over Turkey. Surveys are scheduled city by city.',
    },
    warranty: {
      q: 'Is there a warranty?',
      a: 'We share the warranty terms in writing before you buy.',
      known: 'Yes, Revzen comes with a {n}-year warranty.',
    },
  },

  contact: {
    lead: 'Fill in the form and we will call you to talk about your space.',
    email: 'Email',
    instagram: 'Instagram',
    optional: 'optional',
    choose: 'Choose',
    fields: {
      name: 'Full name',
      phone: 'Phone',
      email: 'Email',
      city: 'City',
      space: 'Type of space',
      mount: 'Mounting',
      size: 'Room size',
      message: 'Message',
    },
    sizeHint: 'For example 4 x 5 metres',
    spaces: {
      home: 'Home',
      villa: 'Villa',
      hotel: 'Hotel or spa',
      office: 'Office',
      clinic: 'Clinic',
      shop: 'Shop',
      project: 'Architectural project',
    },
    mounts: { ceiling: 'Ceiling', wall: 'Wall', unsure: 'Not sure' },
    consent: {
      before: 'I have read the ',
      link: 'Privacy Notice',
      after: ' and agree to my details being used to answer my request.',
    },
    submit: 'Send request',
    submitWhatsapp: 'Send request on WhatsApp',
    whatsappNote: 'This opens WhatsApp with your request already written.',
    sending: 'Sending...',
    successTitle: 'We have your request.',
    successText: 'We will call you as soon as we can.',
    whatsappOpened: 'WhatsApp is open. Your request reaches us once you send the message.',
    whatsappRetry: 'If it did not open, open WhatsApp here',
    failed: 'Your request could not be sent. Please try again or message us on WhatsApp.',
    noscript: 'The form needs JavaScript. You can also message us on WhatsApp.',
    messageIntro: 'Hello, I would like a site survey and a quote for Revzen.',
    errors: {
      required: 'Please fill in this field.',
      phone: 'Enter a valid phone number, for example +44 20 7946 0000.',
      email: 'Enter a valid email address.',
      consent: 'We need your consent to continue.',
    },
  },

  legal: {
    privacy: 'Privacy Notice',
    cookies: 'Cookies',
    back: 'Back to home',
    placeholders: {
      legalName: '[Company name]',
      address: '[Address]',
      mersis: '[MERSIS number]',
      taxOffice: '[Tax office]',
      email: '[Email address]',
    },
  },

  footer: {
    contactLabel: 'Contact',
    mersis: 'MERSIS: {n}',
    taxOffice: 'Tax office: {n}',
    copyright: '© 2026 Revzen',
  },
};
