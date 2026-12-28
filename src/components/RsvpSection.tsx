import type { User } from 'firebase/auth';
import { CheckCircle2, LogIn, LogOut, Mail, Send, Trash2, XCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  deleteUserRsvp,
  fetchUserRsvp,
  RSVP_APPS_SCRIPT_URL,
  RSVP_NOTIFICATION_EMAIL,
  saveUserRsvp,
} from '../lib/firebase';
import {
  type AttendanceStatus,
  type RsvpRecord,
  VALIDATION_LIMITS,
  type WeddingConfig,
} from '../types/wedding';

interface RsvpSectionProps {
  config: WeddingConfig;
  user: User | null;
  authReady: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

interface YesNoToggleProps {
  idPrefix: string;
  label: string;
  sublabel: string;
  value: boolean;
  onChange: (next: boolean) => void;
}

function YesNoToggle({ idPrefix, label, sublabel, value, onChange }: YesNoToggleProps) {
  return (
    <div className="border border-zinc-200 bg-[#FAFAF8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-zinc-900">{label}</p>
        <p className="text-xs text-zinc-500">{sublabel}</p>
      </div>
      <div
        role="radiogroup"
        aria-label={label}
        className="inline-flex border border-zinc-300 bg-white shrink-0"
      >
        <button
          id={`${idPrefix}-yes`}
          type="button"
          role="radio"
          aria-checked={value}
          onClick={() => onChange(true)}
          className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
            value ? 'bg-[#244033] text-white' : 'text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          Ja
        </button>
        <button
          id={`${idPrefix}-no`}
          type="button"
          role="radio"
          aria-checked={!value}
          onClick={() => onChange(false)}
          className={`px-4 py-2 text-xs font-medium border-l border-zinc-300 transition-colors whitespace-nowrap ${
            !value ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          Nein
        </button>
      </div>
    </div>
  );
}

export function RsvpSection({
  config,
  user,
  authReady,
  onSignIn,
  onSignOut,
}: RsvpSectionProps) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [existingRsvp, setExistingRsvp] = useState<RsvpRecord | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
    mailtoHref?: string;
  } | null>(null);
  const statusRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (statusMessage && statusRef.current) {
      statusRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [statusMessage]);

  const [guestName, setGuestName] = useState('');
  const [email, setEmail] = useState('');
  const [attendance, setAttendance] = useState<AttendanceStatus>('attending');
  const [stayAug27, setStayAug27] = useState(false);
  const [stayAug28, setStayAug28] = useState(false);
  const [adultCount, setAdultCount] = useState(1);
  const [childCount, setChildCount] = useState(0);
  const [companionNames, setCompanionNames] = useState('');
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setExistingRsvp(null);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetchUserRsvp(user.uid)
      .then((record) => {
        if (cancelled) return;
        if (record) {
          setExistingRsvp(record);
          setGuestName(record.guestName);
          setEmail(record.email);
          setAttendance(record.attendance);
          setStayAug27(Boolean(record.stayAug27));
          setStayAug28(Boolean(record.stayAug28));
          setAdultCount(
            Math.min(VALIDATION_LIMITS.adultCountMax, Math.max(0, record.adultCount ?? record.guestCount ?? 1)),
          );
          setChildCount(
            Math.min(VALIDATION_LIMITS.childCountMax, Math.max(0, record.childCount ?? 0)),
          );
          setCompanionNames(record.companionNames);
          setDietaryNotes(record.dietaryNotes);
          setNotes(record.notes);
        } else {
          setExistingRsvp(null);
          setGuestName((prev) => prev || user.displayName || '');
          setEmail((prev) => prev || user.email || '');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('Could not load RSVP:', err);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const totalGuests = attendance === 'attending' ? adultCount + childCount : 0;

  const buildMailtoHref = () => {
    const subject =
      attendance === 'attending'
        ? `Hochzeits-Zusage: ${guestName.trim()} (${totalGuests} Pers.)`
        : `Hochzeits-Absage: ${guestName.trim()}`;

    const lines = [
      `Hochzeits-Rückmeldung für ${config.coupleNames}`,
      `Status: ${attendance === 'attending' ? 'Zusage' : 'Leider verhindert'}`,
      `Name: ${guestName.trim()}`,
      `E-Mail: ${email.trim()}`,
    ];

    if (attendance === 'attending') {
      lines.push(
        `Anzahl Erwachsene: ${adultCount}`,
        `Anzahl Kinder: ${childCount}`,
        `Gesamtpersonen: ${totalGuests}`,
        `Übernachtung 27.08.2027: ${stayAug27 ? 'Ja' : 'Nein'}`,
        `Übernachtung 28.08.2027: ${stayAug28 ? 'Ja' : 'Nein'}`,
      );
      if (companionNames.trim()) lines.push(`Begleitpersonen: ${companionNames.trim()}`);
      if (dietaryNotes.trim()) lines.push(`Allergien / Hinweise: ${dietaryNotes.trim()}`);
    }
    if (notes.trim()) lines.push(`Nachricht: ${notes.trim()}`);

    return `mailto:${RSVP_NOTIFICATION_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  };

  const sendNotificationEmail = async (): Promise<{
    sent: boolean;
    guestConfirmationSent: boolean;
    guestError?: string;
    notConfigured: boolean;
    errorText?: string;
  }> => {
    if (!RSVP_APPS_SCRIPT_URL) {
      return {
        sent: false,
        guestConfirmationSent: false,
        notConfigured: true,
        errorText:
          'Der automatische E-Mail-Versand (inkl. Bestätigungs-E-Mail an den Gast) ist noch nicht mit dem Google-Script verbunden.',
      };
    }

    const payload = {
      coupleNames: config.coupleNames,
      guestName: guestName.trim(),
      email: email.trim(),
      attendance,
      adultCount: attendance === 'attending' ? adultCount : 0,
      childCount: attendance === 'attending' ? childCount : 0,
      stayAug27: attendance === 'attending' ? stayAug27 : false,
      stayAug28: attendance === 'attending' ? stayAug28 : false,
      companionNames: companionNames.trim(),
      dietaryNotes: dietaryNotes.trim(),
      notes: notes.trim(),
    };

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 25000);

    try {
      const response = await fetch(RSVP_APPS_SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const rawText = await response.text().catch(() => '');
      let data: {
        ok?: boolean;
        guestConfirmationSent?: boolean;
        guestError?: string;
        error?: string;
      } = {};

      if (rawText) {
        try {
          data = JSON.parse(rawText) as typeof data;
        } catch {
          return {
            sent: false,
            guestConfirmationSent: false,
            notConfigured: false,
            errorText: `Unerwartete Antwort vom E-Mail-Dienst (HTTP ${response.status}). Bitte prüfe „Ausführungen“ in Google Apps Script.`,
          };
        }
      }

      if (response.ok && data.ok) {
        return {
          sent: true,
          guestConfirmationSent: Boolean(data.guestConfirmationSent),
          guestError: data.guestError,
          notConfigured: false,
        };
      }
      return {
        sent: false,
        guestConfirmationSent: false,
        notConfigured: false,
        errorText: data.error || `E-Mail konnte gerade nicht automatisch zugestellt werden (HTTP ${response.status}).`,
      };
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      return {
        sent: false,
        guestConfirmationSent: false,
        notConfigured: false,
        errorText: isTimeout
          ? 'Der E-Mail-Dienst hat zu lange gebraucht (Zeitüberschreitung). Bitte prüfe ggf. dein Postfach oder nutze den E-Mail-Button.'
          : 'Keine Verbindung zum E-Mail-Dienst.',
      };
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = guestName.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail) {
      setStatusMessage({
        type: 'error',
        text: 'Bitte gib deinen Vor- und Nachnamen sowie deine E-Mail-Adresse ein.',
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setStatusMessage({
        type: 'error',
        text: 'Bitte gib eine gültige E-Mail-Adresse ein (z. B. name@beispiel.de).',
      });
      return;
    }

    if (attendance === 'attending' && adultCount + childCount < 1) {
      setStatusMessage({
        type: 'error',
        text: 'Bitte gib mindestens 1 Person (Erwachsene oder Kinder) an.',
      });
      return;
    }

    setSaving(true);
    setStatusMessage(null);
    const mailtoHref = buildMailtoHref();

    try {
      let savedInDb = false;
      let dbError = '';
      try {
        const saved = await saveUserRsvp(
          user ? user.uid : null,
          {
            guestName,
            email,
            attendance,
            guestCount: Math.max(1, adultCount + childCount),
            stayAug27: attendance === 'attending' ? stayAug27 : false,
            stayAug28: attendance === 'attending' ? stayAug28 : false,
            adultCount: attendance === 'attending' ? adultCount : 0,
            childCount: attendance === 'attending' ? childCount : 0,
            companionNames,
            dietaryNotes,
            songWish: existingRsvp?.songWish ?? '',
            notes,
          },
          Boolean(user && existingRsvp),
        );
        if (user) {
          setExistingRsvp(saved);
        }
        savedInDb = true;
      } catch (dbErr) {
        dbError = dbErr instanceof Error ? dbErr.message : 'App-Speicherung fehlgeschlagen.';
        console.error('RSVP Firestore save failed (continuing with email):', dbErr);
      }

      const emailResult = await sendNotificationEmail();

      if (emailResult.sent) {
        const guestConfirmNote = emailResult.guestConfirmationSent
          ? ` Eine Bestätigung wurde außerdem an ${email.trim()} gesendet (bitte ggf. auch im Spam-Ordner nachsehen).`
          : ` Hinweis: Die Bestätigungs-E-Mail an ${email.trim()} konnte nicht automatisch zugestellt werden${emailResult.guestError ? ` (${emailResult.guestError})` : ''}.`;
        const dbNote = dbError ? ` (Hinweis: Gästelisten-Speicherung in der App übersprungen: ${dbError})` : '';
        setStatusMessage({
          type: emailResult.guestConfirmationSent && !dbError ? 'success' : 'warning',
          text:
            (attendance === 'attending'
              ? `Vielen Dank! Deine Zusage wurde automatisch per E-Mail an ${RSVP_NOTIFICATION_EMAIL} gesendet${savedInDb ? ' und in der Gästeliste gespeichert' : ''}.${guestConfirmNote}`
              : `Vielen Dank für deine Rückmeldung! Sie wurde automatisch per E-Mail an ${RSVP_NOTIFICATION_EMAIL} gesendet${savedInDb ? ' und gespeichert' : ''}.${guestConfirmNote}`) +
            dbNote,
        });
      } else {
        setStatusMessage({
          type: 'warning',
          text: `${savedInDb ? 'Deine Rückmeldung wurde in der App gespeichert. ' : ''}${emailResult.errorText ?? 'Automatischer E-Mail-Versand derzeit nicht erreichbar.'} Du kannst sie direkt über dein E-Mail-Programm senden:`,
          mailtoHref,
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Speichern fehlgeschlagen.',
        mailtoHref,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleWithdraw = async () => {
    if (!user || !existingRsvp) return;
    setSaving(true);
    setStatusMessage(null);
    try {
      await deleteUserRsvp(user.uid);
      setExistingRsvp(null);
      setStatusMessage({
        type: 'success',
        text: 'Deine gespeicherte Rückmeldung wurde entfernt.',
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Löschen fehlgeschlagen.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="rsvp" className="py-16 lg:py-24 border-b border-zinc-200 bg-[#FAFAF8]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Explanation Column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs text-zinc-500 tracking-wide mb-3">
                Rückmeldung · Zusage{' '}
                {/vorzugsweise/i.test(config.rsvpDeadline)
                  ? config.rsvpDeadline
                  : `vorzugsweise bis ${config.rsvpDeadline}`}
              </p>
              <h2 className="font-serif text-3xl lg:text-4xl font-medium text-zinc-900 leading-tight mb-4">
                Seid ihr dabei?
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed max-w-[44ch]">
                Bitte gebt uns eure Zusage{' '}
                {/vorzugsweise/i.test(config.rsvpDeadline)
                  ? config.rsvpDeadline
                  : `vorzugsweise bis ${config.rsvpDeadline}`}{' '}
                kurz über das Formular bekannt — mit wie vielen Erwachsenen und Kindern ihr kommt
                und an welchen Nächten (27. oder 28. August) ihr eine Übernachtung benötigt. Eure
                Antwort wird automatisch an{' '}
                <span className="font-medium text-zinc-900">{RSVP_NOTIFICATION_EMAIL}</span>{' '}
                geschickt — und ihr erhaltet eine Bestätigungs-E-Mail an eure angegebene Adresse.
              </p>
            </div>

            <div className="border-t border-zinc-200 pt-6 space-y-3 text-sm text-zinc-700">
              <p className="text-xs text-zinc-500">Direkt &amp; unkompliziert</p>
              <p className="leading-relaxed">
                Ihr könnt das Formular direkt ohne Anmeldung ausfüllen und absenden — eure
                Rückmeldung wird automatisch per E-Mail geschickt und in unserer Gästeliste
                gespeichert. Wenn ihr eure Zusage später selbst bearbeiten oder zurückziehen
                möchtet, könnt ihr euch optional mit Google anmelden.
              </p>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7 bg-white border border-zinc-200 p-8 lg:p-10">
            {loading ? (
              <div className="py-12 text-center text-sm text-zinc-500">
                Rückmeldestatus wird geladen…
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-200">
                  {user ? (
                    <>
                      <div>
                        <p className="text-xs text-zinc-500">Angemeldet als</p>
                        <p className="text-sm font-medium text-zinc-900">{user.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onSignOut()}
                        className="inline-flex items-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-900 underline underline-offset-4 whitespace-nowrap shrink-0"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Abmelden</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="text-xs text-zinc-500">
                        Wird direkt an <span className="text-zinc-800">{RSVP_NOTIFICATION_EMAIL}</span> gesendet
                      </p>
                      {authReady && (
                        <button
                          type="button"
                          onClick={() => void onSignIn()}
                          className="inline-flex items-center gap-1.5 text-xs text-[#244033] hover:text-[#1a3026] underline underline-offset-4 whitespace-nowrap shrink-0"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          <span>Optional mit Google anmelden</span>
                        </button>
                      )}
                    </>
                  )}
                </div>

                {existingRsvp && (
                  <div className="border border-zinc-200 bg-[#FAFAF8] p-4 flex items-start gap-3">
                    {existingRsvp.attendance === 'attending' ? (
                      <CheckCircle2 className="w-5 h-5 text-[#244033] shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-zinc-500 shrink-0 mt-0.5" />
                    )}
                    <div className="text-sm">
                      <p className="font-medium text-zinc-900">
                        Aktueller Status:{' '}
                        {existingRsvp.attendance === 'attending'
                          ? `Zugesagt (${existingRsvp.adultCount ?? existingRsvp.guestCount} Erw.${existingRsvp.childCount ? `, ${existingRsvp.childCount} Ki.` : ''})`
                          : 'Leider abgesagt'}
                      </p>
                      {existingRsvp.tableAssignment && (
                        <p className="text-xs text-zinc-600 mt-1">
                          Tischzuweisung: {existingRsvp.tableAssignment}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Attendance Toggle */}
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-2">
                    Teilnahme
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setAttendance('attending')}
                      className={`px-4 py-3 border text-sm font-medium text-left transition-colors ${
                        attendance === 'attending'
                          ? 'border-[#244033] bg-[#244033] text-white'
                          : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      Wir sagen herzlich zu
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance('declined')}
                      className={`px-4 py-3 border text-sm font-medium text-left transition-colors ${
                        attendance === 'declined'
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      Leider verhindert
                    </button>
                  </div>
                </div>

                {/* Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="rsvp-name"
                      className="block text-xs font-medium text-zinc-700 mb-1.5"
                    >
                      Vor- und Nachname *
                    </label>
                    <input
                      id="rsvp-name"
                      type="text"
                      required
                      maxLength={VALIDATION_LIMITS.guestNameMax}
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="z. B. Clara & Maximilian Becker"
                      className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rsvp-email"
                      className="block text-xs font-medium text-zinc-700 mb-1.5"
                    >
                      E-Mail für Rückfragen *
                    </label>
                    <input
                      id="rsvp-email"
                      type="email"
                      required
                      maxLength={VALIDATION_LIMITS.emailMax}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@beispiel.de"
                      className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                    />
                  </div>
                </div>

                {attendance === 'attending' && (
                  <>
                    {/* Adults & Children Counts */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="rsvp-adults"
                          className="block text-xs font-medium text-zinc-700 mb-1.5"
                        >
                          Anzahl Erwachsene *
                        </label>
                        <select
                          id="rsvp-adults"
                          value={adultCount}
                          onChange={(e) => setAdultCount(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 tabular-nums focus:outline-none focus:border-[#244033]"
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
                          htmlFor="rsvp-children"
                          className="block text-xs font-medium text-zinc-700 mb-1.5"
                        >
                          Anzahl Kinder
                        </label>
                        <select
                          id="rsvp-children"
                          value={childCount}
                          onChange={(e) => setChildCount(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 tabular-nums focus:outline-none focus:border-[#244033]"
                        >
                          {[0, 1, 2, 3, 4].map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? 'Kind' : 'Kinder'}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Overnight Stay Ja / Nein per Date */}
                    <div className="space-y-2.5">
                      <p className="text-xs font-medium text-zinc-700">Übernachtung</p>
                      <YesNoToggle
                        idPrefix="stay-27"
                        label="Übernachtung am 27. August 2027"
                        sublabel="Freitag auf Samstag"
                        value={stayAug27}
                        onChange={setStayAug27}
                      />
                      <YesNoToggle
                        idPrefix="stay-28"
                        label="Übernachtung am 28. August 2027"
                        sublabel="Samstag auf Sonntag"
                        value={stayAug28}
                        onChange={setStayAug28}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="rsvp-companions"
                        className="block text-xs font-medium text-zinc-700 mb-1.5"
                      >
                        Namen der Begleitpersonen / Kinder (optional)
                      </label>
                      <input
                        id="rsvp-companions"
                        type="text"
                        maxLength={VALIDATION_LIMITS.companionNamesMax}
                        value={companionNames}
                        onChange={(e) => setCompanionNames(e.target.value)}
                        placeholder="Falls mehr als 1 Person"
                        className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="rsvp-dietary"
                        className="block text-xs font-medium text-zinc-700 mb-1.5"
                      >
                        Allergien &amp; Hinweise
                      </label>
                      <input
                        id="rsvp-dietary"
                        type="text"
                        maxLength={VALIDATION_LIMITS.dietaryNotesMax}
                        value={dietaryNotes}
                        onChange={(e) => setDietaryNotes(e.target.value)}
                        placeholder="z. B. Laktosefrei, Kinderbett"
                        className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label
                    htmlFor="rsvp-notes"
                    className="block text-xs font-medium text-zinc-700 mb-1.5"
                  >
                    Persönliche Nachricht an das Brautpaar
                  </label>
                  <textarea
                    id="rsvp-notes"
                    rows={3}
                    maxLength={VALIDATION_LIMITS.notesMax}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optionaler Hinweis oder persönliche Worte…"
                    className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
                </div>

                {statusMessage && (
                  <div
                    ref={statusRef}
                    role="status"
                    className={`border p-4 text-sm space-y-3 ${
                      statusMessage.type === 'success'
                        ? 'border-[#244033]/30 bg-emerald-50/40 text-[#1a3026]'
                        : statusMessage.type === 'warning'
                          ? 'border-amber-300 bg-amber-50 text-amber-950'
                          : 'border-red-300 bg-red-50 text-red-900'
                    }`}
                  >
                    <p>{statusMessage.text}</p>
                    {statusMessage.mailtoHref && (
                      <a
                        href={statusMessage.mailtoHref}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Per E-Mail-App senden</span>
                      </a>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#244033] text-white text-sm font-medium hover:bg-[#1a3026] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {saving
                        ? 'Wird gesendet…'
                        : attendance === 'declined'
                          ? existingRsvp
                            ? 'Absage aktualisieren'
                            : 'Rückmeldung absenden'
                          : existingRsvp
                            ? 'Zusage aktualisieren'
                            : 'Zusagen'}
                    </span>
                  </button>
                  {saving && (
                    <span className="text-xs text-zinc-500">
                      E-Mails werden versendet, bitte kurz warten…
                    </span>
                  )}

                  {user && existingRsvp && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleWithdraw()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-zinc-600 hover:text-red-700 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Rückmeldung zurückziehen</span>
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
