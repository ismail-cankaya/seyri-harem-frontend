/**
 * Photographs used on the site. Licensed from Wikimedia Commons (CC0, CC BY, CC BY-SA); the
 * credits are rendered in the footer to meet the attribution terms. When the client's own
 * archive arrives, replace the files under public/images and update the credit.
 * Alt texts live in locales/tr/common.json under `photos.<key>`.
 */
export type PhotoCredit = {
  author: string
  license: 'CC0' | 'CC BY 2.0' | 'CC BY 4.0' | 'CC BY-SA 2.0' | 'CC BY-SA 3.0' | 'CC BY-SA 4.0'
  source: string
}

export type Photo = {
  src: string
  width: number
  height: number
  /** Centre crop for portrait screens (phones); used by the full-screen hero. */
  portrait?: string
  credit: PhotoCredit
}

const COMMONS = 'https://commons.wikimedia.org/wiki/File:'

export const photos = {
  heroKaaba: {
    src: '/images/hero-kaaba.webp',
    portrait: '/images/hero-kaaba-portrait.webp',
    width: 1920,
    height: 1346,
    credit: {
      author: 'Adli Wahid (düzenleme: Basile Morin)',
      license: 'CC BY-SA 4.0',
      source: `${COMMONS}The_Kaaba_during_Hajj_-_edited.jpg`,
    },
  },
  heroNabawiCourtyard: {
    src: '/images/hero-nabawi-courtyard.webp',
    portrait: '/images/hero-nabawi-courtyard-portrait.webp',
    width: 2000,
    height: 1500,
    credit: {
      author: 'Indonesiagood',
      license: 'CC BY 4.0',
      source: `${COMMONS}Masjid_Nabawi_(Umroh_Ramadhan_2023)-1.jpg`,
    },
  },
  heroHaramAerial: {
    src: '/images/hero-haram-aerial.webp',
    portrait: '/images/hero-haram-aerial-portrait.webp',
    width: 1920,
    height: 1291,
    credit: {
      author: 'Saudipics.com',
      license: 'CC BY-SA 4.0',
      source: `${COMMONS}Great_Mosque_of_Mecca1.jpg`,
    },
  },
  heroGreenDome: {
    src: '/images/hero-green-dome.webp',
    portrait: '/images/hero-green-dome-portrait.webp',
    width: 2400,
    height: 1600,
    credit: {
      author: 'TheHadiRahim',
      license: 'CC0',
      source: `${COMMONS}Medium_shot_of_the_Green_Dome_at_The_Prophet%27s_Mosque_(Al_Masjid-e-Nabawi).jpg`,
    },
  },
  stepChoose: {
    src: '/images/step-choose.webp',
    width: 1200,
    height: 800,
    credit: {
      author: 'Moataz Egbaria',
      license: 'CC BY-SA 3.0',
      source: `${COMMONS}Kaaba,_Makkah5.jpg`,
    },
  },
  stepPlan: {
    src: '/images/step-plan.webp',
    width: 1200,
    height: 817,
    credit: {
      author: 'Abdullah Shakoor',
      license: 'CC0',
      source: `${COMMONS}Kiswah,_Kaaba_-_7_May_2016.jpg`,
    },
  },
  stepPrepare: {
    src: '/images/step-prepare.webp',
    width: 1200,
    height: 900,
    credit: {
      author: 'بلال الدويك',
      license: 'CC BY-SA 3.0',
      source: `${COMMONS}Al-Masjid_Al-Nabawi_9.JPG`,
    },
  },
  stepJourney: {
    src: '/images/step-journey.webp',
    width: 1200,
    height: 900,
    credit: {
      author: 'Omar Chatriwala',
      license: 'CC BY 2.0',
      source: `${COMMONS}Kaaba,_Never_still.jpg`,
    },
  },
  stepReturn: {
    src: '/images/step-return.webp',
    width: 1200,
    height: 900,
    credit: {
      author: 'Indonesiagood',
      license: 'CC BY 4.0',
      source: `${COMMONS}Masjid_Nabawi_(Umroh_Ramadhan_2023)-4.jpg`,
    },
  },
  vuslatNabawiNight: {
    src: '/images/vuslat-nabawi-night.webp',
    portrait: '/images/vuslat-nabawi-night-portrait.webp',
    width: 2200,
    height: 1454,
    credit: {
      author: 'Wajahat Mahmood',
      license: 'CC BY-SA 2.0',
      source: `${COMMONS}Mosque_of_the_Prophet_Muhammad_at_night.jpg`,
    },
  },
  trustKaabaNight: {
    src: '/images/trust-kaaba-night.webp',
    width: 1200,
    height: 1578,
    credit: {
      author: 'M sh (شراونة محمد)',
      license: 'CC BY-SA 4.0',
      source: `${COMMONS}%D8%A7%D9%84%D9%83%D8%B9%D8%A8%D8%A9_%D8%A7%D9%84%D9%85%D8%B4%D8%B1%D9%81%D8%A9_%D9%84%D9%8A%D9%84%D8%A7%D9%8B.jpg`,
    },
  },
  packageEconomy: {
    src: '/images/package-economy.webp',
    width: 1000,
    height: 666,
    credit: {
      author: 'Moataz Egbaria',
      license: 'CC BY-SA 3.0',
      source: `${COMMONS}Kaaba,_Makkah6.jpg`,
    },
  },
  packageComfort: {
    src: '/images/package-comfort.webp',
    width: 1000,
    height: 666,
    credit: {
      author: 'TheHadiRahim',
      license: 'CC0',
      source: `${COMMONS}Wide_shot_of_the_Green_Dome_at_The_Prophet%27s_Mosque_(Al_Masjid-e-Nabawi).jpg`,
    },
  },
  packagePremium: {
    src: '/images/package-premium.webp',
    width: 1000,
    height: 666,
    credit: {
      author: 'Moataz Egbaria',
      license: 'CC BY-SA 3.0',
      source: `${COMMONS}Kaaba,_Makkah7.jpg`,
    },
  },
  // Guest stories: representative photos until guests share their own (with consent).
  guestQuba: {
    src: '/images/guest-quba.webp',
    width: 960,
    height: 720,
    credit: {
      author: 'Kaliper1',
      license: 'CC BY-SA 4.0',
      source: `${COMMONS}Quba_Mosque_(2024).jpg`,
    },
  },
  guestUhud: {
    src: '/images/guest-uhud.webp',
    width: 960,
    height: 720,
    credit: {
      author: 'Tahir mq',
      license: 'CC BY-SA 4.0',
      source: `${COMMONS}Mount_Uhud_2.jpg`,
    },
  },
  guestJabalNur: {
    src: '/images/guest-jabal-nur.webp',
    width: 960,
    height: 720,
    credit: {
      author: 'Richard Mortel',
      license: 'CC BY 2.0',
      source: `${COMMONS}Jabal_al-Nur,_Mecca,_Saudi_Arabia_(2).jpg`,
    },
  },
  guestNabawiInterior: {
    src: '/images/guest-nabawi-interior.webp',
    width: 960,
    height: 720,
    credit: {
      author: 'Richard Mortel',
      license: 'CC BY 2.0',
      source: `${COMMONS}Interior_of_the_Prophet%27s_Mosque,_Madinah,_Saudi_Arabia.jpg`,
    },
  },
  guestTawafNight: {
    src: '/images/guest-tawaf-night.webp',
    width: 960,
    height: 720,
    credit: {
      author: 'Basheer Olakara',
      license: 'CC BY 2.0',
      source: `${COMMONS}Masjid_al-Haram,_Tawaf_20092012_1130PM_(8008466944).jpg`,
    },
  },
  guestQubaWalkway: {
    src: '/images/guest-quba-walkway.webp',
    width: 960,
    height: 720,
    credit: {
      author: 'Kaliper1',
      license: 'CC BY-SA 4.0',
      source: `${COMMONS}Quba_Mosque_Wall_Walkway.jpg`,
    },
  },
} satisfies Record<string, Photo>

export type PhotoKey = keyof typeof photos

export const PHOTO_KEYS = Object.keys(photos) as PhotoKey[]
