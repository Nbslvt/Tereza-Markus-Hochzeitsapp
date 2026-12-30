export const VALIDATION_LIMITS = {
  idMaxLength: 128,
  coupleNamesMin: 2,
  coupleNamesMax: 80,
  weddingDateMin: 10,
  weddingDateMax: 40,
  rsvpDeadlineMin: 2,
  rsvpDeadlineMax: 40,
  venueNameMin: 2,
  venueNameMax: 100,
  venueCityMin: 2,
  venueCityMax: 100,
  venueAddressMin: 4,
  venueAddressMax: 180,
  dressCodeMin: 2,
  dressCodeMax: 120,
  storyTitleMin: 2,
  storyTitleMax: 100,
  storyTextMin: 10,
  storyTextMax: 1600,
  registryTextMin: 4,
  registryTextMax: 600,
  scheduleDayMax: 40,
  scheduleTimeMax: 20,
  scheduleTitleMax: 100,
  scheduleLocationMax: 100,
  scheduleDescriptionMax: 300,
  guestNameMax: 100,
  emailMax: 160,
  guestCountMin: 1,
  guestCountMax: 20,
  adultCountMin: 0,
  adultCountMax: 4,
  childCountMin: 0,
  childCountMax: 4,
  companionNamesMax: 240,
  dietaryNotesMax: 300,
  songWishMax: 140,
  notesMax: 500,
  tableAssignmentMax: 40,
  authorNameMax: 80,
  relationMax: 60,
  guestbookMessageMin: 2,
  guestbookMessageMax: 600,
  uploaderNameMax: 80,
  photoCaptionMax: 180,
  imageUrlMax: 750000,
  massagePersonMin: 1,
  massagePersonMax: 4,
  massageNotesMax: 240,
  songArtistMax: 100,
  songTitleMax: 120,
  songNoteMax: 200,
} as const;

