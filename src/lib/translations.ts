import {
  type MassageTimeWindow,
  type PhotoCategory,
  type ScheduleItem,
  type WeddingConfig,
} from '../types/wedding';

export type Language = 'de' | 'cs' | 'it' | 'en';

export interface LanguageOption {
  code: Language;
  short: string;
  label: string;
  locale: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'de', short: 'DE', label: 'Deutsch', locale: 'de-DE' },
  { code: 'cs', short: 'CS', label: 'Čeština', locale: 'cs-CZ' },
  { code: 'it', short: 'IT', label: 'Italiano', locale: 'it-IT' },
  { code: 'en', short: 'EN', label: 'English', locale: 'en-GB' },
];

export interface LocalizedScheduleEntry {
  day: string;
  time: string;
  title: string;
  location: string;
  description: string;
}

export interface TranslationPack {
  langSwitcherAria: string;
  common: {
    optionalGoogle: string;
    signIn: string;
    signOut: string;
    coupleSignIn: string;
    signInAsCouple: string;
    signedInAs: string;
    copied: string;
    closeWindow: string;
    sending: string;
    emailsSendingWait: string;
    invalidEmail: string;
    nameAndEmailRequired: string;
    atLeastOnePerson: string;
    yes: string;
    no: string;
    person: string;
    persons: string;
    adult: string;
    adults: string;
    child: string;
    children: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    fullNamePlaceholder: string;
    emailConfirmLabel: string;
  };
  passwordGate: {
    eyebrow: string;
    subtitle: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    unlockCta: string;
    wrongPassword: string;
    tip: string;
  };
  header: {
    navAria: string;
    invitation: string;
    schedule: string;
    location: string;
    photos: string;
    photosUpload: string;
    musicWishes: string;
    guestbook: string;
    couple: string;
    coupleArea: string;
    rsvpNow: string;
    openMenu: string;
    closeMenu: string;
  };
  footer: {
    photos: string;
    musicWishes: string;
    guestbook: string;
    rsvp: string;
    mobileApp: string;
    coupleArea: string;
  };
  hero: {
    headlineSuffix: string;
    intro: string;
    rsvpCta: string;
    photosCta: string;
    rsvpDeadlinePrefix: string;
    rsvpDeadlineText: string;
    photoAlt: string;
    photoCaptionSuffix: string;
    countdownLabel: string;
    ourBigDay: string;
    daysShort: string;
    hoursShort: string;
    minutesShort: string;
    fridayLabel: string;
    fridayTime: string;
    fridaySub: string;
    saturdayLabel: string;
    saturdaySub: string;
    dressCodeLabel: string;
    dressCodeValue: string;
    venueCityValue: string;
    hourSuffix: string;
  };
  story: {
    portraitAlt: string;
    fig1Suffix: string;
    eyebrow: string;
    title: string;
    text: string;
    weekendLabel: string;
    weekendValue: string;
    locationLabel: string;
    regionLabel: string;
    scheduleEyebrow: string;
    scheduleTitle: string;
    lamaCta: string;
    massageCtaNew: string;
    massageCtaEdit: string;
    registeredPrefix: string;
    musicCta: string;
    fig2Alt: string;
    fig2Caption: string;
    fig2Fallback: string;
    fig3Alt: string;
    fig3Caption: string;
    fig3Fallback: string;
    fig4Alt: string;
    fig4Caption: string;
    fig4Fallback: string;
  };
  massageModal: {
    eyebrow: string;
    title: string;
    intro: string;
    noLoginNote: string;
    nameLabel: string;
    personCountLabel: string;
    windowLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitNew: string;
    submitUpdate: string;
    cancelCta: string;
    canceledSuccess: string;
    savedEmailSent: string;
    savedInAppSuffix: string;
    confirmSentPrefix: string;
    confirmFailedPrefix: string;
    savedOnlyPrefix: string;
    saveErrorFallback: string;
    windows: Record<MassageTimeWindow, string>;
  };
  lamaModal: {
    eyebrow: string;
    title: string;
    intro: string;
    adultsLabel: string;
    childrenLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitCta: string;
    savedEmailSent: string;
    savedInAppSuffix: string;
    confirmSentPrefix: string;
    confirmFailedPrefix: string;
    savedOnlyPrefix: string;
    saveErrorFallback: string;
  };
  location: {
    eyebrow: string;
    title: string;
    tablistAria: string;
    tabs: {
      venue: string;
      travel: string;
      hotels: string;
      registry: string;
    };
    venueDescription: string;
    copyAddress: string;
    badWeatherTitle: string;
    badWeatherText: string;
    tempTitle: string;
    tempText: string;
    carEyebrow: string;
    carTitle: string;
    carText: string;
    trainEyebrow: string;
    trainTitle: string;
    trainText: string;
    returnEyebrow: string;
    returnTitle: string;
    returnText: string;
    hotelsIntro1: string;
    hotelsIntro2Before: string;
    hotelsIntro2Cost: string;
    hotelsIntro2After: string;
    mairhofMeta: string;
    mairhofDesc: string;
    ortlerblickMeta: string;
    ortlerblickDesc: string;
    palihofMeta: string;
    palihofDesc: string;
    registryTitle: string;
    registryText: string;
    registryNote: string;
  };
  gallery: {
    eyebrow: string;
    title: string;
    filterAria: string;
    allTab: string;
    categories: Record<PhotoCategory, string>;
    shareTitle: string;
    shareSubtitlePrefix: string;
    shareSubtitleSuffix: string;
    archiveNoticeLead: string;
    archiveNoticeBody: string;
    nameLabel: string;
    emailLabel: string;
    fileLabelPrefix: string;
    fileLabelSuffix: string;
    dropTitleEmpty: string;
    dropTitleSelectedOne: string;
    dropTitleSelectedMany: string;
    dropSubEmpty: string;
    clearSelection: string;
    submitCta: string;
    uploadingCta: string;
    uploadingWait: string;
    lockedEyebrow: string;
    lockedNonAdminEyebrow: string;
    lockedTitle: string;
    lockedBodyGuest: string;
    lockedBodyNonAdminBefore: string;
    lockedBodyNonAdminAfter: string;
    loading: string;
    emptyTitle: string;
    emptyBody: string;
    deleteAria: string;
    closePreviewAria: string;
    takenByPrefix: string;
    errNameEmail: string;
    errNoFile: string;
    errMaxFiles: string;
    errType: string;
    sentOne: string;
    sentMany: string;
    sentEmailSuffix: string;
    sentDbSuffix: string;
    confirmSentPrefix: string;
    confirmFailedPrefix: string;
    partialDbWarning: string;
    savedDbOnlySuffix: string;
    emailNotSentFallback: string;
    uploadFailedFallback: string;
    deleteFailedFallback: string;
    downloadAllCta: string;
    downloadingAllCta: string;
    downloadAllEmpty: string;
    downloadAllSuccess: string;
    downloadAllPartial: string;
    curatedCaptions: Record<string, string>;
  };
  songs: {
    eyebrow: string;
    title: string;
    intro: string;
    copyLink: string;
    linkCopied: string;
    plannerLinkBefore: string;
    plannerLinkAfter: string;
    formTitle: string;
    formNote: string;
    noLoginNote: string;
    nameLabel: string;
    artistLabel: string;
    artistPlaceholder: string;
    songTitleLabel: string;
    songTitlePlaceholder: string;
    noteLabel: string;
    notePlaceholder: string;
    submitCta: string;
    errRequired: string;
    sentPrefix: string;
    sentMiddle: string;
    sentDbSuffix: string;
    confirmSentPrefix: string;
    confirmFailedPrefix: string;
    savedDbOnlyPrefix: string;
    emailFailedFallback: string;
    saveFailedFallback: string;
  };
  rsvp: {
    eyebrowPrefix: string;
    title: string;
    introBeforeDeadline: string;
    introMiddle: string;
    introAfterEmail: string;
    directTitle: string;
    directBody: string;
    loadingStatus: string;
    directSendBefore: string;
    directSendAfter: string;
    optionalGoogleSignIn: string;
    currentStatusLabel: string;
    statusAttendingPrefix: string;
    adultsShort: string;
    childrenShort: string;
    statusDeclined: string;
    tableAssignmentPrefix: string;
    attendanceLabel: string;
    attendYes: string;
    attendNo: string;
    nameLabel: string;
    emailLabel: string;
    adultsLabel: string;
    childrenLabel: string;
    stayTitle: string;
    stay27Label: string;
    stay27Sub: string;
    stay28Label: string;
    stay28Sub: string;
    companionsLabel: string;
    companionsPlaceholder: string;
    dietaryLabel: string;
    dietaryPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitAttendNew: string;
    submitAttendUpdate: string;
    submitDeclineNew: string;
    submitDeclineUpdate: string;
    withdrawCta: string;
    openMailAppCta: string;
    errMinPerson: string;
    sentAttendPrefix: string;
    sentDeclinePrefix: string;
    sentDbAttendSuffix: string;
    sentDbDeclineSuffix: string;
    confirmSentPrefix: string;
    confirmSentSuffix: string;
    confirmFailedPrefix: string;
    dbSkippedNotePrefix: string;
    savedDbOnlyPrefix: string;
    mailUnavailableFallback: string;
    sendViaMailSuffix: string;
    saveFailedFallback: string;
    withdrawSuccess: string;
    withdrawFailedFallback: string;
  };
  guestbook: {
    eyebrow: string;
    title: string;
    intro: string;
    noLoginNote: string;
    nameLabel: string;
    relationLabel: string;
    relationDefault: string;
    relationPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitCta: string;
    lockedEyebrow: string;
    lockedNonAdminEyebrow: string;
    lockedTitle: string;
    lockedBodyGuest: string;
    lockedBodyNonAdminBefore: string;
    lockedBodyNonAdminAfter: string;
    loading: string;
    emptyTitle: string;
    emptyBody: string;
    justNow: string;
    deleteAria: string;
    errRequired: string;
    sentPrefix: string;
    sentDbSuffix: string;
    confirmSentPrefix: string;
    confirmFailedPrefix: string;
    savedDbOnlyPrefix: string;
    emailFailedFallback: string;
    saveFailedFallback: string;
    deleteFailedFallback: string;
  };
  pwa: {
    btnEmbedded: string;
    btnInstall: string;
    btnIOS: string;
    closeGuideAria: string;
    guideEyebrow: string;
    guideTitleEmbedded: string;
    guideTitleIOS: string;
    guideTitleDefault: string;
    embeddedNote: string;
    openOwnTab: string;
    embeddedHint: string;
    inAppWarning: string;
    iosStep1: string;
    iosStep2Before: string;
    iosStep2Share: string;
    iosStep3: string;
    defaultIntro: string;
    androidTitle: string;
    androidText: string;
    iphoneTitle: string;
    iphoneText: string;
    understood: string;
    sectionEyebrow: string;
    sectionTitle: string;
    sectionBodyInstalled: string;
    sectionBodyDefault: string;
    sectionEmbeddedWarn: string;
    sectionDevWarn: string;
    shareWhatsapp: string;
    copyLink: string;
    linkCopied: string;
    whatsappMessagePrefix: string;
    offlineBadge: string;
  };
  scheduleItems: Record<string, LocalizedScheduleEntry>;
}

