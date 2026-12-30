/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onAuthStateChanged, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { CouplePlannerSection } from './components/CouplePlannerSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GuestbookSection } from './components/GuestbookSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LocationAndInfoTabs } from './components/LocationAndInfoTabs';
import { PasswordGate } from './components/PasswordGate';
import { PhotoGallerySection } from './components/PhotoGallerySection';
import { AppInstallAndShareSection, OfflineIndicator } from './components/PWAInstallBanner';
import { RsvpSection } from './components/RsvpSection';
import { SongWishesSection } from './components/SongWishesSection';
import { StoryAndTimelineSection } from './components/StoryAndTimelineSection';
import {
  auth,
  checkIsAdmin,
  fetchGuestbookEntries,
  fetchScheduleItems,
  fetchSongWishes,
  fetchUserMassageRegistration,
  fetchWeddingConfig,
  fetchWeddingPhotos,
  resolveRedirectAuth,
  saveWeddingConfig,
  signInWithGoogle,
  signOutUser,
} from './lib/firebase';
import { LanguageProvider, useLanguage } from './lib/i18n';
import { getLocalizedConfigField } from './lib/translations';
import {
  DEFAULT_SCHEDULE_ITEMS,
  DEFAULT_WEDDING_CONFIG,
  type GuestbookEntry,
  type MassageRegistration,
  type ScheduleItem,
  type SongWish,
  type WeddingConfig,
  type WeddingPhoto,
} from './types/wedding';

const LEGACY_NAMES_REGEX = /\b(sophie|sofie|lukas)\b/i;

function sanitizeRemoteConfig(remote: WeddingConfig): {
  config: WeddingConfig;
  hadLegacyNames: boolean;
} {
  let hadLegacyNames = false;
  const pick = (val: string | undefined, fallback: string) => {
    if (!val || LEGACY_NAMES_REGEX.test(val)) {
      if (val && LEGACY_NAMES_REGEX.test(val)) hadLegacyNames = true;
      return fallback;
    }
    return val;
  };

  return {
    hadLegacyNames,
    config: {
      ...remote,
      coupleNames: pick(remote.coupleNames, DEFAULT_WEDDING_CONFIG.coupleNames),
      weddingDateIso: remote.weddingDateIso || DEFAULT_WEDDING_CONFIG.weddingDateIso,
      rsvpDeadline:
        !remote.rsvpDeadline || remote.rsvpDeadline === '20. Juni 2027'
          ? DEFAULT_WEDDING_CONFIG.rsvpDeadline
          : remote.rsvpDeadline,
      venueName: pick(remote.venueName, DEFAULT_WEDDING_CONFIG.venueName),
      venueCity: pick(remote.venueCity, DEFAULT_WEDDING_CONFIG.venueCity),
      venueAddress: pick(remote.venueAddress, DEFAULT_WEDDING_CONFIG.venueAddress),
      dressCode: pick(remote.dressCode, DEFAULT_WEDDING_CONFIG.dressCode).replace(
        /\s*(?:&|und|·)\s*Alpine Eleganz/gi,
        '',
      ),
      storyTitle: pick(remote.storyTitle, DEFAULT_WEDDING_CONFIG.storyTitle).replace(
        /wintergarten/gi,
        'Partyraum',
      ),
      storyText: pick(remote.storyText, DEFAULT_WEDDING_CONFIG.storyText)
        .replace(/wintergarten/gi, 'Partyraum')
        .replace(
          'Viele gemeinsame Abenteuer, Wanderungen in den Bergen und unzählige unvergessene Abende',
          'Viele gemeinsame Abenteuer, Wanderungen in den Bergen, am Meer, in den Wüsten Arabiens oder in der Stadt der Liebe und unzählige unvergessene Abende',
        ),
      registryText: pick(remote.registryText, DEFAULT_WEDDING_CONFIG.registryText)
        .replace(/wintergarten/gi, 'Partyraum')
        .replace(/\s*[—–-]\s*eine kleine Wunschbox steht am Abend im (?:Partyraum|Wintergarten) bereit\.?/gi, '.'),
    },
  };
}

const UNLOCK_STORAGE_KEY = 'tm_wedding_unlocked_v2';