export const WEDDING_DATE_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;
export const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const UPLOAD_URL_REGEX =
  /^(\/uploads\/photos\/[a-zA-Z0-9_-]+\.(jpg|png|webp)|data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$/;

export type AttendanceStatus = 'attending' | 'declined';
export type MenuChoice = 'classic' | 'vegetarian' | 'vegan';
export type PhotoCategory = 'kapelle' | 'empfang' | 'dinner' | 'feier' | 'portrait' | 'archiv';
export type MassageTimeWindow = '10:00-11:00' | '11:00-12:00' | '12:00-13:00' | 'flexibel';

export interface WeddingConfig {
  coupleNames: string;
  weddingDateIso: string;
  rsvpDeadline: string;
  venueName: string;
  venueCity: string;
  venueAddress: string;
  dressCode: string;
  storyTitle: string;
  storyText: string;
  registryText: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface ScheduleItem {
  id: string;
  weddingId: string;
  day?: string;
  time: string;
  title: string;
  location: string;
  description: string;
  sortOrder: number;
  visibility: 'public';
  updatedAt?: unknown;
}

export interface RsvpRecord {
  id: string;
  userId: string;
  guestName: string;
  email: string;
  attendance: AttendanceStatus;
  guestCount: number;
  menuChoice?: MenuChoice;
  stayAug26?: boolean;
  stayAug27?: boolean;
  stayAug28?: boolean;
  adultCount?: number;
  childCount?: number;
  companionNames: string;
  dietaryNotes: string;
  songWish: string;
  notes: string;
  tableAssignment?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GuestbookEntry {
  id: string;
  userId: string;
  authorName: string;
  relation: string;
  message: string;
  visibility: 'public';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WeddingPhoto {
  id: string;
  userId: string;
  uploaderName: string;
  caption: string;
  category: PhotoCategory;
  imageUrl: string;
  visibility: 'public';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MassageRegistration {
  id: string;
  userId: string;
  guestName: string;
  email?: string;
  personCount: number;
  preferredWindow: MassageTimeWindow;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LamaRegistration {
  id: string;
  userId: string;
  guestName: string;
  email?: string;
  adultCount: number;
  childCount: number;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SongWish {
  id: string;
  userId: string;
  guestName: string;
  artist: string;
  title: string;
  note: string;
  visibility: 'public';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export const DEFAULT_WEDDING_CONFIG: WeddingConfig = {
  coupleNames: 'Tereza & Markus',
  weddingDateIso: '2027-08-28T14:30:00',
  rsvpDeadline: '28. Februar 2027',
  venueName: 'FlowFarm Mairhof',
  venueCity: 'Schluderns im Vinschgau',
  venueAddress: 'Gschneir 16, 39020 Schluderns (BZ), Südtirol',
  dressCode: 'Festlich Sommerlich · Leichte Naturtöne & Alpine Eleganz',
  storyTitle: 'Von unseren ersten gemeinsamen Wegen bis in die FlowFarm Mairhof',
  storyText:
    'Viele gemeinsame Abenteuer, Wanderungen in den Bergen, am Meer, in den Wüsten Arabiens oder in der Stadt der Liebe und unzählige unvergessene Abende mit unseren Liebsten führen uns am 27. und 28. August 2027 nach Schluderns in die FlowFarm Mairhof. Hoch über dem Vinschgau, zwischen der historischen Stube, dem modernen Partyraum und der hofeigenen Kapelle auf der Kapellenwiese möchten wir mit euch gemeinsam Ja sagen und dieses Wochenende mit Blick auf den Ortler feiern.',
  registryText:
    'Eure Anwesenheit auf dem Mairhof in Schluderns ist für Tereza & Markus das schönste Geschenk. Wer uns darüber hinaus eine Freude bereiten möchte, unterstützt unsere geplante Hochzeitsreise.',
};

export const FRIDAY_LABEL = 'Freitag, 27.08.2027';
export const SATURDAY_LABEL = 'Samstag, 28.08.2027';

export const DEFAULT_SCHEDULE_ITEMS: ScheduleItem[] = [
  {
    id: '01-freitag-ankunft',
    weddingId: 'main',
    day: FRIDAY_LABEL,
    time: 'Nachmittags',
    title: 'Ankunft der Übernachtungsgäste',
    location: 'FlowFarm Mairhof · Zimmer & Hof',
    description:
      'Entspannte Anreise im Weiler Gschneir für alle Gäste, die bereits am Freitag auf dem Mairhof oder in der Umgebung übernachten.',
    sortOrder: 1,
    visibility: 'public',
  },
  {
    id: '02-freitag-kennenlernen',
    weddingId: 'main',
    day: FRIDAY_LABEL,
    time: '18:00 Uhr',
    title: 'Erstes gemeinsames Kennenlernen beim Abendessen',
    location: 'Historische Stube von 1530',
    description:
      'Gemütlicher Auftakt ins Hochzeitswochenende: Wir treffen uns zum ersten Kennenlernen und gemeinsamen Abendessen in der historischen Stube.',
    sortOrder: 2,
    visibility: 'public',
  },
  {
    id: '03-samstag-lama',
    weddingId: 'main',
    day: SATURDAY_LABEL,
    time: '10:00 – 11:30 Uhr',
    title: 'Lamaspaziergang mit Kindern',
    location: 'Hof & Wiesen rund um Gschneir',
    description:
      'Gemeinsamer Vormittagsspaziergang mit den Lamas über die sonnigen Wiesen — ein besonderes Erlebnis für Kinder, Familien und Naturfreunde. Das Angebot steht auch Gästen ohne Übernachtung offen.',
    sortOrder: 3,
    visibility: 'public',
  },
  {
    id: '04-samstag-massage',
    weddingId: 'main',
    day: SATURDAY_LABEL,
    time: '10:00 – 13:00 Uhr',
    title: 'Entspannende Massage (auf Voranmeldung)',
    location: 'Ruhebereich · FlowFarm Mairhof',
    description:
      'Parallel zum Lamaspaziergang könnt ihr euch verwöhnen lassen — das Angebot steht auch Gästen ohne Übernachtung offen und findet statt, sofern sich genügend Personen bis spätestens 31. Juli 2027 anmelden.',
    sortOrder: 4,
    visibility: 'public',
  },
  {
    id: '05-samstag-ankunft',
    weddingId: 'main',
    day: SATURDAY_LABEL,
    time: '14:00 Uhr',
    title: 'Vorbereitung zur Zeremonie, Ankunft letzter Tagesgäste',
    location: 'Hofgarten & Terrasse',
    description: 'Herzliches Willkommen für alle Hochzeitsgäste.',
    sortOrder: 5,
    visibility: 'public',
  },
  {
    id: '06-samstag-trauung',
    weddingId: 'main',
    day: SATURDAY_LABEL,
    time: '14:30 Uhr',
    title: 'Trauung bei der hofeigenen Kapelle',
    location: 'Kapelle & Kapellenwiese',
    description:
      'Die feierliche Zeremonie von Tereza & Markus in der historischen Dreifaltigkeitskapelle des Weilers Gschneir mit Ringtausch und Musik.',
    sortOrder: 6,
    visibility: 'public',
  },
  {
    id: '07-samstag-empfang',
    weddingId: 'main',
    day: SATURDAY_LABEL,
    time: '15:30 Uhr',
    title: 'Sektempfang & Hochzeitstorte',
    location: 'Garten vor der Kirche',
    description:
      'Anschnitt der Hochzeitstorte, Kaffee und gemeinsame Erinnerungsfotos vor der Bergkulisse.',
    sortOrder: 7,
    visibility: 'public',
  },
  {
    id: '08-samstag-dinner',
    weddingId: 'main',
    day: SATURDAY_LABEL,
    time: 'ab 16:30 Uhr',
    title: 'Hochzeitsessen im Garten',
    location: 'Garten vor der Kirche',
    description:
      'Regionales Essen im Garten vor der Kirche, begleitet von ausgesuchten Südtiroler Weinen.',
    sortOrder: 8,
    visibility: 'public',
  },
  {
    id: '09-samstag-musik',
    weddingId: 'main',
    day: SATURDAY_LABEL,
    time: 'ab 20:00 Uhr',
    title: 'Musik, Tanz & Sommernachtsparty',
    location: 'Partyraum & Hof',
    description:
      'Ab 20:00 Uhr starten wir in die lange Partynacht mit freier Musik — schickt uns eure Wunschlieder bitte bis spätestens 20. August 2027 für die Playlist!',
    sortOrder: 9,
    visibility: 'public',
  },
];

const BASE_URL = import.meta.env.BASE_URL || '/';

export const COUPLE_IMAGES = {
  heroEstate: `${BASE_URL}src/assets/images/mairhof_orig_hero.jpg`,
  mairhofPanorama: `${BASE_URL}src/assets/images/mairhof_orig_hof_5.jpg`,
  kapelleWiese: `${BASE_URL}src/assets/images/mairhof_orig_kapellengarten.jpg`,
  kapelleInterior: `${BASE_URL}src/assets/images/mairhof_orig_kapelle_1.jpg`,
  kapelleDoor: `${BASE_URL}src/assets/images/mairhof_orig_kapelle_3.jpg`,
  wintergartenDinner: `${BASE_URL}src/assets/images/mairhof_orig_wintergarten_2.jpg`,
  stube: `${BASE_URL}src/assets/images/mairhof_orig_stube.jpg`,
  couplePortrait: `${BASE_URL}assets/aistudio/20220709_172252_0__c8e897a3.jpg`,
  couplePortraitLaughing: `${BASE_URL}assets/aistudio/IMG_20261230_094839_8b8cda3b.jpg`,
} as const;