const DE_TRANSLATIONS: TranslationPack = {
  langSwitcherAria: 'Sprache wählen',
  common: {
    optionalGoogle: 'Optional mit Google',
    signIn: 'Anmelden',
    signOut: 'Abmelden',
    coupleSignIn: 'Brautpaar-Anmeldung',
    signInAsCouple: 'Als Brautpaar anmelden',
    signedInAs: 'Angemeldet als',
    copied: 'Kopiert',
    closeWindow: 'Fenster schließen',
    sending: 'Wird gesendet…',
    emailsSendingWait: 'E-Mails werden versendet, bitte kurz warten…',
    invalidEmail: 'Bitte gib eine gültige E-Mail-Adresse ein (z. B. name@beispiel.de).',
    nameAndEmailRequired: 'Bitte gib deinen Namen und deine E-Mail-Adresse ein.',
    atLeastOnePerson: 'Bitte gib mindestens 1 Person (Erwachsene oder Kinder) an.',
    yes: 'Ja',
    no: 'Nein',
    person: 'Person',
    persons: 'Personen',
    adult: 'Erwachsener',
    adults: 'Erwachsene',
    child: 'Kind',
    children: 'Kinder',
    namePlaceholder: 'Vor- und Nachname',
    emailPlaceholder: 'name@beispiel.de',
    fullNamePlaceholder: 'z. B. Clara & Maximilian Becker',
    emailConfirmLabel: 'E-Mail für Bestätigung *',
  },
  passwordGate: {
    eyebrow: 'Private Hochzeitseinladung',
    subtitle:
      '27. – 28. August 2027 · FlowFarm Mairhof, Schluderns. Bitte gib das Einladungspasswort ein, um Programm, Infos und Rückmeldung zu öffnen.',
    passwordLabel: 'Passwort',
    passwordPlaceholder: 'Passwort eingeben',
    unlockCta: 'Einladung öffnen',
    wrongPassword: 'Das Passwort stimmt leider nicht. Bitte versuche es noch einmal.',
    tip: 'Tipp: Sobald du die Seite als Handy-App auf deinem Startbildschirm speicherst, öffnet sie sich direkt ohne erneute Passwort-Eingabe.',
  },
  header: {
    navAria: 'Hauptnavigation',
    invitation: 'Einladung',
    schedule: 'Tagesablauf',
    location: 'Location',
    photos: 'Fotos',
    photosUpload: 'Fotos & Upload',
    musicWishes: 'Musikwünsche',
    guestbook: 'Gästebuch',
    couple: 'Brautpaar',
    coupleArea: 'Brautpaar-Bereich',
    rsvpNow: 'Jetzt zusagen',
    openMenu: 'Menü öffnen',
    closeMenu: 'Menü schließen',
  },
  footer: {
    photos: 'Fotos',
    musicWishes: 'Musikwünsche',
    guestbook: 'Gästebuch',
    rsvp: 'Rückmeldung',
    mobileApp: 'Handy-App',
    coupleArea: 'Brautpaar-Bereich',
  },
  hero: {
    headlineSuffix: 'sagen Ja.',
    intro:
      'laden euch herzlich zu einer unvergesslichen Sommerhochzeit in die FlowFarm Mairhof nach Schluderns ein — mit Trauung bei der hofeigenen Kapelle, Hochzeitsessen im Garten vor der Kirche und Sommernachtsparty im Partyraum mit Ortlerblick.',
    rsvpCta: 'Zusagen',
    photosCta: 'Fotos & Kapelle ansehen',
    rsvpDeadlinePrefix: 'Zusage',
    rsvpDeadlineText: 'vorzugsweise bis 30. Mai 2027',
    photoAlt: 'Gemeinsam lachend',
    photoCaptionSuffix: 'Wir freuen uns auf das Hochzeitswochenende mit euch auf der',
    countdownLabel: 'Countdown bis zur Trauung',
    ourBigDay: 'Unser großer Tag',
    daysShort: 'Tage',
    hoursShort: 'Std',
    minutesShort: 'Min',
    fridayLabel: 'Freitag 27.08. · Anreise & erstes Treffen in der Stube',
    fridayTime: '18:00 Uhr',
    fridaySub: 'Kennenlernen & Abendessen',
    saturdayLabel: 'Samstag 28.08. · Vormittag & Fest',
    saturdaySub: 'Lamas & Massage · Trauung · ab 20:00 Musik',
    dressCodeLabel: 'Dresscode',
    dressCodeValue: 'Festlich Sommerlich · Leichte Naturtöne',
    venueCityValue: 'Schluderns im Vinschgau',
    hourSuffix: ' Uhr',
  },
  story: {
    portraitAlt: 'Gemeinsames Paarfoto am See',
    fig1Suffix: 'am See',
    eyebrow: 'Unsere Geschichte · Hochzeitswochenende',
    title: 'Von unseren ersten gemeinsamen Wegen bis in die FlowFarm Mairhof',
    text: 'Viele gemeinsame Abenteuer, Wanderungen in den Bergen, am Meer, in den Wüsten Arabiens oder in der Stadt der Liebe und unzählige unvergessene Abende mit unseren Liebsten führen uns am 27. und 28. August 2027 nach Schluderns in die FlowFarm Mairhof. Hoch über dem Vinschgau, zwischen der historischen Stube, dem modernen Partyraum und der hofeigenen Kapelle auf der Kapellenwiese möchten wir mit euch gemeinsam Ja sagen und dieses Wochenende mit Blick auf den Ortler feiern.',
    weekendLabel: 'Hochzeitswochenende',
    weekendValue: '27. – 28. August 2027',
    locationLabel: 'Location',
    regionLabel: 'Region',
    scheduleEyebrow: 'Freitag & Samstag',
    scheduleTitle: 'Unser Wochenend-Programm im Überblick',
    lamaCta: 'Für Lamaspaziergang anmelden',
    massageCtaNew: 'Für Massage anmelden',
    massageCtaEdit: 'Massage-Anmeldung bearbeiten',
    registeredPrefix: 'Angemeldet',
    musicCta: 'Wunschlied für die Party ab 20:00 Uhr schicken',
    fig2Alt: 'Historische Stube von 1530 auf der FlowFarm Mairhof für das Kennenlern-Abendessen am Freitag',
    fig2Caption: 'Fig. 2 — Die historische Stube von 1530 für unser Kennenlern-Abendessen am Freitagabend',
    fig2Fallback: 'Historische Stube · Freitag',
    fig3Alt: 'Blick in die festlich mit Rosen geschmückte hofeigene Kapelle der FlowFarm Mairhof',
    fig3Caption: 'Fig. 3 — Die hofeigene Kapelle auf dem Mairhof, bereit für unsere Trauung am Samstag',
    fig3Fallback: 'Kapelle · FlowFarm Mairhof',
    fig4Alt: 'Lichtdurchfluteter Panoramaraum der FlowFarm Mairhof mit Blick über den Vinschgau',
    fig4Caption: 'Fig. 4 — Lichtdurchfluteter Panoramaraum (Schlechtwetter-Alternative) mit Blick über den Vinschgau',
    fig4Fallback: 'Panoramaraum · FlowFarm Mairhof',
  },
  massageModal: {
    eyebrow: 'Samstag, 28.08.2027 · 10:00 – 13:00 Uhr · Bis spätestens 31. Juli 2027',
    title: 'Massage-Voranmeldung',
    intro: 'Parallel zum Lamaspaziergang planen wir ein Massage-Angebot auf dem Mairhof. Es steht auch Gästen ohne Übernachtung offen. Bitte meldet euch bis spätestens 31. Juli 2027 an — es findet statt, sobald sich genügend Personen vormerken, und wir geben euch rechtzeitig Bescheid!',
    noLoginNote: 'Ohne Anmeldung möglich · Bestätigung per E-Mail',
    nameLabel: 'Dein Name *',
    personCountLabel: 'Personenanzahl',
    windowLabel: 'Wunschzeitfenster',
    notesLabel: 'Hinweis / Wunsch (optional)',
    notesPlaceholder: 'z. B. Nacken/Rücken oder Name der zweiten Person',
    submitNew: 'Verbindlich vormerken',
    submitUpdate: 'Voranmeldung aktualisieren',
    cancelCta: 'Vormerkung stornieren',
    canceledSuccess: 'Deine Massage-Anmeldung wurde storniert.',
    savedEmailSent: 'Deine Massage-Voranmeldung wurde an {email} gesendet',
    savedInAppSuffix: ' und in der App gespeichert',
    confirmSentPrefix: 'Eine Bestätigung ging an',
    confirmFailedPrefix: 'Bestätigungs-E-Mail an',
    savedOnlyPrefix: 'In der App gespeichert. ',
    saveErrorFallback: 'Anmeldung konnte nicht gespeichert werden.',
    windows: {
      flexibel: 'Flexibel (10:00 – 13:00 Uhr)',
      '10:00-11:00': '10:00 – 11:00 Uhr',
      '11:00-12:00': '11:00 – 12:00 Uhr',
      '12:00-13:00': '12:00 – 13:00 Uhr',
    },
  },
  lamaModal: {
    eyebrow: 'Samstag, 28.08.2027 · 10:00 – 11:30 Uhr',
    title: 'Lamaspaziergang-Anmeldung',
    intro: 'Meldet euch kurz ohne Anmeldung für unseren gemeinsamen Spaziergang mit den Lamas an — er steht auch Gästen ohne Übernachtung offen. Ihr bekommt sofort eine Bestätigung per E-Mail.',
    adultsLabel: 'Anzahl Erwachsene',
    childrenLabel: 'Anzahl Kinder',
    notesLabel: 'Hinweis (optional)',
    notesPlaceholder: 'z. B. Alter der Kinder oder Kinderwagen',
    submitCta: 'Für Lamaspaziergang anmelden',
    savedEmailSent: 'Deine Anmeldung für den Lamaspaziergang wurde an {email} gesendet',
    savedInAppSuffix: ' und in der Liste gespeichert',
    confirmSentPrefix: 'Eine Bestätigung ging an',
    confirmFailedPrefix: 'Bestätigungs-E-Mail an',
    savedOnlyPrefix: 'In der App gespeichert. ',
    saveErrorFallback: 'Anmeldung fehlgeschlagen.',
  },
  location: {
    eyebrow: 'Praktische Hinweise · Gästeinfo',
    title: 'Location, Anreise & Übernachtung',
    tablistAria: 'Details zur Location',
    tabs: {
      venue: 'Hof & Garten',
      travel: 'Anreise & Parken',
      hotels: 'Hotels & Unterkünfte',
      registry: 'Wunschliste',
    },
    venueDescription:
      'Der jahrhundertealte Bergbauernhof in Gschneir auf rund 1.350 m Höhe verbindet die historische Stube aus dem Jahr 1530 mit einem lichtdurchfluteten modernen Partyraum sowie einer eigenen Kapelle auf der Kapellenwiese — mit freiem Blick auf Ortler und Stilfser Joch. Für die Wiese rund um die Kapelle empfehlen wir bequeme Blockabsätze oder flache Schuhe.',
    copyAddress: 'Adresse kopieren',
    badWeatherTitle: 'Kapelle & Schlechtwetter-Plan',
    badWeatherText:
      'Bei Bergwetter weichen wir von der Kapellenwiese direkt in den überdachten Partyraum und die historische Stube aus.',
    tempTitle: 'Abendtemperaturen auf 1.350 m',
    tempText:
      'In Gschneir oberhalb von Schluderns wird es abends angenehm frisch — bitte denkt an eine warme Jacke oder ein Schultertuch für die Sternennacht.',
    carEyebrow: 'Mit dem Auto',
    carTitle: 'Über Reschenpass oder Meran',
    carText:
      'Anfahrt aus Norden über den Reschenpass (SS40) oder aus Süden über Bozen und Meran (SS38). Direkt an der FlowFarm Mairhof stehen ausreichend kostenfreie Parkplätze zur Verfügung.',
    trainEyebrow: 'Mit der Bahn',
    trainTitle: 'Bahnhof Schluderns (Vinschgau)',
    trainText:
      'Bequeme Anbindung mit der Vinschger Bahn ab Meran bzw. Mals direkt bis zum Bahnhof Schluderns. Von dort sind es nur wenige Gehminuten oder eine kurze Fahrt zum Mairhof.',
    returnEyebrow: 'Rückweg am Abend',
    returnTitle: 'Alles in Fußdistanz',
    returnText:
      'Alle drei Unterkünfte sind vom Mairhof aus bequem zu Fuß erreichbar — ihr könnt also den ganzen Abend entspannt mit uns feiern.',
    hotelsIntro1:
      'Alle drei Unterkünfte sind in Fußdistanz erreichbar. Die Zuweisung erfolgt durch das Brautpaar unter Berücksichtigung spezifischer Bedürfnisse (z. B. Kinder und Senioren).',
    hotelsIntro2Before: 'Die indikativen Kosten liegen bei ca.',
    hotelsIntro2Cost: '80 € / Nacht',
    hotelsIntro2After: 'Die genauen Kosten werden mit der Reservierung kommuniziert.',
    mairhofMeta: 'Direkt auf dem Hof · Unter einem Dach',
    mairhofDesc:
      'Für den engsten Kreis stehen die stilvollen Suiten direkt auf der FlowFarm Mairhof inklusive regionalem Bio-Frühstück zur Verfügung.',
    ortlerblickMeta: 'Gschneir & Umgebung · Fußdistanz',
    ortlerblickDesc:
      'In unmittelbarer Nachbarschaft in Gschneir und Umgebung gibt es gemütliche Zimmer und Pensionen in angenehmer Fußdistanz zum Mairhof.',
    palihofMeta: 'Gschneir · Fußdistanz',
    palihofDesc:
      'Charmante Unterkunft in Gschneir in Fußdistanz zum Hochzeitsort — mit eigenem Buschenschank und warmer Küche, ideal für ein entspanntes Wochenende im Vinschgau.',
    registryTitle: 'Geschenke & Flitterwochen',
    registryText:
      'Eure Anwesenheit auf dem Mairhof in Schluderns ist für Tereza & Markus das schönste Geschenk. Wer uns darüber hinaus eine Freude bereiten möchte, unterstützt unsere geplante Hochzeitsreise.',
    registryNote:
      'Für Überraschungen, Programmpunkte oder Fragen wendet euch gerne vorab direkt an unsere Trauzeugen oder schreibt uns über das Rückmeldeformular.',
  },
  gallery: {
    eyebrow: 'FlowFarm Mairhof & Kapelle · Erinnerungen teilen',
    title: 'Hochzeitsfotos & Upload',
    filterAria: 'Fotos nach Bereich filtern',
    allTab: 'Alle',
    categories: {
      archiv: 'Aus Archiv & Leben',
      kapelle: 'Kapelle & Trauung',
      empfang: 'Sektempfang & Hof',
      dinner: 'Dinner & Partyraum',
      feier: 'Feier & Tanz',
      portrait: 'Brautpaar & Gäste',
    },
    shareTitle: 'Fotos mit {couple} teilen',
    shareSubtitlePrefix: 'Einfach Name, E-Mail-Adresse und bis zu',
    shareSubtitleSuffix: 'Fotos anhängen — ohne Anmeldung.',
    archiveNoticeLead: 'Aus Archiv & Leben:',
    archiveNoticeBody:
      'Ab sofort können hier alte Fotos sowie schöne Erinnerungen mit Tereza und/oder Markus hochgeladen werden — die hochgeladenen Fotos werden während der Party projiziert.',
    nameLabel: 'Vor- und Nachname *',
    emailLabel: 'E-Mail-Adresse *',
    fileLabelPrefix: 'Foto-Anhang (JPG, PNG oder WebP · max.',
    fileLabelSuffix: 'Fotos) *',
    dropTitleEmpty: 'Fotos hierher ziehen oder auswählen',
    dropTitleSelectedOne: 'Foto ausgewählt',
    dropTitleSelectedMany: 'Fotos ausgewählt',
    dropSubEmpty: 'Klicken, um Bilder vom Smartphone oder Computer anzuhängen',
    clearSelection: 'Auswahl entfernen',
    submitCta: 'Fotos absenden',
    uploadingCta: 'Wird hochgeladen…',
    uploadingWait: 'Fotos werden hochgeladen & versendet, bitte kurz warten…',
    lockedEyebrow: 'Geschützte Ansicht · Nur für das Brautpaar',
    lockedNonAdminEyebrow: 'Zugriff nur für das Brautpaar',
    lockedTitle: 'Galerie nur mit Brautpaar-Anmeldung einsehbar',
    lockedBodyGuest:
      'Eure eigenen Schnappschüsse könnt ihr oben ganz ohne Anmeldung abschicken. Das Ansehen aller Hochzeitsfotos ist ausschließlich mit dem Brautpaar-Konto möglich.',
    lockedBodyNonAdminBefore: 'Du bist aktuell als',
    lockedBodyNonAdminAfter:
      'angemeldet. Fotos hochladen kannst du oben jederzeit — die Ansicht der gesamten Galerie ist aus Datenschutzgründen ausschließlich für das Brautpaar-Konto freigeschaltet.',
    loading: 'Hochzeitsfotos werden geladen…',
    emptyTitle: 'In dieser Kategorie gibt es noch keine Fotos',
    emptyBody: 'Ladet hier am Hochzeitswochenende gerne die ersten Aufnahmen hoch!',
    deleteAria: 'Foto löschen',
    closePreviewAria: 'Vorschau schließen',
    takenByPrefix: 'Aufgenommen von',
    errNameEmail: 'Bitte gib deinen Vor- und Nachnamen sowie deine E-Mail-Adresse ein.',
    errNoFile: 'Bitte wähle mindestens ein Foto als Anhang aus.',
    errMaxFiles: 'Du kannst pro Versand maximal {max} Fotos anhängen.',
    errType: 'Bitte wähle nur Bilddateien (JPG, PNG oder WebP) aus.',
    sentOne: 'Dein Foto wurde',
    sentMany: 'Deine {count} Fotos wurden',
    sentEmailSuffix: 'per E-Mail an {email} gesendet',
    sentDbSuffix: ' und in der geschützten Hochzeitsgalerie gespeichert',
    confirmSentPrefix: ' Eine Bestätigung wurde an',
    confirmFailedPrefix: ' Hinweis: Die Bestätigungs-E-Mail an',
    partialDbWarning: ' (Hinweis: Galerie-Speicherung teilweise übersprungen.)',
    savedDbOnlySuffix: ' sicher für das Brautpaar in der Hochzeitsgalerie gespeichert.',
    emailNotSentFallback: 'Die E-Mail-Benachrichtigung konnte gerade nicht zusätzlich gesendet werden.',
    uploadFailedFallback: 'Upload fehlgeschlagen.',
    deleteFailedFallback: 'Foto konnte nicht gelöscht werden.',
    downloadAllCta: 'Alle Fotos herunterladen',
    downloadingAllCta: 'ZIP wird erstellt…',
    downloadAllEmpty: 'Noch keine Gäste-Fotos zum Herunterladen vorhanden.',
    downloadAllSuccess: '{count} Fotos als ZIP heruntergeladen.',
    downloadAllPartial:
      '{downloaded} von {total} Fotos heruntergeladen ({failed} konnten nicht geladen werden).',
    curatedCaptions: {
      'mairhof-garten-ortler': 'Blick aus dem Garten der FlowFarm Mairhof über Schluderns auf den Ortler',
      'mairhof-panorama': 'FlowFarm Mairhof in Gschneir — Hofansicht mit historischem Holzbau & Partyraum',
      'mairhof-kapelle-aussen': 'Die hofeigene Kapelle mit Glockenturm und Kapellengarten in Schluderns',
      'mairhof-kapelle-innen': 'Blick in die festlich mit Rosen geschmückte Mairhof-Kapelle',
      'mairhof-kapelle-tuer': 'Offene Kapellentür mit Rosenstrauß und Ausblick in die Vinschger Bergwelt',
      'mairhof-partyraum': 'Lichtdurchfluteter Panoramaraum mit Blick über das Tal',
      'mairhof-stube': 'Die historische Stube von 1530 auf der FlowFarm Mairhof',
      'tereza-markus-portrait': 'Tereza & Markus — Wir freuen uns auf das Wochenende mit euch',
      'tereza-markus-portrait-lachen': 'Tereza & Markus — Gemeinsam lachen',
    },
  },
  songs: {
    eyebrow: 'Samstag ab 20:00 Uhr · Bitte bis spätestens 20. August 2027 schicken',
    title: 'Eure Wunschlieder für die Party',
    intro:
      'Ab 20:00 Uhr heißt es freie Musik im Partyraum und auf dem Hof. Bitte schickt uns eure Wunschlieder spätestens bis zum 20. August 2027 ganz ohne Anmeldung über das Formular — ihr erhaltet eine persönliche Bestätigung per E-Mail.',
    copyLink: 'Musikwunsch-Link teilen',
    linkCopied: 'Direktlink kopiert',
    plannerLinkBefore: 'Alle',
    plannerLinkAfter: 'Wunschlieder im Brautpaar-Planer herunterladen →',
    formTitle: 'Wunschlied einreichen',
    formNote:
      'Die komplette Liste bleibt beim Brautpaar — bitte bis spätestens 20. August 2027 schicken. Du bekommst eine E-Mail-Bestätigung.',
    noLoginNote: 'Ohne Anmeldung möglich · Bestätigung per E-Mail',
    nameLabel: 'Dein Name *',
    artistLabel: 'Interpret / Band *',
    artistPlaceholder: 'z. B. Queen, Seeed, Fleetwood Mac',
    songTitleLabel: 'Songtitel *',
    songTitlePlaceholder: 'Titel des Liedes',
    noteLabel: 'Kurzer Hinweis (optional)',
    notePlaceholder: 'z. B. Für später zum Mitsingen',
    submitCta: 'Wunschlied abschicken',
    errRequired: 'Bitte fülle Name, E-Mail, Interpret und Songtitel aus.',
    sentPrefix: 'Vielen Dank! Dein Musikwunsch',
    sentMiddle: 'wurde an',
    sentDbSuffix: ' und in der Liste gespeichert',
    confirmSentPrefix: 'Du hast eine Bestätigungs-E-Mail an',
    confirmFailedPrefix: 'Hinweis: Bestätigungs-E-Mail an',
    savedDbOnlyPrefix: 'Dein Musikwunsch wurde in der App gespeichert. ',
    emailFailedFallback: 'E-Mail konnte nicht versendet werden.',
    saveFailedFallback: 'Wunschlied konnte nicht gespeichert werden.',
  },
  rsvp: {
    eyebrowPrefix: 'Rückmeldung · Zusage',
    title: 'Seid ihr dabei?',
    introBeforeDeadline: 'Bitte gebt uns eure Zusage',
    introMiddle:
      'kurz über das Formular bekannt — mit wie vielen Erwachsenen und Kindern ihr kommt und an welchen Nächten (27. oder 28. August) ihr eine Übernachtung benötigt. Eure Antwort wird automatisch an',
    introAfterEmail:
      'geschickt — und ihr erhaltet eine Bestätigungs-E-Mail an eure angegebene Adresse.',
    directTitle: 'Direkt & unkompliziert',
    directBody:
      'Ihr könnt das Formular direkt ohne Anmeldung ausfüllen und absenden — eure Rückmeldung wird automatisch per E-Mail geschickt und in unserer Gästeliste gespeichert. Wenn ihr eure Zusage später selbst bearbeiten oder zurückziehen möchtet, könnt ihr euch optional mit Google anmelden.',
    loadingStatus: 'Rückmeldestatus wird geladen…',
    directSendBefore: 'Wird direkt an',
    directSendAfter: 'gesendet',
    optionalGoogleSignIn: 'Optional mit Google anmelden',
    currentStatusLabel: 'Aktueller Status:',
    statusAttendingPrefix: 'Zugesagt',
    adultsShort: 'Erw.',
    childrenShort: 'Ki.',
    statusDeclined: 'Leider abgesagt',
    tableAssignmentPrefix: 'Tischzuweisung:',
    attendanceLabel: 'Teilnahme',
    attendYes: 'Wir sagen herzlich zu',
    attendNo: 'Leider verhindert',
    nameLabel: 'Vor- und Nachname *',
    emailLabel: 'E-Mail für Rückfragen *',
    adultsLabel: 'Anzahl Erwachsene *',
    childrenLabel: 'Anzahl Kinder',
    stayTitle: 'Übernachtung',
    stay27Label: 'Übernachtung am 27. August 2027',
    stay27Sub: 'Freitag auf Samstag',
    stay28Label: 'Übernachtung am 28. August 2027',
    stay28Sub: 'Samstag auf Sonntag',
    companionsLabel: 'Namen der Begleitpersonen / Kinder (optional)',
    companionsPlaceholder: 'Falls mehr als 1 Person',
    dietaryLabel: 'Allergien & Hinweise',
    dietaryPlaceholder: 'z. B. Laktosefrei, Kinderbett',
    notesLabel: 'Persönliche Nachricht an das Brautpaar',
    notesPlaceholder: 'Optionaler Hinweis oder persönliche Worte…',
    submitAttendNew: 'Zusagen',
    submitAttendUpdate: 'Zusage aktualisieren',
    submitDeclineNew: 'Rückmeldung absenden',
    submitDeclineUpdate: 'Absage aktualisieren',
    withdrawCta: 'Rückmeldung zurückziehen',
    openMailAppCta: 'Per E-Mail-App senden',
    errMinPerson: 'Bitte gib mindestens 1 Person (Erwachsene oder Kinder) an.',
    sentAttendPrefix: 'Vielen Dank! Deine Zusage wurde automatisch per E-Mail an',
    sentDeclinePrefix: 'Vielen Dank für deine Rückmeldung! Sie wurde automatisch per E-Mail an',
    sentDbAttendSuffix: ' und in der Gästeliste gespeichert',
    sentDbDeclineSuffix: ' und gespeichert',
    confirmSentPrefix: ' Eine Bestätigung wurde außerdem an',
    confirmSentSuffix: 'gesendet (bitte ggf. auch im Spam-Ordner nachsehen).',
    confirmFailedPrefix: ' Hinweis: Die Bestätigungs-E-Mail an',
    dbSkippedNotePrefix: ' (Hinweis: Gästelisten-Speicherung in der App übersprungen:',
    savedDbOnlyPrefix: 'Deine Rückmeldung wurde in der App gespeichert. ',
    mailUnavailableFallback: 'Automatischer E-Mail-Versand derzeit nicht erreichbar.',
    sendViaMailSuffix: ' Du kannst sie direkt über dein E-Mail-Programm senden:',
    saveFailedFallback: 'Speichern fehlgeschlagen.',
    withdrawSuccess: 'Deine gespeicherte Rückmeldung wurde entfernt.',
    withdrawFailedFallback: 'Löschen fehlgeschlagen.',
  },
  guestbook: {
    eyebrow: 'Glückwünsche · Für das Erinnerungsbuch',
    title: 'Digitales Gästebuch',
    intro:
      'Hinterlasst uns ganz ohne Anmeldung ein paar persönliche Zeilen, Tipps für die Ehe oder gemeinsame Erinnerungen — ihr bekommt anschließend eine Bestätigung per E-Mail.',
    noLoginNote: 'Ohne Anmeldung möglich · Nur für das Brautpaar sichtbar',
    nameLabel: 'Dein Name *',
    relationLabel: 'Woher kennt ihr das Brautpaar? *',
    relationDefault: 'Freunde des Brautpaars',
    relationPlaceholder: 'z. B. Familie, Freunde, Vinschgau, Nachbarschaft',
    messageLabel: 'Eure Nachricht *',
    messagePlaceholder: 'Alles Liebe für euren gemeinsamen Weg…',
    submitCta: 'Glückwunsch absenden',
    lockedEyebrow: 'Geschützte Ansicht · Nur für das Brautpaar',
    lockedNonAdminEyebrow: 'Zugriff nur für das Brautpaar',
    lockedTitle: 'Gästebuch-Einträge nur mit Brautpaar-Anmeldung einsehbar',
    lockedBodyGuest:
      'Eure Glückwünsche könnt ihr links ganz ohne Anmeldung abschicken. Alle Einträge bleiben privat und sind ausschließlich mit dem Brautpaar-Konto sichtbar.',
    lockedBodyNonAdminBefore: 'Du bist aktuell als',
    lockedBodyNonAdminAfter:
      'angemeldet. Einen neuen Glückwunsch kannst du links jederzeit abschicken — die gesammelten Einträge sind aus Datenschutzgründen ausschließlich für das Brautpaar-Konto freigeschaltet.',
    loading: 'Gästebuch-Einträge werden geladen…',
    emptyTitle: 'Noch keine Glückwünsche eingetragen',
    emptyBody: 'Macht den Anfang und hinterlasst die erste Nachricht für das Brautpaar.',
    justNow: 'Gerade eben',
    deleteAria: 'Eintrag löschen',
    errRequired: 'Bitte gib deinen Namen, deine E-Mail-Adresse und eine Nachricht ein.',
    sentPrefix: 'Vielen Dank für deine lieben Worte! Dein Eintrag wurde an',
    sentDbSuffix: ' und sicher für das Brautpaar im Gästebuch gespeichert',
    confirmSentPrefix: 'Du hast eine Bestätigung an',
    confirmFailedPrefix: 'Hinweis: Bestätigungs-E-Mail an',
    savedDbOnlyPrefix: 'Dein Eintrag wurde sicher für das Brautpaar im Gästebuch gespeichert. ',
    emailFailedFallback: 'E-Mail konnte gerade nicht gesendet werden.',
    saveFailedFallback: 'Eintrag konnte nicht gespeichert werden.',
    deleteFailedFallback: 'Eintrag konnte nicht gelöscht werden.',
  },
  pwa: {
    btnEmbedded: 'App separat öffnen & installieren',
    btnInstall: 'Als Handy-App installieren',
    btnIOS: 'Auf iPhone als App sichern',
    closeGuideAria: 'Anleitung schließen',
    guideEyebrow: 'Tereza & Markus · Hochzeitsapp',
    guideTitleEmbedded: 'Zuerst im eigenen Tab öffnen',
    guideTitleIOS: 'Auf dem iPhone installieren',
    guideTitleDefault: 'Als Handy-App installieren',
    embeddedNote:
      'Die Einladung wird gerade eingebettet angezeigt. Bitte öffne sie zuerst im eigenen Browser-Tab, bevor du sie installierst.',
    openOwnTab: 'Hochzeitsapp jetzt im eigenen Tab öffnen',
    embeddedHint:
      'Tippe dort danach auf „Als Handy-App installieren“ bzw. im Chrome-/Safari-Menü auf „App installieren“ / „Zum Home-Bildschirm“.',
    inAppWarning:
      'Du öffnest die Seite gerade innerhalb von WhatsApp/einer App. Tippe zuerst oben oder unten auf das Menü und wähle „In Safari öffnen“ bzw. „Im Browser öffnen“, damit die App installiert werden kann.',
    iosStep1:
      'Öffne den App-Link direkt in Safari (falls aus WhatsApp geöffnet, zuerst rechts unten auf das Safari-Symbol tippen).',
    iosStep2Before: 'Tippe unten in der Leiste auf das Symbol',
    iosStep2Share: 'Teilen',
    iosStep3: 'Scrolle etwas nach unten und tippe auf „Zum Home-Bildschirm“.',
    defaultIntro:
      'Öffne den direkten App-Link im Browser auf deinem Smartphone, um das App-Symbol auf deinen Startbildschirm zu legen:',
    androidTitle: 'Android (Chrome)',
    androidText:
      'Über das Drei-Punkte-Menü „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.',
    iphoneTitle: 'iPhone & iPad (Safari)',
    iphoneText:
      'In Safari öffnen, unten auf Teilen tippen und „Zum Home-Bildschirm“ wählen.',
    understood: 'Verstanden',
    sectionEyebrow: 'Für Smartphone & unterwegs · Offline-fähig',
    sectionTitle: 'Unsere Hochzeitsapp für euer Handy',
    sectionBodyInstalled:
      'Du nutzt bereits die installierte App-Version. Kopiere den Link hier, um ihn direkt an Familie und Gäste per WhatsApp weiterzuleiten.',
    sectionBodyDefault:
      'Speichert euch die Einladung mit Programm, Adresse, Fotos und Musikwünschen als App direkt auf dem Startbildschirm — oder teilt den öffentlichen App-Link per WhatsApp.',
    sectionEmbeddedWarn:
      'Wichtig für Chrome-Installation: Öffnet die App vor der Installation über den Button im eigenen Browser-Tab.',
    sectionDevWarn:
      'Hinweis für den Versand per WhatsApp: Diese Bearbeitungs-Vorschau ist nur für euch sichtbar. Öffnet eure veröffentlichte GitHub-Pages-Adresse (github.io), um den Link an alle Gäste zu verschicken.',
    shareWhatsapp: 'Per WhatsApp teilen',
    copyLink: 'App-Link kopieren',
    linkCopied: 'App-Link kopiert',
    whatsappMessagePrefix:
      'Hier ist die Hochzeitsapp von Tereza & Markus (27.–28.08.2027 auf dem Mairhof in Schluderns) – direkt im Browser öffnen & aufs Handy speichern:',
    offlineBadge: 'Offline-Modus · Gespeicherte Infos verfügbar',
  },
  scheduleItems: {
    '01-freitag-ankunft': {
      day: 'Freitag, 27.08.2027',
      time: 'Nachmittags',
      title: 'Ankunft der Übernachtungsgäste',
      location: 'FlowFarm Mairhof · Zimmer & Hof',
      description:
        'Entspannte Anreise im Weiler Gschneir für alle Gäste, die bereits am Freitag auf dem Mairhof oder in der Umgebung übernachten.',
    },
    '02-freitag-kennenlernen': {
      day: 'Freitag, 27.08.2027',
      time: '18:00 Uhr',
      title: 'Erstes gemeinsames Kennenlernen beim Abendessen',
      location: 'Historische Stube von 1530',
      description:
        'Gemütlicher Auftakt ins Hochzeitswochenende: Wir treffen uns zum ersten Kennenlernen und gemeinsamen Abendessen in der historischen Stube.',
    },
    '03-samstag-lama': {
      day: 'Samstag, 28.08.2027',
      time: '10:00 – 11:30 Uhr',
      title: 'Lamaspaziergang mit Kindern',
      location: 'Hof & Wiesen rund um Gschneir',
      description:
        'Gemeinsamer Vormittagsspaziergang mit den Lamas über die sonnigen Wiesen — ein besonderes Erlebnis für Kinder, Familien und Naturfreunde. Das Angebot steht auch Gästen ohne Übernachtung offen.',
    },
    '04-samstag-massage': {
      day: 'Samstag, 28.08.2027',
      time: '10:00 – 13:00 Uhr',
      title: 'Entspannende Massage (auf Voranmeldung)',
      location: 'Ruhebereich · FlowFarm Mairhof',
      description:
        'Parallel zum Lamaspaziergang könnt ihr euch verwöhnen lassen — das Angebot steht auch Gästen ohne Übernachtung offen und findet statt, sofern sich genügend Personen bis spätestens 31. Juli 2027 anmelden.',
    },
    '05-samstag-ankunft': {
      day: 'Samstag, 28.08.2027',
      time: '14:00 Uhr',
      title: 'Vorbereitung zur Zeremonie, Ankunft letzter Tagesgäste',
      location: 'Hofgarten & Terrasse',
      description: 'Herzliches Willkommen für alle Hochzeitsgäste.',
    },
    '06-samstag-trauung': {
      day: 'Samstag, 28.08.2027',
      time: '14:30 Uhr',
      title: 'Trauung bei der hofeigenen Kapelle',
      location: 'Kapelle & Kapellenwiese',
      description:
        'Die feierliche Zeremonie von Tereza & Markus in der historischen Dreifaltigkeitskapelle des Weilers Gschneir mit Ringtausch und Musik.',
    },
    '07-samstag-empfang': {
      day: 'Samstag, 28.08.2027',
      time: '15:30 Uhr',
      title: 'Sektempfang & Hochzeitstorte',
      location: 'Garten vor der Kirche',
      description:
        'Anschnitt der Hochzeitstorte, Kaffee und gemeinsame Erinnerungsfotos vor der Bergkulisse.',
    },
    '08-samstag-dinner': {
      day: 'Samstag, 28.08.2027',
      time: 'ab 16:30 Uhr',
      title: 'Hochzeitsessen im Garten',
      location: 'Garten vor der Kirche',
      description:
        'Regionales Essen im Garten vor der Kirche, begleitet von ausgesuchten Südtiroler Weinen.',
    },
    '09-samstag-musik': {
      day: 'Samstag, 28.08.2027',
      time: 'ab 20:00 Uhr',
      title: 'Musik, Tanz & Sommernachtsparty',
      location: 'Partyraum & Hof',
      description:
        'Ab 20:00 Uhr starten wir in die lange Partynacht mit freier Musik — schickt uns eure Wunschlieder bitte bis spätestens 20. August 2027 für die Playlist!',
    },
  },
};