function checkInitialAccess(): boolean {
  if (typeof window === 'undefined') return true;
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  if (isStandalone) return true;
  try {
    return window.localStorage.getItem(UNLOCK_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function WeddingAppContent() {
  const { language, copy } = useLanguage();
  const [hasAccess, setHasAccess] = useState<boolean>(() => checkInitialAccess());
  const [activeSection, setActiveSection] = useState<'guest' | 'planner'>('guest');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [config, setConfig] = useState<WeddingConfig>(DEFAULT_WEDDING_CONFIG);
  const [needsConfigMigration, setNeedsConfigMigration] = useState(false);
  const [schedule, setSchedule] = useState<ScheduleItem[]>(DEFAULT_SCHEDULE_ITEMS);
  const [guestbook, setGuestbook] = useState<GuestbookEntry[]>([]);
  const [loadingGuestbook, setLoadingGuestbook] = useState(true);
  const [guestbookError, setGuestbookError] = useState<string | null>(null);

  const [photos, setPhotos] = useState<WeddingPhoto[]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState(true);
  const [photosError, setPhotosError] = useState<string | null>(null);

  const [songWishes, setSongWishes] = useState<SongWish[]>([]);

  const [massageRegistration, setMassageRegistration] = useState<MassageRegistration | null>(null);

  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setHasAccess(true);
      }
    };
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleDisplayChange);
      return () => mediaQuery.removeEventListener('change', handleDisplayChange);
    }
    mediaQuery.addListener(handleDisplayChange);
    return () => mediaQuery.removeListener(handleDisplayChange);
  }, []);

  useEffect(() => {
    void resolveRedirectAuth().catch((err) => {
      setAuthError(err instanceof Error ? err.message : 'Anmeldung fehlgeschlagen.');
    });

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const [adminStatus, massageReg] = await Promise.all([
          checkIsAdmin(nextUser),
          fetchUserMassageRegistration(nextUser.uid).catch(() => null),
        ]);
        setIsAdmin(adminStatus);
        setMassageRegistration(massageReg);
      } else {
        setIsAdmin(false);
        setMassageRegistration(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetchWeddingConfig()
      .then((remoteConfig) => {
        if (!cancelled && remoteConfig) {
          const { config: cleaned, hadLegacyNames } = sanitizeRemoteConfig(remoteConfig);
          setConfig(cleaned);
          if (hadLegacyNames) {
            setNeedsConfigMigration(true);
          }
        }
      })
      .catch((err) => {
        console.error('Could not load weddingConfig:', err);
      });

    fetchScheduleItems()
      .then((remoteSchedule) => {
        if (!cancelled && remoteSchedule.length > 0) {
          const hasLegacy = remoteSchedule.some(
            (item) =>
              LEGACY_NAMES_REGEX.test(item.title) ||
              LEGACY_NAMES_REGEX.test(item.description) ||
              LEGACY_NAMES_REGEX.test(item.location),
          );
          const hasWeekendExpansion = remoteSchedule.some(
            (item) => item.id.includes('freitag') || item.id.includes('massage') || Boolean(item.day),
          );
          const normalizedSchedule = (hasLegacy || !hasWeekendExpansion
            ? DEFAULT_SCHEDULE_ITEMS
            : remoteSchedule
          ).map((item) => {
            if (
              (item.id.includes('massage') || /massage/i.test(item.title)) &&
              (item.description.includes('sofern sich genügend Personen vorab anmelden') ||
                !item.description.includes('ohne Übernachtung'))
            ) {
              return {
                ...item,
                description:
                  'Parallel zum Lamaspaziergang könnt ihr euch verwöhnen lassen — das Angebot steht auch Gästen ohne Übernachtung offen und findet statt, sofern sich genügend Personen bis spätestens 31. Juli 2027 anmelden.',
              };
            }
            if (
              (item.id.includes('lama') || /lama/i.test(item.title)) &&
              !item.description.includes('ohne Übernachtung')
            ) {
              return {
                ...item,
                description: `${item.description.replace(/\s*$/, '')} Das Angebot steht auch Gästen ohne Übernachtung offen.`,
              };
            }
            if (
              (item.id.includes('samstag-ankunft') ||
                item.title === 'Ankunft auf der FlowFarm Mairhof') &&
              (item.title === 'Ankunft auf der FlowFarm Mairhof' ||
                item.description.includes('Vinschger Apfelsaft'))
            ) {
              return {
                ...item,
                title: 'Vorbereitung zur Zeremonie, Ankunft letzter Tagesgäste',
                location: 'Hofgarten & Terrasse',
                description: 'Herzliches Willkommen für alle Hochzeitsgäste.',
              };
            }
            if (
              (item.id.includes('empfang') || /sektempfang/i.test(item.title)) &&
              (item.time === '16:00 Uhr' || item.location.includes('Kapellenwiese'))
            ) {
              return {
                ...item,
                time: '15:30 Uhr',
                title: 'Sektempfang & Hochzeitstorte',
                location: 'Garten vor der Kirche',
              };
            }
            if (
              (item.id.includes('dinner') || /festliches dinner|hochzeitsessen/i.test(item.title)) &&
              (item.time === '18:30 Uhr' ||
                item.title === 'Festliches Dinner im Wintergarten' ||
                /langen .*tischen/i.test(item.description))
            ) {
              return {
                ...item,
                time: 'ab 16:30 Uhr',
                title: 'Hochzeitsessen im Garten',
                location: 'Garten vor der Kirche',
                description:
                  'Regionales Essen im Garten vor der Kirche, begleitet von ausgesuchten Südtiroler Weinen.',
              };
            }
            if (
              (item.id.includes('musik') || /musik|wunschlied|party/i.test(item.title)) &&
              item.description.includes('schickt uns eure Wunschlieder gerne schon vorab')
            ) {
              return {
                ...item,
                description:
                  'Ab 20:00 Uhr starten wir in die lange Partynacht mit freier Musik — schickt uns eure Wunschlieder bitte bis spätestens 20. August 2027 für die Playlist!',
              };
            }
            return item;
          }).map((item) => ({
            ...item,
            title: item.title.replace(/wintergarten/gi, 'Partyraum'),
            location: item.location.replace(/wintergarten/gi, 'Partyraum'),
            description: item.description
              .replace(/wintergarten/gi, 'Partyraum')
              .replace(/,\s*feine Südtiroler Häppchen/gi, '')
              .replace(/feine Südtiroler Häppchen,\s*/gi, '')
              .replace(/feine Südtiroler Häppchen/gi, '')
              .replace(/Sommermenü/gi, 'Essen')
              .replace(
                'Die feierliche Zeremonie von Tereza & Markus vor der kleinen Kapelle auf der Blumenwiese mit Ringtausch und Musik.',
                'Die feierliche Zeremonie von Tereza & Markus in der historischen Dreifaltigkeitskapelle des Weilers Gschneir mit Ringtausch und Musik.',
              ),
          }));
          setSchedule(normalizedSchedule);
        }
      })
      .catch((err) => {
        console.error('Could not load schedule:', err);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user || !isAdmin) {
      setGuestbook([]);
      setGuestbookError(null);
      setLoadingGuestbook(false);
      return;
    }

    let cancelled = false;
    setLoadingGuestbook(true);
    setGuestbookError(null);

    fetchGuestbookEntries()
      .then((entries) => {
        if (!cancelled) {
          setGuestbook(entries);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setGuestbookError(
            err instanceof Error ? err.message : 'Gästebuch konnte nicht geladen werden.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingGuestbook(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (!authReady) return;
    if (!user || !isAdmin) {
      setPhotos([]);
      setPhotosError(null);
      setLoadingPhotos(false);
      return;
    }

    let cancelled = false;
    setLoadingPhotos(true);
    setPhotosError(null);

    fetchWeddingPhotos()
      .then((items) => {
        if (!cancelled) {
          setPhotos(items);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setPhotosError(
            err instanceof Error ? err.message : 'Fotogalerie konnte nicht geladen werden.',
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingPhotos(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (!user || !isAdmin) {
      setSongWishes([]);
      return;
    }

    let cancelled = false;
    fetchSongWishes()
      .then((items) => {
        if (!cancelled) {
          setSongWishes(items);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('Could not load songWishes:', err);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user, isAdmin]);

  useEffect(() => {
    if (!hasAccess) return;
    const hash = window.location.hash.replace('#', '');
    if (!hash) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 140);
    return () => window.clearTimeout(timer);
  }, [hasAccess]);

  useEffect(() => {
    if (!needsConfigMigration || !isAdmin || !user) return;
    setNeedsConfigMigration(false);
    void saveWeddingConfig(config, user.uid).catch((err) => {
      console.error('Could not migrate legacy weddingConfig:', err);
    });
  }, [needsConfigMigration, isAdmin, user, config]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Anmeldung fehlgeschlagen.');
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    await signOutUser();
  };

  const handleSelectMode = (mode: 'guest' | 'planner', targetId?: string) => {
    setActiveSection(mode);
    if (mode === 'guest' && targetId) {
      window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 40);
    } else if (mode === 'planner') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleJumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleUnlock = () => {
    try {
      window.localStorage.setItem(UNLOCK_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage failures in strict private browsing
    }
    setHasAccess(true);
  };

  if (!hasAccess) {
    return <PasswordGate coupleNames={config.coupleNames} onUnlock={handleUnlock} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-zinc-900">
      <Header
        coupleNames={config.coupleNames}
        activeSection={activeSection}
        onSelectMode={handleSelectMode}
      />

      {authError && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-lg z-50 bg-red-50 border border-red-300 px-4 py-3 text-xs text-red-900 shadow-lg flex items-start justify-between gap-3"
        >
          <span className="leading-relaxed">{authError}</span>
          <button
            type="button"
            onClick={() => setAuthError(null)}
            className="shrink-0 font-medium underline hover:text-red-700"
          >
            Schließen
          </button>
        </div>
      )}

      <main className="flex-1">
        {activeSection === 'planner' ? (
          <CouplePlannerSection
            user={user}
            isAdmin={isAdmin}
            config={config}
            schedule={schedule}
            songWishes={songWishes}
            photos={photos}
            onSignIn={handleSignIn}
            onConfigUpdated={setConfig}
            onScheduleUpdated={setSchedule}
            onSongWishesUpdated={setSongWishes}
            onPhotosUpdated={setPhotos}
            onBackToInvitation={() => handleSelectMode('guest', 'top')}
          />
        ) : (
          <>
            <HeroSection config={config} onJumpTo={handleJumpTo} />
            <StoryAndTimelineSection
              config={config}
              schedule={schedule}
              user={user}
              massageRegistration={massageRegistration}
              onSignIn={handleSignIn}
              onMassageChange={setMassageRegistration}
              onJumpTo={handleJumpTo}
            />
            <LocationAndInfoTabs config={config} />
            <PhotoGallerySection
              config={config}
              photos={photos}
              loading={loadingPhotos}
              error={photosError}
              user={user}
              isAdmin={isAdmin}
              onSignIn={handleSignIn}
              onPhotosChange={setPhotos}
            />
            <SongWishesSection
              config={config}
              wishes={songWishes}
              user={user}
              isAdmin={isAdmin}
              onSignIn={handleSignIn}
              onWishesChange={setSongWishes}
              onOpenPlanner={() => handleSelectMode('planner')}
            />
            <RsvpSection
              config={config}
              user={user}
              authReady={authReady}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
            />
            <GuestbookSection
              config={config}
              entries={guestbook}
              loading={loadingGuestbook}
              error={guestbookError}
              user={user}
              isAdmin={isAdmin}
              onSignIn={handleSignIn}
              onEntriesChange={setGuestbook}
            />
            <AppInstallAndShareSection />
          </>
        )}
      </main>

      <OfflineIndicator />

      <footer className="bg-[#FAFAF8] py-10">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-serif text-base text-zinc-900">{config.coupleNames}</span>
            <span aria-hidden="true">·</span>
            <span>{config.venueName}</span>
            <span aria-hidden="true">·</span>
            <span>{getLocalizedConfigField('venueCity', config, language, copy)}</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href="#fotos"
              onClick={(e) => {
                e.preventDefault();
                handleSelectMode('guest', 'fotos');
              }}
              className="hover:text-zinc-900 transition-colors"
            >
              {copy.footer.photos}
            </a>
            <a
              href="#musikwuensche"
              onClick={(e) => {
                e.preventDefault();
                handleSelectMode('guest', 'musikwuensche');
              }}
              className="hover:text-zinc-900 transition-colors"
            >
              {copy.footer.musicWishes}
            </a>
            <a
              href="#gaestebuch"
              onClick={(e) => {
                e.preventDefault();
                handleSelectMode('guest', 'gaestebuch');
              }}
              className="hover:text-zinc-900 transition-colors"
            >
              {copy.footer.guestbook}
            </a>
            <a
              href="#rsvp"
              onClick={(e) => {
                e.preventDefault();
                handleSelectMode('guest', 'rsvp');
              }}
              className="hover:text-zinc-900 transition-colors"
            >
              {copy.footer.rsvp}
            </a>
            <a
              href="#handy-app"
              onClick={(e) => {
                e.preventDefault();
                handleSelectMode('guest', 'handy-app');
              }}
              className="hover:text-zinc-900 transition-colors"
            >
              {copy.footer.mobileApp}
            </a>
            <button
              type="button"
              onClick={() => handleSelectMode('planner')}
              className="hover:text-zinc-900 transition-colors"
            >
              {copy.footer.coupleArea}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <WeddingAppContent />
      </LanguageProvider>
    </ErrorBoundary>
  );
}
