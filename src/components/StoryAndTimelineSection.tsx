import type { User } from 'firebase/auth';
import { ArrowRight, CheckCircle2, LogIn, Mail, Music, Sparkles, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { sendWeddingFormEmail } from '../lib/emailService';
import {
  deleteUserMassageRegistration,
  RSVP_NOTIFICATION_EMAIL,
  saveLamaRegistration,
  saveUserMassageRegistration,
} from '../lib/firebase';
import {
  COUPLE_IMAGES,
  FRIDAY_LABEL,
  type MassageRegistration,
  type MassageTimeWindow,
  SATURDAY_LABEL,
  type ScheduleItem,
  VALIDATION_LIMITS,
  type WeddingConfig,
} from '../types/wedding';
import { ResilientImage } from './ResilientImage';

interface StoryAndTimelineSectionProps {
  config: WeddingConfig;
  schedule: ScheduleItem[];
  user: User | null;
  massageRegistration: MassageRegistration | null;
  onSignIn: () => Promise<void>;
  onMassageChange: (next: MassageRegistration | null) => void;
  onJumpTo: (id: string) => void;
}

const MASSAGE_WINDOWS: { id: MassageTimeWindow; label: string }[] = [
  { id: '10:00-11:00', label: '10:00 – 11:00 Uhr' },
  { id: '11:00-12:00', label: '11:00 – 12:00 Uhr' },
  { id: '12:00-13:00', label: '12:00 – 13:00 Uhr' },
  { id: 'flexibel', label: 'Zeitlich flexibel (10–13 Uhr)' },
];

export function StoryAndTimelineSection({
  config,
  schedule,
  user,
  massageRegistration,
  onSignIn,
  onMassageChange,
  onJumpTo,
}: StoryAndTimelineSectionProps) {
  const [massageModalOpen, setMassageModalOpen] = useState(false);
  const [guestName, setGuestName] = useState(user?.displayName || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [personCount, setPersonCount] = useState(1);
  const [preferredWindow, setPreferredWindow] = useState<MassageTimeWindow>('flexibel');
  const [notes, setNotes] = useState('');
  const [savingMassage, setSavingMassage] = useState(false);
  const [massageStatus, setMassageStatus] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  const [lamaModalOpen, setLamaModalOpen] = useState(false);
  const [lamaName, setLamaName] = useState(user?.displayName || '');
  const [lamaEmail, setLamaEmail] = useState(user?.email || '');
  const [lamaAdults, setLamaAdults] = useState(1);
  const [lamaChildren, setLamaChildren] = useState(0);
  const [lamaNotes, setLamaNotes] = useState('');
  const [savingLama, setSavingLama] = useState(false);
  const [lamaStatus, setLamaStatus] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (massageRegistration) {
      setGuestName(massageRegistration.guestName);
      if (massageRegistration.email) {
        setGuestEmail(massageRegistration.email);
      }
      setPersonCount(massageRegistration.personCount);
      setPreferredWindow(massageRegistration.preferredWindow);
      setNotes(massageRegistration.notes);
    } else if (user?.displayName) {
      setGuestName((prev) => prev || user.displayName || '');
    }
    if (user?.email) {
      setGuestEmail((prev) => prev || user.email || '');
      setLamaEmail((prev) => prev || user.email || '');
    }
    if (user?.displayName) {
      setLamaName((prev) => prev || user.displayName || '');
    }
  }, [massageRegistration, user]);

  useEffect(() => {
    if (!massageModalOpen && !lamaModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMassageModalOpen(false);
        setLamaModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [massageModalOpen, lamaModalOpen]);

  const groupedSchedule = useMemo(() => {
    const groups: { dayLabel: string; items: ScheduleItem[] }[] = [];
    schedule.forEach((item) => {
      const label =
        item.day ||
        (item.id.includes('freitag') ? FRIDAY_LABEL : SATURDAY_LABEL);
      const existing = groups.find((g) => g.dayLabel === label);
      if (existing) {
        existing.items.push(item);
      } else {
        groups.push({ dayLabel: label, items: [item] });
      }
    });
    return groups;
  }, [schedule]);

  const handleMassageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = guestName.trim();
    const trimmedEmail = guestEmail.trim();
    if (!trimmedName || !trimmedEmail) {
      setMassageStatus({
        type: 'error',
        text: 'Bitte gib deinen Namen und deine E-Mail-Adresse ein.',
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setMassageStatus({
        type: 'error',
        text: 'Bitte gib eine gültige E-Mail-Adresse ein (z. B. name@beispiel.de).',
      });
      return;
    }

    setSavingMassage(true);
    setMassageStatus(null);
    try {
      let savedInDb = false;
      try {
        const saved = await saveUserMassageRegistration(
          user ? user.uid : null,
          {
            guestName: trimmedName,
            email: trimmedEmail,
            personCount,
            preferredWindow,
            notes,
          },
          Boolean(user && massageRegistration),
        );
        if (user) {
          onMassageChange(saved);
        }
        savedInDb = true;
      } catch (dbErr) {
        console.error('Massage Firestore save failed (continuing with email):', dbErr);
      }

      const emailResult = await sendWeddingFormEmail({
        type: 'massage',
        coupleNames: config.coupleNames,
        guestName: trimmedName,
        email: trimmedEmail,
        personCount,
        preferredWindow,
        notes: notes.trim(),
      });

      if (emailResult.sent) {
        setMassageStatus({
          type: emailResult.guestConfirmationSent ? 'success' : 'warning',
          text:
            `Deine Massage-Voranmeldung wurde an ${RSVP_NOTIFICATION_EMAIL} gesendet${savedInDb ? ' und in der App gespeichert' : ''}. ` +
            (emailResult.guestConfirmationSent
              ? `Eine Bestätigung ging an ${trimmedEmail}.`
              : `Bestätigungs-E-Mail an ${trimmedEmail} konnte nicht zugestellt werden${emailResult.errorText ? ` (${emailResult.errorText})` : ''}.`),
        });
      } else {
        setMassageStatus({
          type: savedInDb ? 'warning' : 'error',
          text: `${savedInDb ? 'In der App gespeichert. ' : ''}${emailResult.errorText ?? 'E-Mail konnte nicht gesendet werden.'}`,
        });
      }
    } catch (err) {
      setMassageStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Anmeldung konnte nicht gespeichert werden.',
      });
    } finally {
      setSavingMassage(false);
    }
  };

  const handleLamaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = lamaName.trim();
    const trimmedEmail = lamaEmail.trim();
    if (!trimmedName || !trimmedEmail) {
      setLamaStatus({
        type: 'error',
        text: 'Bitte gib deinen Namen und deine E-Mail-Adresse ein.',
      });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setLamaStatus({
        type: 'error',
        text: 'Bitte gib eine gültige E-Mail-Adresse ein (z. B. name@beispiel.de).',
      });
      return;
    }
    if (lamaAdults + lamaChildren < 1) {
      setLamaStatus({
        type: 'error',
        text: 'Bitte gib mindestens 1 Person (Erwachsene oder Kinder) an.',
      });
      return;
    }

    setSavingLama(true);
    setLamaStatus(null);
    try {
      let savedInDb = false;
      try {
        await saveLamaRegistration(user ? user.uid : null, {
          guestName: trimmedName,
          email: trimmedEmail,
          adultCount: lamaAdults,
          childCount: lamaChildren,
          notes: lamaNotes.trim(),
        });
        savedInDb = true;
      } catch (dbErr) {
        console.error('Lama Firestore save failed (continuing with email):', dbErr);
      }

      const emailResult = await sendWeddingFormEmail({
        type: 'lama',
        coupleNames: config.coupleNames,
        guestName: trimmedName,
        email: trimmedEmail,
        adultCount: lamaAdults,
        childCount: lamaChildren,
        notes: lamaNotes.trim(),
      });

      if (emailResult.sent) {
        setLamaStatus({
          type: emailResult.guestConfirmationSent ? 'success' : 'warning',
          text:
            `Deine Anmeldung für den Lamaspaziergang wurde an ${RSVP_NOTIFICATION_EMAIL} gesendet${savedInDb ? ' und in der Liste gespeichert' : ''}. ` +
            (emailResult.guestConfirmationSent
              ? `Eine Bestätigung ging an ${trimmedEmail}.`
              : `Bestätigungs-E-Mail an ${trimmedEmail} konnte nicht zugestellt werden${emailResult.errorText ? ` (${emailResult.errorText})` : ''}.`),
        });
        setLamaNotes('');
      } else {
        setLamaStatus({
          type: savedInDb ? 'warning' : 'error',
          text: `${savedInDb ? 'In der App gespeichert. ' : ''}${emailResult.errorText ?? 'Anmeldung konnte gerade nicht per E-Mail gesendet werden.'}`,
        });
      }
    } catch (err) {
      setLamaStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Anmeldung fehlgeschlagen.',
      });
    } finally {
      setSavingLama(false);
    }
  };

  const handleMassageCancel = async () => {
    if (!user || !massageRegistration) return;
    setSavingMassage(true);
    setMassageStatus(null);
    try {
      await deleteUserMassageRegistration(user.uid);
      onMassageChange(null);
      setMassageStatus({
        type: 'success',
        text: 'Deine Massage-Anmeldung wurde storniert.',
      });
    } catch (err) {
      setMassageStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Stornierung fehlgeschlagen.',
      });
    } finally {
      setSavingMassage(false);
    }
  };

  return (
    <>
      {/* Editorial Story Section */}
      <section id="geschichte" className="py-16 lg:py-24 border-b border-zinc-200 bg-white">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div>
                  <div className="aspect-[3/4] overflow-hidden border border-zinc-200 bg-zinc-100">
                    <ResilientImage
                      src={COUPLE_IMAGES.couplePortrait}
                      alt={`${config.coupleNames} — Gemeinsames Paarfoto am See`}
                      className="w-full h-full object-cover object-top"
                      fallbackTitle={config.coupleNames}
                    />
                  </div>
                  <p className="mt-2.5 text-xs font-serif italic text-zinc-500">
                    Fig. 1 — {config.coupleNames} am See
                  </p>
                </div>

                <div className="sm:mt-6">
                  <div className="aspect-[3/4] overflow-hidden border border-zinc-200 bg-zinc-100">
                    <ResilientImage
                      src={COUPLE_IMAGES.couplePortraitLaughing}
                      alt={`${config.coupleNames} — Gemeinsam lachend`}
                      className="w-full h-full object-cover object-[50%_38%]"
                      fallbackTitle={config.coupleNames}
                    />
                  </div>
                  <p className="mt-2.5 text-xs font-serif italic text-zinc-500">
                    Fig. 1b — {config.coupleNames}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs text-zinc-500 tracking-wide mb-3">
                Unsere Geschichte · Hochzeitswochenende
              </p>
              <h2 className="font-serif text-3xl lg:text-4xl font-medium text-zinc-900 leading-tight mb-6">
                {config.storyTitle}
              </h2>
              <p className="text-base text-zinc-700 leading-[1.8] max-w-[65ch] first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#244033]">
                {config.storyText}
              </p>

              <div className="mt-10 pt-8 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <p className="text-xs text-zinc-500 mb-1">Hochzeitswochenende</p>
                  <p className="font-serif text-xl text-zinc-900 tabular-nums">
                    27. – 28. August 2027
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 mb-1">Location</p>
                  <p className="font-serif text-xl text-zinc-900">{config.venueName}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 mb-1">Region</p>
                  <p className="font-serif text-xl text-zinc-900">{config.venueCity}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Schedule & Venue Photography */}
      <section id="tagesablauf" className="py-16 lg:py-24 border-b border-zinc-200 bg-[#FAFAF8]">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-xs text-zinc-500 tracking-wide mb-3">
              Freitag &amp; Samstag · {config.venueName}
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium text-zinc-900 leading-tight">
              Unser Wochenend-Programm im Überblick
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            {/* Editorial Grouped Schedule List */}
            <div className="lg:col-span-7 space-y-12">
              {groupedSchedule.map((group) => (
                <div key={group.dayLabel}>
                  <h3 className="font-serif text-2xl font-medium text-zinc-900 pb-3 border-b border-zinc-300">
                    {group.dayLabel}
                  </h3>
                  <div className="divide-y divide-zinc-200 border-b border-zinc-200">
                    {group.items.map((item, idx) => {
                      const isLamaItem =
                        item.id.includes('lama') || /lama/i.test(item.title);
                      const isMassageItem =
                        item.id.includes('massage') || /massage/i.test(item.title);
                      const isMusicItem =
                        item.id.includes('musik') ||
                        /musik|wunschlied|party/i.test(item.title);

                      return (
                        <div
                          key={item.id}
                          className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
                        >
                          <div className="sm:col-span-4 flex items-baseline gap-3">
                            <span className="text-xs text-zinc-400 tabular-nums">
                              {String(idx + 1).padStart(2, '0')}.
                            </span>
                            <span className="font-serif text-xl font-medium text-[#244033] tabular-nums">
                              {item.time}
                            </span>
                          </div>
                          <div className="sm:col-span-8">
                            <h4 className="font-serif text-2xl font-medium text-zinc-900 mb-1">
                              {item.title}
                            </h4>
                            <p className="text-xs text-zinc-500 mb-2">{item.location}</p>
                            <p className="text-sm text-zinc-600 leading-relaxed">
                              {item.description}
                            </p>

                            {isLamaItem && (
                              <div className="mt-4">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setLamaStatus(null);
                                    setLamaModalOpen(true);
                                  }}
                                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors whitespace-nowrap shrink-0"
                                >
                                  <Mail className="w-3.5 h-3.5" />
                                  <span>Für Lamaspaziergang anmelden</span>
                                </button>
                              </div>
                            )}

                            {isMassageItem && (
                              <div className="mt-4 flex flex-wrap items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMassageStatus(null);
                                    setMassageModalOpen(true);
                                  }}
                                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors whitespace-nowrap shrink-0"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                  <span>
                                    {massageRegistration
                                      ? 'Massage-Anmeldung bearbeiten'
                                      : 'Für Massage anmelden'}
                                  </span>
                                </button>
                                {massageRegistration && (
                                  <span className="inline-flex items-center gap-1.5 text-xs text-[#244033] font-medium tabular-nums">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>
                                      Angemeldet ({massageRegistration.personCount}{' '}
                                      {massageRegistration.personCount === 1 ? 'Person' : 'Personen'}
                                      )
                                    </span>
                                  </span>
                                )}
                              </div>
                            )}

                            {isMusicItem && (
                              <div className="mt-4">
                                <a
                                  href="#musikwuensche"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    onJumpTo('musikwuensche');
                                  }}
                                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#244033] bg-white text-[#244033] text-xs font-medium hover:bg-[#244033] hover:text-white transition-colors whitespace-nowrap shrink-0"
                                >
                                  <Music className="w-3.5 h-3.5" />
                                  <span>Wunschlieder vorab schicken</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Paired Venue Plates (Originalaufnahmen FlowFarm Mairhof) */}
            <div className="lg:col-span-5 space-y-8">
              <div>
                <div className="aspect-[4/3] overflow-hidden border border-zinc-200 bg-zinc-100">
                  <ResilientImage
                    src={COUPLE_IMAGES.stube}
                    alt="Historische Stube von 1530 auf der FlowFarm Mairhof für das Kennenlern-Abendessen am Freitag"
                    className="w-full h-full object-cover"
                    fallbackTitle="Historische Stube · Freitag"
                  />
                </div>
                <p className="mt-2.5 text-xs font-serif italic text-zinc-500">
                  Fig. 2 — Die historische Stube von 1530 für unser Kennenlern-Abendessen am
                  Freitagabend
                </p>
              </div>

              <div>
                <div className="aspect-[4/3] overflow-hidden border border-zinc-200 bg-zinc-100">
                  <ResilientImage
                    src={COUPLE_IMAGES.kapelleInterior}
                    alt="Blick in die festlich mit Rosen geschmückte hofeigene Kapelle der FlowFarm Mairhof"
                    className="w-full h-full object-cover"
                    fallbackTitle="Kapelle · FlowFarm Mairhof"
                  />
                </div>
                <p className="mt-2.5 text-xs font-serif italic text-zinc-500">
                  Fig. 3 — Die hofeigene Kapelle auf dem Mairhof, bereit für unsere Trauung am
                  Samstag
                </p>
              </div>

              <div>
                <div className="aspect-[4/3] overflow-hidden border border-zinc-200 bg-zinc-100">
                  <ResilientImage
                    src={COUPLE_IMAGES.wintergartenDinner}
                    alt="Der lichtdurchflutete Partyraum der FlowFarm Mairhof mit Panoramablick über den Vinschgau"
                    className="w-full h-full object-cover"
                    fallbackTitle="Partyraum · FlowFarm Mairhof"
                  />
                </div>
                <p className="mt-2.5 text-xs font-serif italic text-zinc-500">
                  Fig. 4 — Der Partyraum für unsere Partynacht (und als
                  Schlechtwetter-Alternative) mit Blick über den Vinschgau
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Massage Pre-Registration Modal */}
      {massageModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="massage-modal-title"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setMassageModalOpen(false)}
        >
          <div
            className="relative max-w-lg w-full max-h-[90vh] overflow-y-auto bg-white border border-zinc-200 p-7 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMassageModalOpen(false)}
              aria-label="Fenster schließen"
              className="absolute top-5 right-5 p-2 border border-zinc-200 text-zinc-600 hover:text-zinc-900"
            >
              <X className="w-4 h-4" />
            </button>

            <p className="text-xs text-zinc-500 mb-1.5">
              Samstag, 28.08.2027 · 10:00 – 13:00 Uhr · Bis spätestens 31. Juli 2027
            </p>
            <h3
              id="massage-modal-title"
              className="font-serif text-2xl font-medium text-zinc-900 mb-2"
            >
              Massage-Voranmeldung
            </h3>
            <p className="text-sm text-zinc-600 leading-relaxed mb-6">
              Parallel zum Lamaspaziergang planen wir ein Massage-Angebot auf dem Mairhof. Es steht
              auch Gästen ohne Übernachtung offen. Bitte meldet euch bis spätestens 31. Juli 2027
              an — es findet statt, sobald sich genügend Personen vormerken, und wir geben euch
              rechtzeitig Bescheid!
            </p>

            <form onSubmit={handleMassageSubmit} noValidate className="space-y-4">
              {!user && (
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-200 text-xs text-zinc-500">
                  <span>Ohne Anmeldung möglich · Bestätigung per E-Mail</span>
                  <button
                    type="button"
                    onClick={() => void onSignIn()}
                    className="inline-flex items-center gap-1 text-[#244033] underline underline-offset-4 hover:text-[#1a3026] whitespace-nowrap"
                  >
                    <LogIn className="w-3 h-3" />
                    <span>Optional mit Google</span>
                  </button>
                </div>
              )}

              {massageStatus && (
                <div
                  role="status"
                  className={`border p-3 text-xs ${
                    massageStatus.type === 'success'
                      ? 'border-[#244033]/30 bg-emerald-50/40 text-[#1a3026]'
                      : massageStatus.type === 'warning'
                        ? 'border-amber-300 bg-amber-50 text-amber-950'
                        : 'border-red-300 bg-red-50 text-red-900'
                  }`}
                >
                  {massageStatus.text}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="massage-name"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Dein Name *
                  </label>
                  <input
                    id="massage-name"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.guestNameMax}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Vor- und Nachname"
                    className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="massage-email"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    E-Mail für Bestätigung *
                  </label>
                  <input
                    id="massage-email"
                    type="email"
                    required
                    maxLength={VALIDATION_LIMITS.emailMax}
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="name@beispiel.de"
                    className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="massage-count"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Personenanzahl
                  </label>
                  <select
                    id="massage-count"
                    value={personCount}
                    onChange={(e) => setPersonCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 tabular-nums focus:outline-none focus:border-[#244033]"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Person' : 'Personen'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="massage-window"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Wunschzeitfenster
                  </label>
                  <select
                    id="massage-window"
                    value={preferredWindow}
                    onChange={(e) => setPreferredWindow(e.target.value as MassageTimeWindow)}
                    className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  >
                    {MASSAGE_WINDOWS.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="massage-notes"
                  className="block text-xs font-medium text-zinc-700 mb-1"
                >
                  Hinweis / Wunsch (optional)
                </label>
                <input
                  id="massage-notes"
                  type="text"
                  maxLength={VALIDATION_LIMITS.massageNotesMax}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="z. B. Nacken/Rücken oder Name der zweiten Person"
                  className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={savingMassage}
                    className="px-5 py-2.5 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    {savingMassage
                      ? 'Wird gesendet…'
                      : massageRegistration
                        ? 'Voranmeldung aktualisieren'
                        : 'Verbindlich vormerken'}
                  </button>
                  {savingMassage && (
                    <span className="text-xs text-zinc-500">
                      E-Mails werden versendet, bitte kurz warten…
                    </span>
                  )}
                </div>

                {user && massageRegistration && (
                  <button
                    type="button"
                    disabled={savingMassage}
                    onClick={() => void handleMassageCancel()}
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-600 hover:text-red-700 whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Vormerkung stornieren</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lamaspaziergang Registration Modal */}
      {lamaModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lama-modal-title"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setLamaModalOpen(false)}
        >
          <div
            className="relative max-w-lg w-full max-h-[90vh] overflow-y-auto bg-white border border-zinc-200 p-7 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLamaModalOpen(false)}
              aria-label="Fenster schließen"
              className="absolute top-5 right-5 p-2 border border-zinc-200 text-zinc-600 hover:text-zinc-900"
            >
              <X className="w-4 h-4" />
            </button>

            <p className="text-xs text-zinc-500 mb-1.5">
              Samstag, 28.08.2027 · 10:00 – 11:30 Uhr
            </p>
            <h3
              id="lama-modal-title"
              className="font-serif text-2xl font-medium text-zinc-900 mb-2"
            >
              Lamaspaziergang-Anmeldung
            </h3>
            <p className="text-sm text-zinc-600 leading-relaxed mb-6">
              Meldet euch kurz ohne Anmeldung für unseren gemeinsamen Spaziergang mit den Lamas an —
              er steht auch Gästen ohne Übernachtung offen. Ihr bekommt sofort eine Bestätigung per
              E-Mail.
            </p>

            <form onSubmit={handleLamaSubmit} noValidate className="space-y-4">
              {lamaStatus && (
                <div
                  role="status"
                  className={`border p-3 text-xs ${
                    lamaStatus.type === 'success'
                      ? 'border-[#244033]/30 bg-emerald-50/40 text-[#1a3026]'
                      : lamaStatus.type === 'warning'
                        ? 'border-amber-300 bg-amber-50 text-amber-950'
                        : 'border-red-300 bg-red-50 text-red-900'
                  }`}
                >
                  {lamaStatus.text}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="lama-name"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Dein Name *
                  </label>
                  <input
                    id="lama-name"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.guestNameMax}
                    value={lamaName}
                    onChange={(e) => setLamaName(e.target.value)}
                    placeholder="Vor- und Nachname"
                    className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lama-email"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    E-Mail für Bestätigung *
                  </label>
                  <input
                    id="lama-email"
                    type="email"
                    required
                    maxLength={VALIDATION_LIMITS.emailMax}
                    value={lamaEmail}
                    onChange={(e) => setLamaEmail(e.target.value)}
                    placeholder="name@beispiel.de"
                    className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="lama-adults"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Anzahl Erwachsene
                  </label>
                  <select
                    id="lama-adults"
                    value={lamaAdults}
                    onChange={(e) => setLamaAdults(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 tabular-nums focus:outline-none focus:border-[#244033]"
                  >
                    {[0, 1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Erwachsener' : 'Erwachsene'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="lama-children"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Anzahl Kinder
                  </label>
                  <select
                    id="lama-children"
                    value={lamaChildren}
                    onChange={(e) => setLamaChildren(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 tabular-nums focus:outline-none focus:border-[#244033]"
                  >
                    {[0, 1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Kind' : 'Kinder'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="lama-notes"
                  className="block text-xs font-medium text-zinc-700 mb-1"
                >
                  Hinweis (optional)
                </label>
                <input
                  id="lama-notes"
                  type="text"
                  maxLength={VALIDATION_LIMITS.massageNotesMax}
                  value={lamaNotes}
                  onChange={(e) => setLamaNotes(e.target.value)}
                  placeholder="z. B. Alter der Kinder oder Kinderwagen"
                  className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={savingLama}
                  className="px-5 py-2.5 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  {savingLama ? 'Wird gesendet…' : 'Für Lamaspaziergang anmelden'}
                </button>
                {savingLama && (
                  <span className="text-xs text-zinc-500">
                    E-Mails werden versendet, bitte kurz warten…
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