const CS_TRANSLATIONS: TranslationPack = {
  langSwitcherAria: 'Vybrat jazyk',
  common: {
    optionalGoogle: 'Volitelně přes Google',
    signIn: 'Přihlásit se',
    signOut: 'Odhlásit se',
    coupleSignIn: 'Přihlášení pro novomanžele',
    signInAsCouple: 'Přihlásit se jako novomanželé',
    signedInAs: 'Přihlášeno jako',
    copied: 'Zkopírováno',
    closeWindow: 'Zavřít okno',
    sending: 'Odesílání…',
    emailsSendingWait: 'E-maily se odesílají, prosím chvíli počkejte…',
    invalidEmail: 'Zadejte prosím platnou e-mailovou adresu (např. jmeno@priklad.cz).',
    nameAndEmailRequired: 'Zadejte prosím své jméno a e-mailovou adresu.',
    atLeastOnePerson: 'Zadejte prosím alespoň 1 osobu (dospělého nebo dítě).',
    yes: 'Ano',
    no: 'Ne',
    person: 'osoba',
    persons: 'osob',
    adult: 'dospělý',
    adults: 'dospělých',
    child: 'dítě',
    children: 'dětí',
    namePlaceholder: 'Jméno a příjmení',
    emailPlaceholder: 'jmeno@priklad.cz',
    fullNamePlaceholder: 'např. Klára & Martin Novákovi',
    emailConfirmLabel: 'E-mail pro potvrzení *',
  },
  passwordGate: {
    eyebrow: 'Soukromá svatební pozvánka',
    subtitle:
      '27. – 28. srpna 2027 · FlowFarm Mairhof, Sluderno (Schluderns). Zadejte prosím heslo z pozvánky pro zobrazení programu, informací a potvrzení účasti.',
    passwordLabel: 'Heslo',
    passwordPlaceholder: 'Zadejte heslo',
    unlockCta: 'Otevřít pozvánku',
    wrongPassword: 'Heslo bohužel nesouhlasí. Zkuste to prosím znovu.',
    tip: 'Tip: Jakmile si stránku uložíte jako mobilní aplikaci na domovskou obrazovku, otevře se příště přímo bez zadávání hesla.',
  },
  header: {
    navAria: 'Hlavní navigace',
    invitation: 'Pozvánka',
    schedule: 'Program',
    location: 'Místo',
    photos: 'Fotky',
    photosUpload: 'Fotky & nahrávání',
    musicWishes: 'Hudební přání',
    guestbook: 'Kniha hostů',
    couple: 'Novomanželé',
    coupleArea: 'Sekce pro novomanžele',
    rsvpNow: 'Potvrdit účast',
    openMenu: 'Otevřít menu',
    closeMenu: 'Zavřít menu',
  },
  footer: {
    photos: 'Fotky',
    musicWishes: 'Hudební přání',
    guestbook: 'Kniha hostů',
    rsvp: 'Potvrzení účasti',
    mobileApp: 'Mobilní aplikace',
    coupleArea: 'Sekce pro novomanžele',
  },
  hero: {
    headlineSuffix: 'si říkají ano.',
    intro:
      'vás srdečně zvou na nezapomenutelnou letní svatbu na FlowFarm Mairhof ve Sludernu (Schluderns) — s obřadem v historické kapli u statku, svatební hostinou v zahradě před kostelíkem a letní party v party místnosti s výhledem na Ortler.',
    rsvpCta: 'Potvrdit účast',
    photosCta: 'Zobrazit fotky a kapli',
    rsvpDeadlinePrefix: 'Potvrzení účasti',
    rsvpDeadlineText: 'ideálně do 30. května 2027',
    photoAlt: 'Společný smích',
    photoCaptionSuffix: 'Těšíme se na svatební víkend s vámi na',
    countdownLabel: 'Odpočet do obřadu',
    ourBigDay: 'Náš velký den',
    daysShort: 'dní',
    hoursShort: 'hod',
    minutesShort: 'min',
    fridayLabel: 'Pátek 27. 8. · Příjezd a první setkání ve světnici',
    fridayTime: '18:00',
    fridaySub: 'Seznámení a večeře',
    saturdayLabel: 'Sobota 28. 8. · Dopoledne a oslava',
    saturdaySub: 'Lamy a masáže · Obřad · od 20:00 hudba',
    dressCodeLabel: 'Dress code',
    dressCodeValue: 'Slavnostně letní · Přírodní tóny',
    venueCityValue: 'Sluderno (Schluderns) v údolí Vinschgau',
    hourSuffix: '',
  },
  story: {
    portraitAlt: 'Společná fotografie u jezera',
    fig1Suffix: 'u jezera',
    eyebrow: 'Náš příběh · Svatební víkend',
    title: 'Od našich prvních společných cest až na FlowFarm Mairhof',
    text: 'Mnoho společných dobrodružství, túr v horách, dnů u moře, v arabských pouštích i ve městě lásky a bezpočet nezapomenutelných večerů s našimi nejbližšími nás ve dnech 27. a 28. srpna 2027 přivádí do Sluderna na FlowFarm Mairhof. Vysoko nad údolím Vinschgau, mezi historickou světnicí, moderní party místností a kaplí Nejsvětější Trojice, si chceme říct ano a oslavit tento víkend s výhledem na Ortler.',
    weekendLabel: 'Svatební víkend',
    weekendValue: '27. – 28. srpna 2027',
    locationLabel: 'Místo',
    regionLabel: 'Region',
    scheduleEyebrow: 'Pátek a sobota',
    scheduleTitle: 'Přehled našeho víkendového programu',
    lamaCta: 'Přihlásit se na procházku s lamami',
    massageCtaNew: 'Přihlásit se na masáž',
    massageCtaEdit: 'Upravit registraci na masáž',
    registeredPrefix: 'Přihlášeno',
    musicCta: 'Poslat přání na písničku pro party od 20:00',
    fig2Alt: 'Historická světnice z roku 1530 na FlowFarm Mairhof pro páteční večeři',
    fig2Caption: 'Fig. 2 — Historická světnice z roku 1530 pro páteční společnou večeři',
    fig2Fallback: 'Historická světnice · Pátek',
    fig3Alt: 'Pohled do slavnostně vyzdobené kaple na FlowFarm Mairhof',
    fig3Caption: 'Fig. 3 — Kaple u statku Mairhof připravená na náš sobotní obřad',
    fig3Fallback: 'Kaple · FlowFarm Mairhof',
    fig4Alt: 'Prosvětlený panoramatický prostor na FlowFarm Mairhof s výhledem na údolí Vinschgau',
    fig4Caption: 'Fig. 4 — Prosvětlený panoramatický prostor (varianta při nepřízni počasí) s výhledem na údolí',
    fig4Fallback: 'Panoramatický prostor · FlowFarm Mairhof',
  },
  massageModal: {
    eyebrow: 'Sobota 28. 8. 2027 · 10:00 – 13:00 · Nejpozději do 31. července 2027',
    title: 'Předběžná registrace na masáž',
    intro: 'Souběžně s procházkou s lamami plánujeme na Mairhofu masáže. Nabídka je otevřená i pro hosty bez ubytování. Přihlaste se prosím nejpozději do 31. července 2027 — masáže proběhnou při dostatečném počtu zájemců a dáme vám včas vědět!',
    noLoginNote: 'Bez přihlášení · Potvrzení e-mailem',
    nameLabel: 'Vaše jméno *',
    personCountLabel: 'Počet osob',
    windowLabel: 'Preferovaný čas',
    notesLabel: 'Poznámka / přání (volitelné)',
    notesPlaceholder: 'např. krk/záda nebo jméno druhé osoby',
    submitNew: 'Závazně se přihlásit',
    submitUpdate: 'Aktualizovat registraci',
    cancelCta: 'Zrušit registraci',
    canceledSuccess: 'Vaše registrace na masáž byla zrušena.',
    savedEmailSent: 'Vaše registrace na masáž byla odeslána na {email}',
    savedInAppSuffix: ' a uložena v aplikaci',
    confirmSentPrefix: 'Potvrzení bylo odesláno na',
    confirmFailedPrefix: 'Potvrzovací e-mail na',
    savedOnlyPrefix: 'Uloženo v aplikaci. ',
    saveErrorFallback: 'Registraci se nepodařilo uložit.',
    windows: {
      flexibel: 'Flexibilně (10:00 – 13:00)',
      '10:00-11:00': '10:00 – 11:00',
      '11:00-12:00': '11:00 – 12:00',
      '12:00-13:00': '12:00 – 13:00',
    },
  },
  lamaModal: {
    eyebrow: 'Sobota 28. 8. 2027 · 10:00 – 11:30',
    title: 'Přihláška na procházku s lamami',
    intro: 'Přihlaste se krátce bez registrace na naši společnou procházku s lamami — je otevřená i pro hosty bez ubytování. Ihned obdržíte potvrzení e-mailem.',
    adultsLabel: 'Počet dospělých',
    childrenLabel: 'Počet dětí',
    notesLabel: 'Poznámka (volitelné)',
    notesPlaceholder: 'např. věk dětí nebo kočárek',
    submitCta: 'Přihlásit se na procházku s lamami',
    savedEmailSent: 'Vaše přihláška na procházku s lamami byla odeslána na {email}',
    savedInAppSuffix: ' a uložena do seznamu',
    confirmSentPrefix: 'Potvrzení bylo odesláno na',
    confirmFailedPrefix: 'Potvrzovací e-mail na',
    savedOnlyPrefix: 'Uloženo v aplikaci. ',
    saveErrorFallback: 'Přihlášení selhalo.',
  },
  location: {
    eyebrow: 'Praktické informace · Pro hosty',
    title: 'Místo, příjezd a ubytování',
    tablistAria: 'Podrobnosti o místě',
    tabs: {
      venue: 'Statek a zahrada',
      travel: 'Příjezd a parkování',
      hotels: 'Hotely a ubytování',
      registry: 'Dary',
    },
    venueDescription:
      'Staletý horský statek v osadě Gschneir v nadmořské výšce kolem 1 350 m spojuje historickou světnici z roku 1530 s prosvětlenou moderní party místností a vlastní kaplí na louce — s otevřeným výhledem na Ortler a průsmyk Stelvio. Na louku kolem kaple doporučujeme pohodlné širší podpatky nebo plochou obuv.',
    copyAddress: 'Zkopírovat adresu',
    badWeatherTitle: 'Kaple a plán pro špatné počasí',
    badWeatherText:
      'V případě horského počasí se z louky u kaple přesuneme přímo do kryté party místnosti a historické světnice.',
    tempTitle: 'Večerní teploty ve 1 350 m',
    tempText:
      'V osadě Gschneir nad Sludernem se večer příjemně ochladí — vezměte si prosím teplou bundu nebo šál na noc pod hvězdami.',
    carEyebrow: 'Autem',
    carTitle: 'Přes průsmyk Resia nebo Merano',
    carText:
      'Příjezd ze severu přes průsmyk Resia (SS40) nebo z jihu přes Bolzano a Merano (SS38). Přímo u FlowFarm Mairhof je dostatek bezplatných parkovacích míst.',
    trainEyebrow: 'Vlakem',
    trainTitle: 'Nádraží Sluderno (Schluderns)',
    trainText:
      'Pohodlné spojení regionálním vlakem údolím Vinschgau z Merana nebo Mallesu přímo na nádraží Sluderno. Odtud je to krátká cesta na Mairhof.',
    returnEyebrow: 'Cesta zpět večer',
    returnTitle: 'Vše v pěší vzdálenosti',
    returnText:
      'Všechna tři ubytování jsou od Mairhofu pohodlně v pěší vzdálenosti — můžete tak s námi slavit celý večer bez starostí.',
    hotelsIntro1:
      'Všechna tři ubytování jsou v pěší vzdálenosti. Rozdělení pokojů zajišťují novomanželé s ohledem na individuální potřeby (např. děti a senioři).',
    hotelsIntro2Before: 'Orientační cena je cca',
    hotelsIntro2Cost: '80 € / noc',
    hotelsIntro2After: 'Přesná cena bude sdělena při rezervaci.',
    mairhofMeta: 'Přímo na statku · Pod jednou střechou',
    mairhofDesc:
      'Pro nejbližší rodinu jsou k dispozici stylové apartmány přímo na FlowFarm Mairhof včetně regionální bio snídaně.',
    ortlerblickMeta: 'Gschneir a okolí · Pěší vzdálenost',
    ortlerblickDesc:
      'V bezprostředním sousedství v Gschneiru a okolí jsou útulné pokoje a penziony v příjemné pěší vzdálenosti od Mairhofu.',
    palihofMeta: 'Gschneir · Pěší vzdálenost',
    palihofDesc:
      'Příjemné ubytování v osadě Gschneir v pěší vzdálenosti od místa svatby — s vlastním selským šenkem (Buschenschank) a teplou kuchyní, ideální pro klidný víkend v údolí Vinschgau.',
    registryTitle: 'Dary a svatební cesta',
    registryText:
      'Vaše přítomnost na Mairhofu ve Sludernu je pro Terezu a Markuse tím nejkrásnějším darem. Kdo nám chce navíc udělat radost, může podpořit naši plánovanou svatební cestu.',
    registryNote:
      'Ohledně překvapení, programu nebo dotazů se prosím předem obraťte na naše svědky nebo nám napište přes formulář potvrzení účasti.',
  },
  gallery: {
    eyebrow: 'FlowFarm Mairhof a kaple · Sdílení vzpomínek',
    title: 'Svatební fotky a nahrávání',
    filterAria: 'Filtrovat fotky podle kategorie',
    allTab: 'Vše',
    categories: {
      archiv: 'Z archivu a života',
      kapelle: 'Kaple a obřad',
      empfang: 'Přípitek a dvůr',
      dinner: 'Večeře a party místnost',
      feier: 'Oslava a tanec',
      portrait: 'Novomanželé a hosté',
    },
    shareTitle: 'Sdílet fotky s {couple}',
    shareSubtitlePrefix: 'Stačí uvést jméno, e-mail a přiložit až',
    shareSubtitleSuffix: 'fotek — bez přihlášení.',
    archiveNoticeLead: 'Z archivu a života:',
    archiveNoticeBody:
      'Již nyní sem můžete nahrávat staré fotografie a krásné vzpomínky s Terezou a/nebo Markusem — nahrané fotky budou během party promítány.',
    nameLabel: 'Jméno a příjmení *',
    emailLabel: 'E-mailová adresa *',
    fileLabelPrefix: 'Příloha fotek (JPG, PNG nebo WebP · max.',
    fileLabelSuffix: 'fotek) *',
    dropTitleEmpty: 'Přetáhněte fotky sem nebo je vyberte',
    dropTitleSelectedOne: 'fotka vybrána',
    dropTitleSelectedMany: 'fotek vybráno',
    dropSubEmpty: 'Klikněte pro výběr fotek z mobilu nebo počítače',
    clearSelection: 'Odebrat výběr',
    submitCta: 'Odeslat fotky',
    uploadingCta: 'Nahrávání…',
    uploadingWait: 'Fotky se nahrávají a odesílají, prosím chvíli počkejte…',
    lockedEyebrow: 'Chráněný pohled · Pouze pro novomanžele',
    lockedNonAdminEyebrow: 'Přístup pouze pro novomanžele',
    lockedTitle: 'Galerie je viditelná pouze po přihlášení novomanželů',
    lockedBodyGuest:
      'Své vlastní fotky můžete nahoře poslat i bez přihlášení. Prohlížení celé svatební galerie je vyhrazeno výhradně účtu novomanželů.',
    lockedBodyNonAdminBefore: 'Jste aktuálně přihlášeni jako',
    lockedBodyNonAdminAfter:
      '. Fotky můžete nahoře kdykoli nahrát — zobrazení celé galerie je z důvodu soukromí zpřístupněno pouze novomanželům.',
    loading: 'Načítání svatebních fotek…',
    emptyTitle: 'V této kategorii zatím nejsou žádné fotky',
    emptyBody: 'Nahrajte první společné záběry ze svatebního víkendu!',
    deleteAria: 'Smazat fotku',
    closePreviewAria: 'Zavřít náhled',
    takenByPrefix: 'Autor:',
    errNameEmail: 'Zadejte prosím své jméno, příjmení a e-mailovou adresu.',
    errNoFile: 'Vyberte prosím alespoň jednu fotografii.',
    errMaxFiles: 'Najednou můžete přiložit maximálně {max} fotek.',
    errType: 'Vyberte prosím pouze obrazové soubory (JPG, PNG nebo WebP).',
    sentOne: 'Vaše fotka byla',
    sentMany: 'Vašich {count} fotek bylo',
    sentEmailSuffix: 'odesláno e-mailem na {email}',
    sentDbSuffix: ' a uloženo do chráněné svatební galerie',
    confirmSentPrefix: ' Potvrzení bylo odesláno na',
    confirmFailedPrefix: ' Poznámka: Potvrzovací e-mail na',
    partialDbWarning: ' (Poznámka: Uložení do galerie bylo částečně přeskočeno.)',
    savedDbOnlySuffix: ' bezpečně uloženo pro novomanžele ve svatební galerii.',
    emailNotSentFallback: 'E-mailové upozornění se nepodařilo dodatečně odeslat.',
    uploadFailedFallback: 'Nahrávání selhalo.',
    deleteFailedFallback: 'Fotku se nepodařilo smazat.',
    downloadAllCta: 'Stáhnout všechny fotky',
    downloadingAllCta: 'Vytváří se ZIP…',
    downloadAllEmpty: 'Zatím zde nejsou žádné fotky hostů ke stažení.',
    downloadAllSuccess: '{count} fotek staženo jako ZIP.',
    downloadAllPartial:
      'Staženo {downloaded} z {total} fotek ({failed} se nepodařilo načíst).',
    curatedCaptions: {
      'mairhof-garten-ortler': 'Výhled ze zahrady FlowFarm Mairhof přes Sluderno na Ortler',
      'mairhof-panorama': 'FlowFarm Mairhof v Gschneiru — pohled na statek s historickou dřevěnou stavbou a party místností',
      'mairhof-kapelle-aussen': 'Kaple u statku se zvonicí a kaplovou zahradou ve Sludernu',
      'mairhof-kapelle-innen': 'Pohled do slavnostně růžemi vyzdobené kaple na Mairhofu',
      'mairhof-kapelle-tuer': 'Otevřené dveře kaple s kyticí růží a výhledem do hor údolí Vinschgau',
      'mairhof-partyraum': 'Prosvětlený panoramatický prostor s výhledem na údolí',
      'mairhof-stube': 'Historická světnice z roku 1530 na FlowFarm Mairhof',
      'tereza-markus-portrait': 'Tereza & Markus — Těšíme se na společný víkend s vámi',
      'tereza-markus-portrait-lachen': 'Tereza & Markus — Společný smích',
    },
  },
  songs: {
    eyebrow: 'Sobota od 20:00 · Pošlete prosím nejpozději do 20. srpna 2027',
    title: 'Vaše hudební přání na party',
    intro:
      'Od 20:00 hraje volná hudba v party místnosti i na dvoře. Pošlete nám prosím svá hudební přání nejpozději do 20. srpna 2027 bez přihlášení přes formulář — obdržíte potvrzení e-mailem.',
    copyLink: 'Sdílet odkaz na přání',
    linkCopied: 'Odkaz zkopírován',
    plannerLinkBefore: 'Stáhnout všech',
    plannerLinkAfter: 'přání v plánovači novomanželů →',
    formTitle: 'Poslat hudební přání',
    formNote:
      'Celý seznam zůstává u novomanželů — pošlete prosím nejpozději do 20. srpna 2027. Dostanete potvrzení e-mailem.',
    noLoginNote: 'Bez přihlášení · Potvrzení e-mailem',
    nameLabel: 'Vaše jméno *',
    artistLabel: 'Interpret / kapela *',
    artistPlaceholder: 'např. Queen, ABBA, Kabát',
    songTitleLabel: 'Název skladby *',
    songTitlePlaceholder: 'Název písničky',
    noteLabel: 'Krátká poznámka (volitelné)',
    notePlaceholder: 'např. na pozdější zpívání',
    submitCta: 'Odeslat přání',
    errRequired: 'Vyplňte prosím jméno, e-mail, interpreta a název skladby.',
    sentPrefix: 'Děkujeme! Vaše hudební přání',
    sentMiddle: 'bylo odesláno na',
    sentDbSuffix: ' a uloženo do seznamu',
    confirmSentPrefix: 'Potvrzovací e-mail byl odeslán na',
    confirmFailedPrefix: 'Poznámka: Potvrzovací e-mail na',
    savedDbOnlyPrefix: 'Vaše hudební přání bylo uloženo v aplikaci. ',
    emailFailedFallback: 'E-mail se nepodařilo odeslat.',
    saveFailedFallback: 'Přání se nepodařilo uložit.',
  },
  rsvp: {
    eyebrowPrefix: 'Potvrzení účasti · RSVP',
    title: 'Přijedete za námi?',
    introBeforeDeadline: 'Dejte nám prosím vědět',
    introMiddle:
      'krátce přes formulář — kolik dospělých a dětí dorazí a na které noci (27. nebo 28. srpna) potřebujete ubytování. Vaše odpověď se automaticky odešle na',
    introAfterEmail: 'a obdržíte potvrzovací e-mail na zadanou adresu.',
    directTitle: 'Přímo a jednoduše',
    directBody:
      'Formulář můžete vyplnit a odeslat přímo bez přihlášení — odpověď se automaticky pošle e-mailem a uloží do seznamu hostů. Pokud ji chcete později upravit nebo stáhnout, můžete se volitelně přihlásit přes Google.',
    loadingStatus: 'Načítání stavu odpovědi…',
    directSendBefore: 'Odesílá se přímo na',
    directSendAfter: '',
    optionalGoogleSignIn: 'Volitelně přihlásit přes Google',
    currentStatusLabel: 'Aktuální stav:',
    statusAttendingPrefix: 'Potvrzeno',
    adultsShort: 'dosp.',
    childrenShort: 'dět.',
    statusDeclined: 'Bohužel omluveno',
    tableAssignmentPrefix: 'Usazení:',
    attendanceLabel: 'Účast',
    attendYes: 'S radostí dorazíme',
    attendNo: 'Bohužel se nemůžeme zúčastnit',
    nameLabel: 'Jméno a příjmení *',
    emailLabel: 'E-mail pro případné dotazy *',
    adultsLabel: 'Počet dospělých *',
    childrenLabel: 'Počet dětí',
    stayTitle: 'Ubytování',
    stay27Label: 'Nocleh 27. srpna 2027',
    stay27Sub: 'Z pátku na sobotu',
    stay28Label: 'Nocleh 28. srpna 2027',
    stay28Sub: 'Ze soboty na neděli',
    companionsLabel: 'Jména doprovodu / dětí (volitelné)',
    companionsPlaceholder: 'Pokud přijde více než 1 osoba',
    dietaryLabel: 'Alergie a poznámky',
    dietaryPlaceholder: 'např. bez laktózy, dětská postýlka',
    notesLabel: 'Osobní vzkaz pro novomanžele',
    notesPlaceholder: 'Volitelná poznámka nebo milá slova…',
    submitAttendNew: 'Potvrdit účast',
    submitAttendUpdate: 'Aktualizovat účast',
    submitDeclineNew: 'Odeslat omluvu',
    submitDeclineUpdate: 'Aktualizovat omluvu',
    withdrawCta: 'Stáhnout odpověď',
    openMailAppCta: 'Odeslat přes e-mailovou aplikaci',
    errMinPerson: 'Zadejte prosím alespoň 1 osobu (dospělého nebo dítě).',
    sentAttendPrefix: 'Děkujeme! Vaše potvrzení účasti bylo automaticky odesláno na',
    sentDeclinePrefix: 'Děkujeme za zprávu! Byla automaticky odeslána na',
    sentDbAttendSuffix: ' a uloženo do seznamu hostů',
    sentDbDeclineSuffix: ' a uloženo',
    confirmSentPrefix: ' Potvrzení bylo také odesláno na',
    confirmSentSuffix: '(zkontrolujte prosím případně i složku spam).',
    confirmFailedPrefix: ' Poznámka: Potvrzovací e-mail na',
    dbSkippedNotePrefix: ' (Poznámka: Uložení do seznamu hostů přeskočeno:',
    savedDbOnlyPrefix: 'Vaše odpověď byla uložena v aplikaci. ',
    mailUnavailableFallback: 'Automatické odesílání e-mailů je momentálně nedostupné.',
    sendViaMailSuffix: ' Můžete ji odeslat přímo přes svůj e-mailový program:',
    saveFailedFallback: 'Uložení selhalo.',
    withdrawSuccess: 'Vaše uložená odpověď byla odstraněna.',
    withdrawFailedFallback: 'Smazání selhalo.',
  },
  guestbook: {
    eyebrow: 'Přání · Do pamětní knihy',
    title: 'Digitální kniha hostů',
    intro:
      'Zanechte nám i bez přihlášení pár osobních řádků, tipy do manželství nebo společné vzpomínky — vzápětí obdržíte potvrzení e-mailem.',
    noLoginNote: 'Bez přihlášení · Viditelné pouze pro novomanžele',
    nameLabel: 'Vaše jméno *',
    relationLabel: 'Odkud novomanžele znáte? *',
    relationDefault: 'Přátelé novomanželů',
    relationPlaceholder: 'např. rodina, přátelé, Vinschgau, sousedé',
    messageLabel: 'Váš vzkaz *',
    messagePlaceholder: 'Všechno nejlepší na společné cestě životem…',
    submitCta: 'Odeslat přání',
    lockedEyebrow: 'Chráněný pohled · Pouze pro novomanžele',
    lockedNonAdminEyebrow: 'Přístup pouze pro novomanžele',
    lockedTitle: 'Záznamy v knize hostů jsou viditelné pouze pro novomanžele',
    lockedBodyGuest:
      'Svá přání můžete vlevo odeslat zcela bez přihlášení. Všechny vzkazy zůstávají soukromé a jsou přístupné pouze přes účet novomanželů.',
    lockedBodyNonAdminBefore: 'Jste aktuálně přihlášeni jako',
    lockedBodyNonAdminAfter:
      '. Nové přání můžete vlevo kdykoli poslat — shromážděné vzkazy jsou z důvodu soukromí přístupné výhradně novomanželům.',
    loading: 'Načítání vzkazů z knihy hostů…',
    emptyTitle: 'Zatím žádná přání',
    emptyBody: 'Buďte první a zanechte novomanželům milý vzkaz.',
    justNow: 'Právě teď',
    deleteAria: 'Smazat vzkaz',
    errRequired: 'Zadejte prosím své jméno, e-mailovou adresu a vzkaz.',
    sentPrefix: 'Děkujeme za krásná slova! Váš vzkaz byl odeslán na',
    sentDbSuffix: ' a bezpečně uložen pro novomanžele v knize hostů',
    confirmSentPrefix: 'Potvrzení bylo odesláno na',
    confirmFailedPrefix: 'Poznámka: Potvrzovací e-mail na',
    savedDbOnlyPrefix: 'Váš vzkaz byl bezpečně uložen pro novomanžele v knize hostů. ',
    emailFailedFallback: 'E-mail se nepodařilo odeslat.',
    saveFailedFallback: 'Vzkaz se nepodařilo uložit.',
    deleteFailedFallback: 'Vzkaz se nepodařilo smazat.',
  },
  pwa: {
    btnEmbedded: 'Otevřít a nainstalovat aplikaci',
    btnInstall: 'Nainstalovat jako aplikaci',
    btnIOS: 'Uložit na iPhone jako aplikaci',
    closeGuideAria: 'Zavřít návod',
    guideEyebrow: 'Tereza & Markus · Svatební aplikace',
    guideTitleEmbedded: 'Nejprve otevřete v nové kartě',
    guideTitleIOS: 'Instalace na iPhone',
    guideTitleDefault: 'Nainstalovat jako mobilní aplikaci',
    embeddedNote:
      'Pozvánka je zobrazena jako vložená stránka. Před instalací ji prosím nejprve otevřete na samostatné kartě prohlížeče.',
    openOwnTab: 'Otevřít aplikaci na vlastní kartě',
    embeddedHint:
      'Poté klepněte na „Nainstalovat jako aplikaci“ nebo v menu prohlížeče na „Přidat na plochu“.',
    inAppWarning:
      'Stránku otevíráte v aplikaci (např. WhatsApp). Klepněte nejprve na menu a zvolte „Otevřít v prohlížeči“, aby bylo možné aplikaci nainstalovat.',
    iosStep1:
      'Otevřete odkaz přímo v Safari (pokud byl otevřen z WhatsAppu, klepněte nejprve vpravo dole na ikonu Safari).',
    iosStep2Before: 'Klepněte dole v liště na ikonu',
    iosStep2Share: 'Sdílet',
    iosStep3: 'Sjeďte níže a klepněte na „Přidat na plochu“.',
    defaultIntro:
      'Otevřete přímý odkaz v prohlížeči na telefonu a přidejte si ikonu aplikace na plochu:',
    androidTitle: 'Android (Chrome)',
    androidText: 'V menu tří teček vyberte „Nainstalovat aplikaci“ nebo „Přidat na plochu“.',
    iphoneTitle: 'iPhone a iPad (Safari)',
    iphoneText: 'Otevřete v Safari, dole klepněte na Sdílet a zvolte „Přidat na plochu“.',
    understood: 'Rozumím',
    sectionEyebrow: 'Pro telefon a na cesty · Funguje i offline',
    sectionTitle: 'Naše svatební aplikace do mobilu',
    sectionBodyInstalled:
      'Používáte nainstalovanou verzi aplikace. Zkopírujte odkaz níže a pošlete jej rodině a hostům přes WhatsApp.',
    sectionBodyDefault:
      'Uložte si pozvánku s programem, adresou, fotkami a hudebními přáními přímo na plochu telefonu — nebo pošlete odkaz přes WhatsApp.',
    sectionEmbeddedWarn:
      'Důležité pro instalaci v Chrome: Před instalací otevřete aplikaci přes tlačítko na samostatné kartě.',
    sectionDevWarn:
      'Poznámka k WhatsApp: Tento náhled je viditelný jen pro vás. Pro sdílení s hosty otevřete veřejnou adresu na GitHub Pages (github.io).',
    shareWhatsapp: 'Sdílet přes WhatsApp',
    copyLink: 'Zkopírovat odkaz',
    linkCopied: 'Odkaz zkopírován',
    whatsappMessagePrefix:
      'Tady je svatební aplikace Terezy a Markuse (27.–28. 8. 2027 na Mairhofu ve Sludernu) — otevřít přímo v prohlížeči a uložit do telefonu:',
    offlineBadge: 'Offline režim · Uložené informace jsou dostupné',
  },
  scheduleItems: {
    '01-freitag-ankunft': {
      day: 'Pátek 27. 8. 2027',
      time: 'Odpoledne',
      title: 'Příjezd ubytovaných hostů',
      location: 'FlowFarm Mairhof · Pokoje a dvůr',
      description:
        'Pohodový příjezd do osady Gschneir pro všechny hosty, kteří na Mairhofu nebo v okolí nocují už od pátku.',
    },
    '02-freitag-kennenlernen': {
      day: 'Pátek 27. 8. 2027',
      time: '18:00',
      title: 'První společné setkání u večeře',
      location: 'Historická světnice z roku 1530',
      description:
        'Útulné zahájení svatebního víkendu: sejdeme se na první seznámení a společnou večeři v historické světnici.',
    },
    '03-samstag-lama': {
      day: 'Sobota 28. 8. 2027',
      time: '10:00 – 11:30',
      title: 'Procházka s lamami pro děti i dospělé',
      location: 'Statek a louky kolem Gschneiru',
      description:
        'Společná dopolední procházka s lamami po slunných loukách — krásný zážitek pro děti, rodiny i milovníky přírody. Nabídka je otevřená i pro hosty bez ubytování.',
    },
    '04-samstag-massage': {
      day: 'Sobota 28. 8. 2027',
      time: '10:00 – 13:00',
      title: 'Relaxační masáž (na objednání)',
      location: 'Relaxační zóna · FlowFarm Mairhof',
      description:
        'Souběžně s procházkou s lamami si můžete dopřát odpočinek — nabídka je otevřená i pro hosty bez ubytování a proběhne při dostatečném počtu přihlášek do 31. července 2027.',
    },
    '05-samstag-ankunft': {
      day: 'Sobota 28. 8. 2027',
      time: '14:00',
      title: 'Příprava na obřad, příjezd posledních denních hostů',
      location: 'Zahrada a terasa',
      description: 'Srdečné přivítání všech svatebních hostů.',
    },
    '06-samstag-trauung': {
      day: 'Sobota 28. 8. 2027',
      time: '14:30',
      title: 'Svatební obřad u kaple',
      location: 'Kaple a kaplová louka',
      description:
        'Slavnostní obřad Terezy a Markuse v historické kapli Nejsvětější Trojice v osadě Gschneir s výměnou prstenů a hudbou.',
    },
    '07-samstag-empfang': {
      day: 'Sobota 28. 8. 2027',
      time: '15:30',
      title: 'Přípitek a svatební dort',
      location: 'Zahrada před kostelíkem',
      description:
        'Krájení svatebního dortu, káva a společné vzpomínkové focení před horskou kulisou.',
    },
    '08-samstag-dinner': {
      day: 'Sobota 28. 8. 2027',
      time: 'od 16:30',
      title: 'Svatební hostina v zahradě',
      location: 'Zahrada před kostelíkem',
      description:
        'Regionální jídlo v zahradě před kostelíkem doprovázené vybranými jihotyrolskými víny.',
    },
    '09-samstag-musik': {
      day: 'Sobota 28. 8. 2027',
      time: 'od 20:00',
      title: 'Hudba, tanec a letní party',
      location: 'Party místnost a dvůr',
      description:
        'Od 20:00 roztančíme dlouhou noc s volnou hudbou — pošlete nám prosím svá hudební přání do 20. srpna 2027 pro playlist!',
    },
  },
};

const IT_TRANSLATIONS: TranslationPack = {
  langSwitcherAria: 'Scegli la lingua',
  common: {
    optionalGoogle: 'Facoltativo con Google',
    signIn: 'Accedi',
    signOut: 'Esci',
    coupleSignIn: 'Accesso sposi',
    signInAsCouple: 'Accedi come sposi',
    signedInAs: 'Connesso come',
    copied: 'Copiato',
    closeWindow: 'Chiudi finestra',
    sending: 'Invio in corso…',
    emailsSendingWait: 'Invio delle e-mail in corso, attendere un istante…',
    invalidEmail: 'Inserisci un indirizzo e-mail valido (es. nome@esempio.it).',
    nameAndEmailRequired: 'Inserisci il tuo nome e il tuo indirizzo e-mail.',
    atLeastOnePerson: 'Indica almeno 1 persona (adulto o bambino).',
    yes: 'Sì',
    no: 'No',
    person: 'persona',
    persons: 'persone',
    adult: 'adulto',
    adults: 'adulti',
    child: 'bambino',
    children: 'bambini',
    namePlaceholder: 'Nome e cognome',
    emailPlaceholder: 'nome@esempio.it',
    fullNamePlaceholder: 'es. Chiara & Matteo Rossi',
    emailConfirmLabel: 'E-mail per la conferma *',
  },
  passwordGate: {
    eyebrow: 'Invito di matrimonio privato',
    subtitle:
      '27 – 28 agosto 2027 · FlowFarm Mairhof, Sluderno. Inserisci la password dell’invito per accedere a programma, informazioni e conferma di partecipazione.',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Inserisci la password',
    unlockCta: 'Apri l’invito',
    wrongPassword: 'La password non è corretta. Riprova per favore.',
    tip: 'Suggerimento: salvando la pagina sulla schermata Home del telefono si aprirà direttamente senza reinserire la password.',
  },
  header: {
    navAria: 'Navigazione principale',
    invitation: 'Invito',
    schedule: 'Programma',
    location: 'Location',
    photos: 'Foto',
    photosUpload: 'Foto e caricamento',
    musicWishes: 'Richieste musicali',
    guestbook: 'Libro ospiti',
    couple: 'Sposi',
    coupleArea: 'Area sposi',
    rsvpNow: 'Conferma presenza',
    openMenu: 'Apri menu',
    closeMenu: 'Chiudi menu',
  },
  footer: {
    photos: 'Foto',
    musicWishes: 'Richieste musicali',
    guestbook: 'Libro ospiti',
    rsvp: 'Conferma',
    mobileApp: 'App mobile',
    coupleArea: 'Area sposi',
  },
  hero: {
    headlineSuffix: 'dicono sì.',
    intro:
      'vi invitano con gioia a un indimenticabile matrimonio estivo alla FlowFarm Mairhof di Sluderno — con la cerimonia presso la cappella storica del maso, il pranzo di nozze nel giardino davanti alla chiesetta e la festa serale nella sala feste con vista sull’Ortles.',
    rsvpCta: 'Conferma presenza',
    photosCta: 'Guarda foto e cappella',
    rsvpDeadlinePrefix: 'Conferma',
    rsvpDeadlineText: 'preferibilmente entro il 30 maggio 2027',
    photoAlt: 'Sorrisi insieme',
    photoCaptionSuffix: 'Non vediamo l’ora di festeggiare con voi alla',
    countdownLabel: 'Conto alla rovescia per la cerimonia',
    ourBigDay: 'Il nostro grande giorno',
    daysShort: 'giorni',
    hoursShort: 'ore',
    minutesShort: 'min',
    fridayLabel: 'Venerdì 27.08 · Arrivo e primo incontro nella Stube',
    fridayTime: 'ore 18:00',
    fridaySub: 'Incontro e cena insieme',
    saturdayLabel: 'Sabato 28.08 · Mattina e festa',
    saturdaySub: 'Lama e massaggi · Cerimonia · musica dalle 20:00',
    dressCodeLabel: 'Dress code',
    dressCodeValue: 'Estivo elegante · Tonalità naturali',
    venueCityValue: 'Sluderno in Val Venosta',
    hourSuffix: '',
  },
  story: {
    portraitAlt: 'Foto di coppia al lago',
    fig1Suffix: 'al lago',
    eyebrow: 'La nostra storia · Weekend di nozze',
    title: 'Dai nostri primi passi insieme fino alla FlowFarm Mairhof',
    text: 'Tante avventure insieme, escursioni in montagna, giornate al mare, nei deserti d’Arabia o nella città dell’amore e innumerevoli serate indimenticabili con le persone care ci portano il 27 e 28 agosto 2027 a Sluderno, alla FlowFarm Mairhof. Sopra la Val Venosta, tra la Stube storica, la moderna sala feste e la cappella della Santissima Trinità, vogliamo dirci di sì con vista sull’Ortles.',
    weekendLabel: 'Weekend di nozze',
    weekendValue: '27 – 28 agosto 2027',
    locationLabel: 'Location',
    regionLabel: 'Regione',
    scheduleEyebrow: 'Venerdì e sabato',
    scheduleTitle: 'Il programma del nostro weekend',
    lamaCta: 'Iscriviti alla passeggiata con i lama',
    massageCtaNew: 'Prenota un massaggio',
    massageCtaEdit: 'Modifica prenotazione massaggio',
    registeredPrefix: 'Iscritto',
    musicCta: 'Invia una canzone per la festa dalle 20:00',
    fig2Alt: 'Stube storica del 1530 alla FlowFarm Mairhof per la cena del venerdì',
    fig2Caption: 'Fig. 2 — La Stube storica del 1530 per la cena del venerdì sera',
    fig2Fallback: 'Stube storica · Venerdì',
    fig3Alt: 'Interno della cappella della FlowFarm Mairhof decorata con rose',
    fig3Caption: 'Fig. 3 — La cappella del Mairhof pronta per la cerimonia di sabato',
    fig3Fallback: 'Cappella · FlowFarm Mairhof',
    fig4Alt: 'Spazio panoramico luminoso della FlowFarm Mairhof con vista sulla Val Venosta',
    fig4Caption: 'Fig. 4 — Spazio panoramico luminoso (alternativa in caso di maltempo) con vista sulla valle',
    fig4Fallback: 'Spazio panoramico · FlowFarm Mairhof',
  },
  massageModal: {
    eyebrow: 'Sabato 28.08.2027 · 10:00 – 13:00 · Entro il 31 luglio 2027',
    title: 'Pre-prenotazione massaggio',
    intro: 'In parallelo alla passeggiata con i lama organizziamo un servizio massaggi al Mairhof, aperto anche agli ospiti senza pernottamento. Prenotatevi entro il 31 luglio 2027: si terrà al raggiungimento del numero minimo di partecipanti e vi avviseremo per tempo!',
    noLoginNote: 'Senza accesso · Conferma via e-mail',
    nameLabel: 'Il tuo nome *',
    personCountLabel: 'Numero di persone',
    windowLabel: 'Fascia oraria preferita',
    notesLabel: 'Nota / preferenza (facoltativo)',
    notesPlaceholder: 'es. collo/schiena o nome della seconda persona',
    submitNew: 'Invia pre-prenotazione',
    submitUpdate: 'Aggiorna prenotazione',
    cancelCta: 'Annulla prenotazione',
    canceledSuccess: 'La tua prenotazione per il massaggio è stata annullata.',
    savedEmailSent: 'La tua prenotazione per il massaggio è stata inviata a {email}',
    savedInAppSuffix: ' e salvata nell’app',
    confirmSentPrefix: 'Una conferma è stata inviata a',
    confirmFailedPrefix: 'Impossibile inviare l’e-mail di conferma a',
    savedOnlyPrefix: 'Salvato nell’app. ',
    saveErrorFallback: 'Impossibile salvare la prenotazione.',
    windows: {
      flexibel: 'Flessibile (10:00 – 13:00)',
      '10:00-11:00': '10:00 – 11:00',
      '11:00-12:00': '11:00 – 12:00',
      '12:00-13:00': '12:00 – 13:00',
    },
  },
  lamaModal: {
    eyebrow: 'Sabato 28.08.2027 · 10:00 – 11:30',
    title: 'Iscrizione passeggiata con i lama',
    intro: 'Iscrivetevi rapidamente senza registrazione alla nostra passeggiata con i lama: è aperta anche agli ospiti senza pernottamento. Riceverete subito conferma via e-mail.',
    adultsLabel: 'Numero di adulti',
    childrenLabel: 'Numero di bambini',
    notesLabel: 'Nota (facoltativo)',
    notesPlaceholder: 'es. età dei bambini o passeggino',
    submitCta: 'Iscriviti alla passeggiata',
    savedEmailSent: 'La tua iscrizione alla passeggiata con i lama è stata inviata a {email}',
    savedInAppSuffix: ' e salvata in elenco',
    confirmSentPrefix: 'Una conferma è stata inviata a',
    confirmFailedPrefix: 'Impossibile inviare l’e-mail di conferma a',
    savedOnlyPrefix: 'Salvato nell’app. ',
    saveErrorFallback: 'Iscrizione non riuscita.',
  },
  location: {
    eyebrow: 'Informazioni pratiche · Guida ospiti',
    title: 'Location, arrivo e alloggi',
    tablistAria: 'Dettagli sulla location',
    tabs: {
      venue: 'Maso e giardino',
      travel: 'Come arrivare',
      hotels: 'Hotel e alloggi',
      registry: 'Regali',
    },
    venueDescription:
      'Lo storico maso di montagna a Gschneir, a circa 1.350 m di altitudine, unisce la Stube del 1530 a una moderna e luminosa sala feste e a una propria cappella sul prato — con vista aperta sull’Ortles e sul Passo dello Stelvio. Per il prato della cappella consigliamo tacchi comodi o scarpe basse.',
    copyAddress: 'Copia indirizzo',
    badWeatherTitle: 'Cappella e piano in caso di maltempo',
    badWeatherText:
      'In caso di tempo incerto ci sposteremo dal prato della cappella direttamente nella sala feste coperta e nella Stube storica.',
    tempTitle: 'Temperature serali a 1.350 m',
    tempText:
      'A Gschneir sopra Sluderno la sera rinfresca piacevolmente: portate una giacca calda o uno scialle per godervi la notte stellata.',
    carEyebrow: 'In auto',
    carTitle: 'Dal Passo Resia o da Merano',
    carText:
      'Arrivo da nord tramite il Passo Resia (SS40) o da sud tramite Bolzano e Merano (SS38). Presso la FlowFarm Mairhof sono disponibili ampi parcheggi gratuiti.',
    trainEyebrow: 'In treno',
    trainTitle: 'Stazione di Sluderno (Val Venosta)',
    trainText:
      'Comodo collegamento con il treno della Val Venosta da Merano o Malles fino alla stazione di Sluderno. Da lì il Mairhof è raggiungibile in pochi minuti.',
    returnEyebrow: 'Rientro serale',
    returnTitle: 'Tutto raggiungibile a piedi',
    returnText:
      'Tutti e tre gli alloggi si trovano a breve distanza a piedi dal Mairhof: potrete festeggiare con noi in totale tranquillità.',
    hotelsIntro1:
      'Tutti e tre gli alloggi sono raggiungibili a piedi. L’assegnazione viene effettuata dagli sposi tenendo conto delle esigenze specifiche (es. bambini e anziani).',
    hotelsIntro2Before: 'I costi indicativi sono di circa',
    hotelsIntro2Cost: '80 € / notte',
    hotelsIntro2After: 'I costi esatti verranno comunicati al momento della prenotazione.',
    mairhofMeta: 'Direttamente al maso · Sotto lo stesso tetto',
    mairhofDesc:
      'Per la cerchia più stretta sono disponibili le eleganti suite della FlowFarm Mairhof con colazione bio regionale inclusa.',
    ortlerblickMeta: 'Gschneir e dintorni · A piedi',
    ortlerblickDesc:
      'Nelle immediate vicinanze a Gschneir e dintorni ci sono camere accoglienti e pensioni raggiungibili a piedi dal Mairhof.',
    palihofMeta: 'Gschneir · A piedi',
    palihofDesc:
      'Alloggio accogliente a Gschneir a pochi passi dalla location del matrimonio — con proprio Buschenschank e cucina calda, ideale per un weekend rilassante in Val Venosta.',
    registryTitle: 'Regali e viaggio di nozze',
    registryText:
      'La vostra presenza al Mairhof di Sluderno è per Tereza e Markus il regalo più bello. Chi desidera farci un pensiero in più può contribuire al nostro futuro viaggio di nozze.',
    registryNote:
      'Per sorprese, interventi o domande potete rivolgervi ai nostri testimoni oppure scriverci tramite il modulo di conferma.',
  },
  gallery: {
    eyebrow: 'FlowFarm Mairhof e cappella · Condividere ricordi',
    title: 'Foto di nozze e caricamento',
    filterAria: 'Filtra foto per categoria',
    allTab: 'Tutte',
    categories: {
      archiv: 'Da archivio e vita',
      kapelle: 'Cappella e cerimonia',
      empfang: 'Aperitivo e corte',
      dinner: 'Cena e sala feste',
      feier: 'Festa e ballo',
      portrait: 'Sposi e ospiti',
    },
    shareTitle: 'Condividi foto con {couple}',
    shareSubtitlePrefix: 'Inserisci nome, e-mail e allega fino a',
    shareSubtitleSuffix: 'foto — senza registrazione.',
    archiveNoticeLead: 'Da archivio e vita:',
    archiveNoticeBody:
      'Da subito è possibile caricare qui vecchie foto e bei ricordi con Tereza e/o Markus — le foto caricate saranno proiettate durante la festa.',
    nameLabel: 'Nome e cognome *',
    emailLabel: 'Indirizzo e-mail *',
    fileLabelPrefix: 'Allegato foto (JPG, PNG o WebP · max.',
    fileLabelSuffix: 'foto) *',
    dropTitleEmpty: 'Trascina qui le foto o selezionale',
    dropTitleSelectedOne: 'foto selezionata',
    dropTitleSelectedMany: 'foto selezionate',
    dropSubEmpty: 'Tocca per scegliere immagini dal telefono o dal computer',
    clearSelection: 'Rimuovi selezione',
    submitCta: 'Invia foto',
    uploadingCta: 'Caricamento…',
    uploadingWait: 'Caricamento e invio delle foto in corso, attendere un istante…',
    lockedEyebrow: 'Vista protetta · Solo per gli sposi',
    lockedNonAdminEyebrow: 'Accesso riservato agli sposi',
    lockedTitle: 'Galleria visibile solo con accesso sposi',
    lockedBodyGuest:
      'Potete inviare le vostre foto qui sopra anche senza accedere. La visione completa della galleria è riservata esclusivamente all’account degli sposi.',
    lockedBodyNonAdminBefore: 'Sei attualmente connesso come',
    lockedBodyNonAdminAfter:
      '. Puoi caricare foto in qualsiasi momento — per privacy la visione dell’intera galleria è riservata agli sposi.',
    loading: 'Caricamento delle foto…',
    emptyTitle: 'Ancora nessuna foto in questa categoria',
    emptyBody: 'Caricate i primi scatti del weekend di nozze!',
    deleteAria: 'Elimina foto',
    closePreviewAria: 'Chiudi anteprima',
    takenByPrefix: 'Scattata da',
    errNameEmail: 'Inserisci nome, cognome e indirizzo e-mail.',
    errNoFile: 'Seleziona almeno una foto da allegare.',
    errMaxFiles: 'Puoi allegare al massimo {max} foto per invio.',
    errType: 'Seleziona solo file immagine (JPG, PNG o WebP).',
    sentOne: 'La tua foto è stata',
    sentMany: 'Le tue {count} foto sono state',
    sentEmailSuffix: 'inviate via e-mail a {email}',
    sentDbSuffix: ' e salvate nella galleria protetta',
    confirmSentPrefix: ' Una conferma è stata inviata a',
    confirmFailedPrefix: ' Nota: impossibile inviare l’e-mail di conferma a',
    partialDbWarning: ' (Nota: salvataggio in galleria parzialmente saltato.)',
    savedDbOnlySuffix: ' salvate al sicuro per gli sposi nella galleria.',
    emailNotSentFallback: 'Impossibile inviare anche la notifica via e-mail al momento.',
    uploadFailedFallback: 'Caricamento non riuscito.',
    deleteFailedFallback: 'Impossibile eliminare la foto.',
    downloadAllCta: 'Scarica tutte le foto',
    downloadingAllCta: 'Creazione ZIP…',
    downloadAllEmpty: 'Non ci sono ancora foto degli ospiti da scaricare.',
    downloadAllSuccess: '{count} foto scaricate come ZIP.',
    downloadAllPartial: '{downloaded} su {total} foto scaricate ({failed} non disponibili).',
    curatedCaptions: {
      'mairhof-garten-ortler': 'Vista dal giardino della FlowFarm Mairhof su Sluderno e sull’Ortles',
      'mairhof-panorama': 'FlowFarm Mairhof a Gschneir — vista del maso con edificio storico e sala feste',
      'mairhof-kapelle-aussen': 'La cappella del maso con campanile e giardino a Sluderno',
      'mairhof-kapelle-innen': 'La cappella del Mairhof decorata a festa con rose',
      'mairhof-kapelle-tuer': 'Porta aperta della cappella con bouquet di rose e vista sulle montagne',
      'mairhof-partyraum': 'Spazio panoramico luminoso con vista sulla valle',
      'mairhof-stube': 'La Stube storica del 1530 alla FlowFarm Mairhof',
      'tereza-markus-portrait': 'Tereza & Markus — Non vediamo l’ora di festeggiare con voi',
      'tereza-markus-portrait-lachen': 'Tereza & Markus — Sorrisi insieme',
    },
  },
  songs: {
    eyebrow: 'Sabato dalle 20:00 · Inviate entro il 20 agosto 2027',
    title: 'Le vostre canzoni per la festa',
    intro:
      'Dalle 20:00 musica libera nella sala feste e in corte. Inviateci le vostre richieste musicali entro il 20 agosto 2027 senza registrazione — riceverete conferma via e-mail.',
    copyLink: 'Condividi link',
    linkCopied: 'Link copiato',
    plannerLinkBefore: 'Scarica tutte le',
    plannerLinkAfter: 'richieste nell’area sposi →',
    formTitle: 'Invia una richiesta musicale',
    formNote:
      'La lista completa resta agli sposi — inviate entro il 20 agosto 2027. Riceverete un’e-mail di conferma.',
    noLoginNote: 'Senza accesso · Conferma via e-mail',
    nameLabel: 'Il tuo nome *',
    artistLabel: 'Artista / band *',
    artistPlaceholder: 'es. Queen, Cesare Cremonini, Abba',
    songTitleLabel: 'Titolo del brano *',
    songTitlePlaceholder: 'Titolo della canzone',
    noteLabel: 'Breve nota (facoltativo)',
    notePlaceholder: 'es. da cantare insieme più tardi',
    submitCta: 'Invia canzone',
    errRequired: 'Compila nome, e-mail, artista e titolo del brano.',
    sentPrefix: 'Grazie! La tua richiesta musicale',
    sentMiddle: 'è stata inviata a',
    sentDbSuffix: ' e salvata in elenco',
    confirmSentPrefix: 'Hai ricevuto un’e-mail di conferma a',
    confirmFailedPrefix: 'Nota: impossibile inviare la conferma a',
    savedDbOnlyPrefix: 'La tua richiesta musicale è stata salvata nell’app. ',
    emailFailedFallback: 'Impossibile inviare l’e-mail.',
    saveFailedFallback: 'Impossibile salvare la richiesta.',
  },
  rsvp: {
    eyebrowPrefix: 'Conferma partecipazione · RSVP',
    title: 'Ci sarete?',
    introBeforeDeadline: 'Vi preghiamo di confermare la vostra presenza',
    introMiddle:
      'tramite il modulo — indicando quanti adulti e bambini partecipano e per quali notti (27 o 28 agosto) necessitate di alloggio. La risposta sarà inviata automaticamente a',
    introAfterEmail: 'e riceverete una conferma all’indirizzo indicato.',
    directTitle: 'Diretto e semplice',
    directBody:
      'Potete compilare e inviare il modulo senza accesso: la conferma viene inviata automaticamente via e-mail e salvata nella nostra lista ospiti. Se desiderate modificarla in seguito potete accedere facoltativamente con Google.',
    loadingStatus: 'Caricamento dello stato…',
    directSendBefore: 'Inviato direttamente a',
    directSendAfter: '',
    optionalGoogleSignIn: 'Accesso facoltativo con Google',
    currentStatusLabel: 'Stato attuale:',
    statusAttendingPrefix: 'Confermato',
    adultsShort: 'ad.',
    childrenShort: 'bamb.',
    statusDeclined: 'Purtroppo assente',
    tableAssignmentPrefix: 'Tavolo assegnato:',
    attendanceLabel: 'Partecipazione',
    attendYes: 'Confermiamo con gioia',
    attendNo: 'Purtroppo non possiamo partecipare',
    nameLabel: 'Nome e cognome *',
    emailLabel: 'E-mail per contatti *',
    adultsLabel: 'Numero di adulti *',
    childrenLabel: 'Numero di bambini',
    stayTitle: 'Pernottamento',
    stay27Label: 'Pernottamento del 27 agosto 2027',
    stay27Sub: 'Da venerdì a sabato',
    stay28Label: 'Pernottamento del 28 agosto 2027',
    stay28Sub: 'Da sabato a domenica',
    companionsLabel: 'Nomi degli accompagnatori / bambini (facoltativo)',
    companionsPlaceholder: 'Se più di 1 persona',
    dietaryLabel: 'Allergie e note',
    dietaryPlaceholder: 'es. senza lattosio, culla',
    notesLabel: 'Messaggio personale agli sposi',
    notesPlaceholder: 'Nota facoltativa o un saluto personale…',
    submitAttendNew: 'Conferma presenza',
    submitAttendUpdate: 'Aggiorna conferma',
    submitDeclineNew: 'Invia risposta',
    submitDeclineUpdate: 'Aggiorna assenza',
    withdrawCta: 'Ritira conferma',
    openMailAppCta: 'Invia tramite app e-mail',
    errMinPerson: 'Indica almeno 1 persona (adulto o bambino).',
    sentAttendPrefix: 'Grazie! La tua conferma è stata inviata automaticamente a',
    sentDeclinePrefix: 'Grazie per la risposta! È stata inviata automaticamente a',
    sentDbAttendSuffix: ' e salvata nella lista ospiti',
    sentDbDeclineSuffix: ' e salvata',
    confirmSentPrefix: ' Una conferma è stata inoltre inviata a',
    confirmSentSuffix: '(controlla eventualmente anche lo spam).',
    confirmFailedPrefix: ' Nota: impossibile inviare l’e-mail di conferma a',
    dbSkippedNotePrefix: ' (Nota: salvataggio in lista saltato:',
    savedDbOnlyPrefix: 'La tua risposta è stata salvata nell’app. ',
    mailUnavailableFallback: 'Servizio e-mail automatico temporaneamente non disponibile.',
    sendViaMailSuffix: ' Puoi inviarla direttamente tramite il tuo client di posta:',
    saveFailedFallback: 'Salvataggio non riuscito.',
    withdrawSuccess: 'La tua risposta salvata è stata rimossa.',
    withdrawFailedFallback: 'Eliminazione non riuscita.',
  },
  guestbook: {
    eyebrow: 'Auguri · Per il libro dei ricordi',
    title: 'Libro degli ospiti digitale',
    intro:
      'Lasciateci senza registrazione qualche riga personale, consigli per la vita insieme o un ricordo condiviso: riceverete conferma via e-mail.',
    noLoginNote: 'Senza accesso · Visibile solo agli sposi',
    nameLabel: 'Il tuo nome *',
    relationLabel: 'Come conoscete gli sposi? *',
    relationDefault: 'Amici degli sposi',
    relationPlaceholder: 'es. famiglia, amici, Val Venosta, vicini',
    messageLabel: 'Il vostro messaggio *',
    messagePlaceholder: 'Tanti auguri per il vostro cammino insieme…',
    submitCta: 'Invia auguri',
    lockedEyebrow: 'Vista protetta · Solo per gli sposi',
    lockedNonAdminEyebrow: 'Accesso riservato agli sposi',
    lockedTitle: 'Messaggi visibili solo con accesso sposi',
    lockedBodyGuest:
      'Potete inviare i vostri auguri a sinistra senza registrazione. Tutti i messaggi restano privati e visibili esclusivamente agli sposi.',
    lockedBodyNonAdminBefore: 'Sei attualmente connesso come',
    lockedBodyNonAdminAfter:
      '. Puoi inviare un nuovo augurio in qualsiasi momento — per privacy l’archivio completo è visibile solo agli sposi.',
    loading: 'Caricamento dei messaggi…',
    emptyTitle: 'Ancora nessun messaggio',
    emptyBody: 'Rompete il ghiaccio lasciando il primo pensiero per gli sposi.',
    justNow: 'Proprio ora',
    deleteAria: 'Elimina messaggio',
    errRequired: 'Inserisci nome, indirizzo e-mail e messaggio.',
    sentPrefix: 'Grazie per le belle parole! Il tuo messaggio è stato inviato a',
    sentDbSuffix: ' e salvato al sicuro per gli sposi nel libro ospiti',
    confirmSentPrefix: 'Conferma inviata a',
    confirmFailedPrefix: 'Nota: impossibile inviare la conferma a',
    savedDbOnlyPrefix: 'Il tuo messaggio è stato salvato al sicuro per gli sposi. ',
    emailFailedFallback: 'Impossibile inviare l’e-mail al momento.',
    saveFailedFallback: 'Impossibile salvare il messaggio.',
    deleteFailedFallback: 'Impossibile eliminare il messaggio.',
  },
  pwa: {
    btnEmbedded: 'Apri e installa l’app',
    btnInstall: 'Installa come app',
    btnIOS: 'Salva su iPhone come app',
    closeGuideAria: 'Chiudi guida',
    guideEyebrow: 'Tereza & Markus · App del matrimonio',
    guideTitleEmbedded: 'Apri prima in una nuova scheda',
    guideTitleIOS: 'Installa su iPhone',
    guideTitleDefault: 'Installa come app mobile',
    embeddedNote:
      'L’invito è attualmente incorporato. Aprilo prima in una scheda del browser dedicata prima di installarlo.',
    openOwnTab: 'Apri l’app in una nuova scheda',
    embeddedHint:
      'Poi tocca „Installa come app“ oppure nel menu del browser „Aggiungi alla schermata Home“.',
    inAppWarning:
      'Stai aprendo la pagina da WhatsApp o un’altra app. Tocca il menu e scegli „Apri nel browser“ per consentire l’installazione.',
    iosStep1:
      'Apri il link direttamente in Safari (se aperto da WhatsApp, tocca prima l’icona Safari in basso a destra).',
    iosStep2Before: 'Tocca in basso l’icona',
    iosStep2Share: 'Condividi',
    iosStep3: 'Scorri verso il basso e tocca „Aggiungi alla schermata Home“.',
    defaultIntro:
      'Apri il link diretto nel browser del telefono per aggiungere l’icona alla schermata Home:',
    androidTitle: 'Android (Chrome)',
    androidText: 'Dal menu a tre puntini scegli „Installa app“ o „Aggiungi a schermata Home“.',
    iphoneTitle: 'iPhone e iPad (Safari)',
    iphoneText: 'Apri in Safari, tocca Condividi in basso e scegli „Aggiungi alla schermata Home“.',
    understood: 'Ho capito',
    sectionEyebrow: 'Per smartphone e in viaggio · Funziona anche offline',
    sectionTitle: 'La nostra app sul vostro telefono',
    sectionBodyInstalled:
      'Stai già usando la versione installata. Copia il link qui per condividerlo su WhatsApp con famiglia e amici.',
    sectionBodyDefault:
      'Salvate l’invito con programma, indirizzo, foto e richieste musicali direttamente sulla schermata Home — oppure condividete il link su WhatsApp.',
    sectionEmbeddedWarn:
      'Importante per Chrome: prima di installare, aprite l’app tramite il pulsante in una scheda dedicata.',
    sectionDevWarn:
      'Nota per WhatsApp: questa anteprima è visibile solo a voi. Per condividere con gli ospiti usate l’indirizzo GitHub Pages (github.io).',
    shareWhatsapp: 'Condividi su WhatsApp',
    copyLink: 'Copia link app',
    linkCopied: 'Link copiato',
    whatsappMessagePrefix:
      'Ecco l’app del matrimonio di Tereza e Markus (27–28 agosto 2027 al Mairhof di Sluderno) — aprila nel browser e salvala sul telefono:',
    offlineBadge: 'Modalità offline · Informazioni salvate disponibili',
  },
  scheduleItems: {
    '01-freitag-ankunft': {
      day: 'Venerdì 27.08.2027',
      time: 'Pomeriggio',
      title: 'Arrivo degli ospiti con pernottamento',
      location: 'FlowFarm Mairhof · Camere e corte',
      description:
        'Arrivo rilassato a Gschneir per tutti gli ospiti che pernottano al Mairhof o nei dintorni già dal venerdì.',
    },
    '02-freitag-kennenlernen': {
      day: 'Venerdì 27.08.2027',
      time: 'ore 18:00',
      title: 'Primo incontro e cena insieme',
      location: 'Stube storica del 1530',
      description:
        'Inizio accogliente del weekend di nozze: ci ritroviamo per conoscerci e cenare insieme nella Stube storica.',
    },
    '03-samstag-lama': {
      day: 'Sabato 28.08.2027',
      time: '10:00 – 11:30',
      title: 'Passeggiata con i lama per bambini',
      location: 'Maso e prati intorno a Gschneir',
      description:
        'Passeggiata mattutina insieme ai lama sui prati soleggiati — un’esperienza speciale per bambini, famiglie e amanti della natura. Aperta anche agli ospiti senza pernottamento.',
    },
    '04-samstag-massage': {
      day: 'Sabato 28.08.2027',
      time: '10:00 – 13:00',
      title: 'Massaggio rilassante (su prenotazione)',
      location: 'Zona relax · FlowFarm Mairhof',
      description:
        'In parallelo alla passeggiata con i lama potete concedervi un momento di relax — aperto anche agli ospiti senza pernottamento, al raggiungimento del numero minimo di iscritti entro il 31 luglio 2027.',
    },
    '05-samstag-ankunft': {
      day: 'Sabato 28.08.2027',
      time: 'ore 14:00',
      title: 'Preparazione alla cerimonia, arrivo ultimi ospiti',
      location: 'Giardino e terrazza',
      description: 'Un caloroso benvenuto a tutti gli ospiti.',
    },
    '06-samstag-trauung': {
      day: 'Sabato 28.08.2027',
      time: 'ore 14:30',
      title: 'Cerimonia presso la cappella del maso',
      location: 'Cappella e prato della cappella',
      description:
        'La cerimonia di Tereza e Markus nella storica cappella della Santissima Trinità a Gschneir con scambio degli anelli e musica.',
    },
    '07-samstag-empfang': {
      day: 'Sabato 28.08.2027',
      time: 'ore 15:30',
      title: 'Aperitivo e torta nuziale',
      location: 'Giardino davanti alla chiesetta',
      description:
        'Taglio della torta nuziale, caffè e foto ricordo insieme davanti al panorama alpino.',
    },
    '08-samstag-dinner': {
      day: 'Sabato 28.08.2027',
      time: 'dalle 16:30',
      title: 'Pranzo di nozze in giardino',
      location: 'Giardino davanti alla chiesetta',
      description:
        'Cucina regionale nel giardino davanti alla chiesetta accompagnata da selezionati vini altoatesini.',
    },
    '09-samstag-musik': {
      day: 'Sabato 28.08.2027',
      time: 'dalle 20:00',
      title: 'Musica, balli e festa estiva',
      location: 'Sala feste e corte',
      description:
        'Dalle 20:00 parte la lunga notte di festa con musica libera — inviateci le vostre richieste musicali entro il 20 agosto 2027!',
    },
  },
};

const EN_TRANSLATIONS: TranslationPack = {
  langSwitcherAria: 'Choose language',
  common: {
    optionalGoogle: 'Optional with Google',
    signIn: 'Sign in',
    signOut: 'Sign out',
    coupleSignIn: 'Couple sign-in',
    signInAsCouple: 'Sign in as couple',
    signedInAs: 'Signed in as',
    copied: 'Copied',
    closeWindow: 'Close window',
    sending: 'Sending…',
    emailsSendingWait: 'Sending emails, please wait a moment…',
    invalidEmail: 'Please enter a valid email address (e.g. name@example.com).',
    nameAndEmailRequired: 'Please enter your name and email address.',
    atLeastOnePerson: 'Please specify at least 1 person (adult or child).',
    yes: 'Yes',
    no: 'No',
    person: 'person',
    persons: 'people',
    adult: 'adult',
    adults: 'adults',
    child: 'child',
    children: 'children',
    namePlaceholder: 'Full name',
    emailPlaceholder: 'name@example.com',
    fullNamePlaceholder: 'e.g. Claire & Thomas Miller',
    emailConfirmLabel: 'Email for confirmation *',
  },
  passwordGate: {
    eyebrow: 'Private wedding invitation',
    subtitle:
      '27–28 August 2027 · FlowFarm Mairhof, Schluderns. Please enter the invitation password to view the schedule, details, and RSVP.',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter password',
    unlockCta: 'Open invitation',
    wrongPassword: 'That password does not match. Please try again.',
    tip: 'Tip: Once you save this page to your phone’s home screen as an app, it opens directly without asking for the password again.',
  },
  header: {
    navAria: 'Main navigation',
    invitation: 'Invitation',
    schedule: 'Schedule',
    location: 'Location',
    photos: 'Photos',
    photosUpload: 'Photos & Upload',
    musicWishes: 'Song Requests',
    guestbook: 'Guestbook',
    couple: 'Couple',
    coupleArea: 'Couple Area',
    rsvpNow: 'RSVP Now',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
  footer: {
    photos: 'Photos',
    musicWishes: 'Song Requests',
    guestbook: 'Guestbook',
    rsvp: 'RSVP',
    mobileApp: 'Mobile App',
    coupleArea: 'Couple Area',
  },
  hero: {
    headlineSuffix: 'are saying I do.',
    intro:
      'warmly invite you to an unforgettable summer wedding at FlowFarm Mairhof in Schluderns — with the ceremony at the historic chapel, wedding dining in the garden in front of the church, and a summer night party in the party room overlooking the Ortler.',
    rsvpCta: 'RSVP',
    photosCta: 'View photos & chapel',
    rsvpDeadlinePrefix: 'RSVP',
    rsvpDeadlineText: 'preferably by 30 May 2027',
    photoAlt: 'Laughing together',
    photoCaptionSuffix: 'We look forward to celebrating with you at',
    countdownLabel: 'Countdown to the ceremony',
    ourBigDay: 'Our big day',
    daysShort: 'days',
    hoursShort: 'hrs',
    minutesShort: 'min',
    fridayLabel: 'Friday 27 Aug · Arrival & first gathering in the Stube',
    fridayTime: '18:00',
    fridaySub: 'Welcome & dinner',
    saturdayLabel: 'Saturday 28 Aug · Morning & celebration',
    saturdaySub: 'Llamas & massage · Ceremony · music from 20:00',
    dressCodeLabel: 'Dress code',
    dressCodeValue: 'Festive Summer · Light Natural Tones',
    venueCityValue: 'Schluderns in Vinschgau, South Tyrol',
    hourSuffix: '',
  },
  story: {
    portraitAlt: 'Couple portrait by the lake',
    fig1Suffix: 'by the lake',
    eyebrow: 'Our Story · Wedding Weekend',
    title: 'From our first shared paths to FlowFarm Mairhof',
    text: 'Many shared adventures, hikes in the mountains, days by the sea, in the deserts of Arabia or in the City of Love, and countless unforgettable evenings with our loved ones bring us to FlowFarm Mairhof in Schluderns on 27 and 28 August 2027. High above the Vinschgau valley, between the historic Stube, the modern party room, and the Holy Trinity Chapel, we want to say I do with views of the Ortler.',
    weekendLabel: 'Wedding weekend',
    weekendValue: '27–28 August 2027',
    locationLabel: 'Venue',
    regionLabel: 'Region',
    scheduleEyebrow: 'Friday & Saturday',
    scheduleTitle: 'Our weekend schedule at a glance',
    lamaCta: 'Sign up for llama walk',
    massageCtaNew: 'Sign up for massage',
    massageCtaEdit: 'Edit massage sign-up',
    registeredPrefix: 'Registered',
    musicCta: 'Submit a song request for the party from 20:00',
    fig2Alt: 'Historic 1530 Stube at FlowFarm Mairhof for Friday evening dinner',
    fig2Caption: 'Fig. 2 — The historic 1530 Stube for our Friday welcome dinner',
    fig2Fallback: 'Historic Stube · Friday',
    fig3Alt: 'Inside the rose-decorated chapel at FlowFarm Mairhof',
    fig3Caption: 'Fig. 3 — The Mairhof chapel ready for our Saturday ceremony',
    fig3Fallback: 'Chapel · FlowFarm Mairhof',
    fig4Alt: 'Sunlit panoramic room at FlowFarm Mairhof overlooking the Vinschgau valley',
    fig4Caption: 'Fig. 4 — Sunlit panoramic room (rain plan) overlooking the valley',
    fig4Fallback: 'Panoramic Room · FlowFarm Mairhof',
  },
  massageModal: {
    eyebrow: 'Saturday, 28 Aug 2027 · 10:00 – 13:00 · By 31 July 2027',
    title: 'Massage pre-registration',
    intro: 'Alongside the llama walk, we are planning massages at the Mairhof. This offer is also open to guests not staying overnight. Please sign up by 31 July 2027 — it will take place if enough guests register, and we will confirm in good time!',
    noLoginNote: 'No sign-in required · Email confirmation',
    nameLabel: 'Your name *',
    personCountLabel: 'Number of people',
    windowLabel: 'Preferred time slot',
    notesLabel: 'Note / preference (optional)',
    notesPlaceholder: 'e.g. neck/back or second person’s name',
    submitNew: 'Reserve spot',
    submitUpdate: 'Update registration',
    cancelCta: 'Cancel registration',
    canceledSuccess: 'Your massage registration has been canceled.',
    savedEmailSent: 'Your massage registration has been sent to {email}',
    savedInAppSuffix: ' and saved in the app',
    confirmSentPrefix: 'A confirmation was sent to',
    confirmFailedPrefix: 'Confirmation email could not be delivered to',
    savedOnlyPrefix: 'Saved in the app. ',
    saveErrorFallback: 'Could not save registration.',
    windows: {
      flexibel: 'Flexible (10:00 – 13:00)',
      '10:00-11:00': '10:00 – 11:00',
      '11:00-12:00': '11:00 – 12:00',
      '12:00-13:00': '12:00 – 13:00',
    },
  },
  lamaModal: {
    eyebrow: 'Saturday, 28 Aug 2027 · 10:00 – 11:30',
    title: 'Llama walk sign-up',
    intro: 'Sign up quickly without logging in for our shared walk with the llamas — it is also open to guests not staying overnight. You will receive an instant email confirmation.',
    adultsLabel: 'Number of adults',
    childrenLabel: 'Number of children',
    notesLabel: 'Note (optional)',
    notesPlaceholder: 'e.g. children’s ages or stroller',
    submitCta: 'Sign up for llama walk',
    savedEmailSent: 'Your llama walk sign-up has been sent to {email}',
    savedInAppSuffix: ' and saved to the list',
    confirmSentPrefix: 'A confirmation was sent to',
    confirmFailedPrefix: 'Confirmation email could not be delivered to',
    savedOnlyPrefix: 'Saved in the app. ',
    saveErrorFallback: 'Sign-up failed.',
  },
  location: {
    eyebrow: 'Practical Information · Guest Guide',
    title: 'Venue, Travel & Accommodation',
    tablistAria: 'Venue details',
    tabs: {
      venue: 'Farm & Garden',
      travel: 'Travel & Parking',
      hotels: 'Hotels & Stays',
      registry: 'Gifts',
    },
    venueDescription:
      'The centuries-old mountain farm in Gschneir at around 1,350 m combines the historic 1530 Stube with a sunlit modern party room and its own chapel on the meadow — with open views of the Ortler and Stelvio Pass. For the meadow around the chapel, we recommend block heels or flat shoes.',
    copyAddress: 'Copy address',
    badWeatherTitle: 'Chapel & weather plan',
    badWeatherText:
      'If mountain weather rolls in, we will move directly from the chapel meadow into the covered party room and historic Stube.',
    tempTitle: 'Evening temperatures at 1,350 m',
    tempText:
      'Evenings in Gschneir above Schluderns get pleasantly crisp — please bring a warm jacket or shawl for the starry night.',
    carEyebrow: 'By car',
    carTitle: 'Via Resia Pass or Merano',
    carText:
      'Arrive from the north via Resia Pass (SS40) or from the south via Bolzano and Merano (SS38). Free parking is available right at FlowFarm Mairhof.',
    trainEyebrow: 'By train',
    trainTitle: 'Schluderns Station (Vinschgau)',
    trainText:
      'Convenient connection on the Vinschgau railway from Merano or Malles straight to Schluderns station. From there it is just a short distance to the Mairhof.',
    returnEyebrow: 'Getting back at night',
    returnTitle: 'Everything within walking distance',
    returnText:
      'All three accommodations are comfortably within walking distance of the Mairhof — so you can relax and celebrate with us all evening.',
    hotelsIntro1:
      'All three accommodations are within walking distance. Room assignments are arranged by the couple, taking specific needs (e.g. children and seniors) into account.',
    hotelsIntro2Before: 'Indicative cost is approx.',
    hotelsIntro2Cost: '€80 / night',
    hotelsIntro2After: 'Exact costs will be communicated upon reservation.',
    mairhofMeta: 'Right on the farm · Under one roof',
    mairhofDesc:
      'For the closest family circle, stylish suites right at FlowFarm Mairhof are available including organic regional breakfast.',
    ortlerblickMeta: 'Gschneir & area · Walking distance',
    ortlerblickDesc:
      'Right nearby in Gschneir and surroundings, cozy rooms and guesthouses are within easy walking distance of the Mairhof.',
    palihofMeta: 'Gschneir · Walking distance',
    palihofDesc:
      'Charming accommodation in Gschneir within walking distance of the wedding venue — featuring its own Buschenschank tavern with warm kitchen, ideal for a relaxed weekend in Vinschgau.',
    registryTitle: 'Gifts & Honeymoon',
    registryText:
      'Your presence at the Mairhof in Schluderns is the greatest gift for Tereza & Markus. If you would still like to give something extra, we are grateful for support toward our honeymoon.',
    registryNote:
      'For surprises, program ideas, or questions, please contact our witnesses in advance or write to us via the RSVP form.',
  },
  gallery: {
    eyebrow: 'FlowFarm Mairhof & Chapel · Share memories',
    title: 'Wedding Photos & Upload',
    filterAria: 'Filter photos by category',
    allTab: 'All',
    categories: {
      archiv: 'From Archive & Life',
      kapelle: 'Chapel & Ceremony',
      empfang: 'Reception & Yard',
      dinner: 'Dinner & Party Room',
      feier: 'Party & Dancing',
      portrait: 'Couple & Guests',
    },
    shareTitle: 'Share photos with {couple}',
    shareSubtitlePrefix: 'Just enter your name, email, and attach up to',
    shareSubtitleSuffix: 'photos — no sign-in required.',
    archiveNoticeLead: 'From Archive & Life:',
    archiveNoticeBody:
      'Starting now, you can upload old photos and fond memories with Tereza and/or Markus here — uploaded photos will be projected during the party.',
    nameLabel: 'Full name *',
    emailLabel: 'Email address *',
    fileLabelPrefix: 'Photo attachment (JPG, PNG, or WebP · max.',
    fileLabelSuffix: 'photos) *',
    dropTitleEmpty: 'Drag photos here or select files',
    dropTitleSelectedOne: 'photo selected',
    dropTitleSelectedMany: 'photos selected',
    dropSubEmpty: 'Click to attach images from your phone or computer',
    clearSelection: 'Clear selection',
    submitCta: 'Send photos',
    uploadingCta: 'Uploading…',
    uploadingWait: 'Uploading and sending photos, please wait a moment…',
    lockedEyebrow: 'Protected view · Couple only',
    lockedNonAdminEyebrow: 'Access restricted to the couple',
    lockedTitle: 'Gallery is only viewable with couple sign-in',
    lockedBodyGuest:
      'You can upload your own photos above without signing in. Viewing the full wedding gallery is restricted exclusively to the couple account.',
    lockedBodyNonAdminBefore: 'You are currently signed in as',
    lockedBodyNonAdminAfter:
      '. You can upload photos above anytime — for privacy, viewing the full gallery is enabled only for the couple account.',
    loading: 'Loading wedding photos…',
    emptyTitle: 'No photos in this category yet',
    emptyBody: 'Upload the first snapshots from the wedding weekend!',
    deleteAria: 'Delete photo',
    closePreviewAria: 'Close preview',
    takenByPrefix: 'Taken by',
    errNameEmail: 'Please enter your full name and email address.',
    errNoFile: 'Please attach at least one photo.',
    errMaxFiles: 'You can attach a maximum of {max} photos at a time.',
    errType: 'Please select only image files (JPG, PNG, or WebP).',
    sentOne: 'Your photo has been',
    sentMany: 'Your {count} photos have been',
    sentEmailSuffix: 'sent via email to {email}',
    sentDbSuffix: ' and saved to the private wedding gallery',
    confirmSentPrefix: ' A confirmation was sent to',
    confirmFailedPrefix: ' Note: Confirmation email could not be delivered to',
    partialDbWarning: ' (Note: gallery save partially skipped.)',
    savedDbOnlySuffix: ' safely saved for the couple in the wedding gallery.',
    emailNotSentFallback: 'Email notification could not be sent additionally right now.',
    uploadFailedFallback: 'Upload failed.',
    deleteFailedFallback: 'Could not delete photo.',
    downloadAllCta: 'Download all photos',
    downloadingAllCta: 'Creating ZIP…',
    downloadAllEmpty: 'No guest photos available to download yet.',
    downloadAllSuccess: '{count} photos downloaded as ZIP.',
    downloadAllPartial:
      'Downloaded {downloaded} of {total} photos ({failed} could not be loaded).',
    curatedCaptions: {
      'mairhof-garten-ortler': 'View from the garden of FlowFarm Mairhof across Schluderns to the Ortler',
      'mairhof-panorama': 'FlowFarm Mairhof in Gschneir — farm view with historic timber building & party room',
      'mairhof-kapelle-aussen': 'The farm chapel with bell tower and garden in Schluderns',
      'mairhof-kapelle-innen': 'Inside the rose-decorated Mairhof chapel',
      'mairhof-kapelle-tuer': 'Open chapel door with roses overlooking the Vinschgau mountains',
      'mairhof-partyraum': 'Sunlit panoramic room overlooking the valley',
      'mairhof-stube': 'The historic 1530 Stube at FlowFarm Mairhof',
      'tereza-markus-portrait': 'Tereza & Markus — We look forward to the weekend with you',
      'tereza-markus-portrait-lachen': 'Tereza & Markus — Laughing together',
    },
  },
  songs: {
    eyebrow: 'Saturday from 20:00 · Please send by 20 August 2027',
    title: 'Your song requests for the party',
    intro:
      'From 20:00 it is open music in the party room and courtyard. Please send us your song requests by 20 August 2027 without logging in — you will receive a personal confirmation email.',
    copyLink: 'Share request link',
    linkCopied: 'Link copied',
    plannerLinkBefore: 'Download all',
    plannerLinkAfter: 'requests in Couple Planner →',
    formTitle: 'Submit a song request',
    formNote:
      'The full list stays private with the couple — please send by 20 August 2027. You will receive an email confirmation.',
    noLoginNote: 'No sign-in required · Email confirmation',
    nameLabel: 'Your name *',
    artistLabel: 'Artist / band *',
    artistPlaceholder: 'e.g. Queen, Fleetwood Mac, ABBA',
    songTitleLabel: 'Song title *',
    songTitlePlaceholder: 'Title of the song',
    noteLabel: 'Short note (optional)',
    notePlaceholder: 'e.g. for singing along later',
    submitCta: 'Send song request',
    errRequired: 'Please enter name, email, artist, and song title.',
    sentPrefix: 'Thank you! Your song request',
    sentMiddle: 'was sent to',
    sentDbSuffix: ' and saved to the list',
    confirmSentPrefix: 'You received a confirmation email at',
    confirmFailedPrefix: 'Note: Confirmation email could not be delivered to',
    savedDbOnlyPrefix: 'Your song request was saved in the app. ',
    emailFailedFallback: 'Email could not be sent.',
    saveFailedFallback: 'Could not save song request.',
  },
  rsvp: {
    eyebrowPrefix: 'RSVP · Reply',
    title: 'Will you join us?',
    introBeforeDeadline: 'Please let us know',
    introMiddle:
      'via the form below — including how many adults and children are attending and which nights (27 or 28 August) you need accommodation. Your reply is automatically sent to',
    introAfterEmail: 'and you will receive a confirmation email at the address provided.',
    directTitle: 'Simple & direct',
    directBody:
      'You can fill out and submit the form without signing in — your reply is automatically emailed and saved in our guest list. If you want to edit or withdraw it later, you can optionally sign in with Google.',
    loadingStatus: 'Loading RSVP status…',
    directSendBefore: 'Sent directly to',
    directSendAfter: '',
    optionalGoogleSignIn: 'Optional sign-in with Google',
    currentStatusLabel: 'Current status:',
    statusAttendingPrefix: 'Attending',
    adultsShort: 'ad.',
    childrenShort: 'ch.',
    statusDeclined: 'Unable to attend',
    tableAssignmentPrefix: 'Table assignment:',
    attendanceLabel: 'Attendance',
    attendYes: 'Joyfully accepting',
    attendNo: 'Regretfully unable to attend',
    nameLabel: 'Full name *',
    emailLabel: 'Email for questions *',
    adultsLabel: 'Number of adults *',
    childrenLabel: 'Number of children',
    stayTitle: 'Overnight stay',
    stay27Label: 'Overnight stay on 27 August 2027',
    stay27Sub: 'Friday to Saturday',
    stay28Label: 'Overnight stay on 28 August 2027',
    stay28Sub: 'Saturday to Sunday',
    companionsLabel: 'Names of guests / children (optional)',
    companionsPlaceholder: 'If more than 1 person',
    dietaryLabel: 'Allergies & notes',
    dietaryPlaceholder: 'e.g. lactose-free, baby crib',
    notesLabel: 'Personal note for the couple',
    notesPlaceholder: 'Optional note or warm wishes…',
    submitAttendNew: 'Confirm attendance',
    submitAttendUpdate: 'Update RSVP',
    submitDeclineNew: 'Send reply',
    submitDeclineUpdate: 'Update decline',
    withdrawCta: 'Withdraw reply',
    openMailAppCta: 'Send via email app',
    errMinPerson: 'Please specify at least 1 person (adult or child).',
    sentAttendPrefix: 'Thank you! Your RSVP was automatically sent to',
    sentDeclinePrefix: 'Thank you for letting us know! Your reply was automatically sent to',
    sentDbAttendSuffix: ' and saved to the guest list',
    sentDbDeclineSuffix: ' and saved',
    confirmSentPrefix: ' A confirmation was also sent to',
    confirmSentSuffix: '(please check your spam folder if needed).',
    confirmFailedPrefix: ' Note: Confirmation email could not be delivered to',
    dbSkippedNotePrefix: ' (Note: guest list save skipped:',
    savedDbOnlyPrefix: 'Your reply was saved in the app. ',
    mailUnavailableFallback: 'Automatic email service is currently unavailable.',
    sendViaMailSuffix: ' You can send it directly via your email app:',
    saveFailedFallback: 'Save failed.',
    withdrawSuccess: 'Your saved reply has been removed.',
    withdrawFailedFallback: 'Delete failed.',
  },
  guestbook: {
    eyebrow: 'Wishes · For the keepsake book',
    title: 'Digital Guestbook',
    intro:
      'Leave us a few personal lines, advice for married life, or shared memories without signing in — you will receive an email confirmation afterwards.',
    noLoginNote: 'No sign-in required · Visible only to the couple',
    nameLabel: 'Your name *',
    relationLabel: 'How do you know the couple? *',
    relationDefault: 'Friends of the couple',
    relationPlaceholder: 'e.g. family, friends, Vinschgau, neighbors',
    messageLabel: 'Your message *',
    messagePlaceholder: 'All the best on your journey together…',
    submitCta: 'Send wishes',
    lockedEyebrow: 'Protected view · Couple only',
    lockedNonAdminEyebrow: 'Access restricted to the couple',
    lockedTitle: 'Guestbook entries are only viewable with couple sign-in',
    lockedBodyGuest:
      'You can submit your wishes on the left without signing in. All entries remain private and are visible solely to the couple account.',
    lockedBodyNonAdminBefore: 'You are currently signed in as',
    lockedBodyNonAdminAfter:
      '. You can send a new wish anytime — for privacy, all collected entries are only visible to the couple account.',
    loading: 'Loading guestbook entries…',
    emptyTitle: 'No wishes yet',
    emptyBody: 'Be the first to leave a message for the couple.',
    justNow: 'Just now',
    deleteAria: 'Delete entry',
    errRequired: 'Please enter your name, email address, and a message.',
    sentPrefix: 'Thank you for your kind words! Your entry was sent to',
    sentDbSuffix: ' and safely saved for the couple in the guestbook',
    confirmSentPrefix: 'Confirmation sent to',
    confirmFailedPrefix: 'Note: Confirmation email could not be delivered to',
    savedDbOnlyPrefix: 'Your entry was safely saved for the couple in the guestbook. ',
    emailFailedFallback: 'Email could not be sent right now.',
    saveFailedFallback: 'Could not save entry.',
    deleteFailedFallback: 'Could not delete entry.',
  },
  pwa: {
    btnEmbedded: 'Open & install app separately',
    btnInstall: 'Install as mobile app',
    btnIOS: 'Save on iPhone as app',
    closeGuideAria: 'Close guide',
    guideEyebrow: 'Tereza & Markus · Wedding App',
    guideTitleEmbedded: 'Open in a separate tab first',
    guideTitleIOS: 'Install on iPhone',
    guideTitleDefault: 'Install as mobile app',
    embeddedNote:
      'This invitation is currently embedded. Please open it in its own browser tab before installing.',
    openOwnTab: 'Open wedding app in new tab',
    embeddedHint:
      'Then tap "Install as mobile app" or use your browser menu "Add to Home Screen".',
    inAppWarning:
      'You are viewing this page inside WhatsApp or another app. Open the menu and select "Open in browser" first so the app can be installed.',
    iosStep1:
      'Open the link directly in Safari (if opened from WhatsApp, tap the Safari icon at bottom right first).',
    iosStep2Before: 'Tap the bottom toolbar icon',
    iosStep2Share: 'Share',
    iosStep3: 'Scroll down and tap "Add to Home Screen".',
    defaultIntro:
      'Open the direct link in your smartphone browser to add the app icon to your home screen:',
    androidTitle: 'Android (Chrome)',
    androidText: 'In the three-dot menu, choose "Install app" or "Add to Home screen".',
    iphoneTitle: 'iPhone & iPad (Safari)',
    iphoneText: 'Open in Safari, tap Share below, and choose "Add to Home Screen".',
    understood: 'Got it',
    sectionEyebrow: 'For smartphone & travel · Works offline',
    sectionTitle: 'Our wedding app for your phone',
    sectionBodyInstalled:
      'You are already using the installed app version. Copy the link here to share it with family and friends on WhatsApp.',
    sectionBodyDefault:
      'Save the invitation with schedule, address, photos, and song requests straight to your home screen — or share the link via WhatsApp.',
    sectionEmbeddedWarn:
      'Important for Chrome install: open the app in a separate browser tab using the button before installing.',
    sectionDevWarn:
      'WhatsApp note: this preview is only visible to you. Open your live GitHub Pages URL (github.io) to share with all guests.',
    shareWhatsapp: 'Share on WhatsApp',
    copyLink: 'Copy app link',
    linkCopied: 'Link copied',
    whatsappMessagePrefix:
      'Here is the wedding app for Tereza & Markus (27–28 August 2027 at Mairhof in Schluderns) — open in your browser & save to your phone:',
    offlineBadge: 'Offline mode · Saved details available',
  },
  scheduleItems: {
    '01-freitag-ankunft': {
      day: 'Friday, 27 Aug 2027',
      time: 'Afternoon',
      title: 'Arrival of overnight guests',
      location: 'FlowFarm Mairhof · Rooms & Yard',
      description:
        'Relaxed arrival in the hamlet of Gschneir for all guests staying at the Mairhof or nearby from Friday.',
    },
    '02-freitag-kennenlernen': {
      day: 'Friday, 27 Aug 2027',
      time: '18:00',
      title: 'First gathering & welcome dinner',
      location: 'Historic 1530 Stube',
      description:
        'Cozy kick-off to the wedding weekend: join us to meet and enjoy dinner together in the historic Stube.',
    },
    '03-samstag-lama': {
      day: 'Saturday, 28 Aug 2027',
      time: '10:00 – 11:30',
      title: 'Llama walk with children',
      location: 'Farm & meadows around Gschneir',
      description:
        'Morning walk with the llamas across the sunny meadows — a special experience for children, families, and nature lovers. This offer is also open to guests not staying overnight.',
    },
    '04-samstag-massage': {
      day: 'Saturday, 28 Aug 2027',
      time: '10:00 – 13:00',
      title: 'Relaxing massage (by pre-registration)',
      location: 'Quiet area · FlowFarm Mairhof',
      description:
        'Parallel to the llama walk you can treat yourself — also open to guests not staying overnight, taking place if enough guests sign up by 31 July 2027.',
    },
    '05-samstag-ankunft': {
      day: 'Saturday, 28 Aug 2027',
      time: '14:00',
      title: 'Preparation for ceremony, arrival of remaining day guests',
      location: 'Courtyard garden & terrace',
      description: 'A warm welcome for all wedding guests.',
    },
    '06-samstag-trauung': {
      day: 'Saturday, 28 Aug 2027',
      time: '14:30',
      title: 'Ceremony at the farm chapel',
      location: 'Chapel & chapel meadow',
      description:
        'The wedding ceremony of Tereza & Markus inside the historic Holy Trinity Chapel of Gschneir with ring exchange and music.',
    },
    '07-samstag-empfang': {
      day: 'Saturday, 28 Aug 2027',
      time: '15:30',
      title: 'Reception & wedding cake',
      location: 'Garden in front of the church',
      description:
        'Cutting the wedding cake, coffee, and shared photos against the alpine backdrop.',
    },
    '08-samstag-dinner': {
      day: 'Saturday, 28 Aug 2027',
      time: 'from 16:30',
      title: 'Wedding meal in the garden',
      location: 'Garden in front of the church',
      description:
        'Regional dishes in the garden in front of the church accompanied by selected South Tyrolean wines.',
    },
    '09-samstag-musik': {
      day: 'Saturday, 28 Aug 2027',
      time: 'from 20:00',
      title: 'Music, dancing & summer night party',
      location: 'Party room & courtyard',
      description:
        'From 20:00 the party night begins with open music — please send us your song requests by 20 August 2027 for the playlist!',
    },
  },
};

export const TRANSLATIONS: Record<Language, TranslationPack> = {
  de: DE_TRANSLATIONS,
  cs: CS_TRANSLATIONS,
  it: IT_TRANSLATIONS,
  en: EN_TRANSLATIONS,
};

export function localizeScheduleItem(
  item: ScheduleItem,
  language: Language,
  copy: TranslationPack,
): ScheduleItem {
  if (language === 'de') return item;
  const localized = copy.scheduleItems[item.id];
  if (!localized) return item;
  return {
    ...item,
    day: localized.day,
    time: localized.time,
    title: localized.title,
    location: localized.location,
    description: localized.description,
  };
}

export function getLocalizedConfigField(
  field: 'dressCode' | 'storyTitle' | 'storyText' | 'registryText' | 'rsvpDeadline' | 'venueCity',
  config: WeddingConfig,
  language: Language,
  copy: TranslationPack,
): string {
  if (language === 'de') {
    return config[field];
  }
  switch (field) {
    case 'dressCode':
      return copy.hero.dressCodeValue;
    case 'storyTitle':
      return copy.story.title;
    case 'storyText':
      return copy.story.text;
    case 'registryText':
      return copy.location.registryText;
    case 'rsvpDeadline':
      return copy.hero.rsvpDeadlineText;
    case 'venueCity':
      return copy.hero.venueCityValue;
  }
}
