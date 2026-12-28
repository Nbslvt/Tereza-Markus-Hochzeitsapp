import type { User } from 'firebase/auth';
import { CheckCircle2, LogIn, LogOut, Mail, Send, Trash2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  deleteUserRsvp,
  fetchUserRsvp,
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

  const [guestName, setGuestName] = useState('');
  const [email, setEmail] = useState('');
  const [attendance, setAttendance] = useState<AttendanceStatus>('attending');
  const [stayAug26, setStayAug26] = useState(false);
  const [stayAug27, setStayAug27] = useState(false);
  const [stayAug28, setStayAug28] = useState(false);
  const [adultCount, setAdultCount] = useState(1);
  const [childCount, setChildCount] = useState(0);
  const [companionNames, setCompanionNames] = useState('');
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [songWish, setSongWish] = useState('');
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
          setStayAug26(Boolean(record.stayAug26));
          setStayAug27(Boolean(record.stayAug27));
          setStayAug28(Boolean(record.stayAug28));
          setAdultCount(record.adultCount ?? record.guestCount ?? 1);
          setChildCount(record.childCount ?? 0);
          setCompanionNames(record.companionNames);
          setDietaryNotes(record.dietaryNotes);
          setSongWish(record.songWish);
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
        `Übernachtung 26.08.2027: ${stayAug26 ? 'Ja' : 'Nein'}`,
        `Übernachtung 27.08.2027: ${stayAug27 ? 'Ja' : 'Nein'}`,
        `Übernachtung 28.08.2027: ${stayAug28 ? 'Ja' : 'Nein'}`,
      );
      if (companionNames.trim()) lines.push(`Begleitpersonen: ${companionNames.trim()}`);
      if (dietaryNotes.trim()) lines.push(`Allergien / Hinweise: ${dietaryNotes.trim()}`);
      if (songWish.trim()) lines.push(`Musikwunsch: ${songWish.trim()}`);
    }
    if (notes.trim()) lines.push(`Nachricht: ${notes.trim()}`);

    return `mailto:${RSVP_NOTIFICATION_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  };

  const sendNotificationEmail = async (): Promise<{
    sent: boolean;
    needsActivation: boolean;
    errorText?: string;
  }> => {
    const payload = {
      _subject:
        attendance === 'attending'
          ? `Hochzeits-Zusage: ${guestName.trim()} (${adultCount} Erw., ${childCount} Ki.)`
          : `Hochzeits-Absage: ${guestName.trim()}`,
      _replyto: email.trim(),
      _template: 'table',
      _captcha: 'false',
      Status: attendance === 'attending' ? 'Zusage' : 'Absage',
      Name: guestName.trim(),
      'E-Mail': email.trim(),
      'Anzahl Erwachsene': attendance === 'attending' ? String(adultCount) : '0',
      'Anzahl Kinder': attendance === 'attending' ? String(childCount) : '0',
      Gesamtpersonen: attendance === 'attending' ? String(totalGuests) : '0',
      'Übernachtung 26.08.2027':
        attendance === 'attending' ? (stayAug26 ? 'Ja' : 'Nein') : '—',
      'Übernachtung 27.08.2027':
        attendance === 'attending' ? (stayAug27 ? 'Ja' : 'Nein') : '—',
      'Übernachtung 28.08.2027':
        attendance === 'attending' ? (stayAug28 ? 'Ja' : 'Nein') : '—',
      Begleitpersonen: companionNames.trim() || '—',
      'Allergien / Hinweise': dietaryNotes.trim() || '—',
      Musikwunsch: songWish.trim() || '—',
      Nachricht: notes.trim() || '—',
    };

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${RSVP_NOTIFICATION_EMAIL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => ({}))) as {
        success?: string | boolean;
        message?: string;
      };
      const message = String(data.message || '');
      const isOk = data.success === true || data.success === 'true';

      if (isOk) {
        return { sent: true, needsActivation: false };
      }
      if (/activat|confirm/i.test(message)) {
        return { sent: false, needsActivation: true };
      }
      return {
        sent: false,
        needsActivation: false,
        errorText: message || 'E-Mail konnte gerade nicht automatisch zugestellt werden.',
      };
    } catch {
      return {
        sent: false,
        needsActivation: false,
        errorText: 'Keine Verbindung zum E-Mail-Dienst.',
      };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !email.trim()) {
      setStatusMessage({
        type: 'error',
        text: 'Bitte gib deinen Namen und deine E-Mail-Adresse ein.',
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
      if (user) {
        const saved = await saveUserRsvp(
          user.uid,
          {
            guestName,
            email,
            attendance,
            guestCount: Math.max(1, adultCount + childCount),
            stayAug26: attendance === 'attending' ? stayAug26 : false,
            stayAug27: attendance === 'attending' ? stayAug27 : false,
            stayAug28: attendance === 'attending' ? stayAug28 : false,
            adultCount: attendance === 'attending' ? adultCount : 0,
            childCount: attendance === 'attending' ? childCount : 0,
            companionNames,
            dietaryNotes,
            songWish,
            notes,
          },
          Boolean(existingRsvp),
        );
        setExistingRsvp(saved);
        savedInDb = true;
      }

      const emailResult = await sendNotificationEmail();

      if (emailResult.sent) {
        setStatusMessage({
          type: 'success',
          text:
            attendance === 'attending'
              ? `Vielen Dank! Deine Zusage wurde automatisch per E-Mail an ${RSVP_NOTIFICATION_EMAIL} gesendet${savedInDb ? ' und in der Gästeliste gespeichert' : ''}.`
              : `Vielen Dank für deine Rückmeldung! Sie wurde automatisch per E-Mail an ${RSVP_NOTIFICATION_EMAIL} gesendet${savedInDb ? ' und gespeichert' : ''}.`,
        });
      } else if (emailResult.needsActivation) {
        setStatusMessage({
          type: 'warning',
          text: `Der automatische E-Mail-Versand wurde angestoßen. Da dies die erste Nachricht ist, wurde einmalig ein Aktivierungslink an ${RSVP_NOTIFICATION_EMAIL} gesendet — bitte dort kurz bestätigen. Du kannst die Rückmeldung zusätzlich auch direkt per Mail-App senden:`,
          mailtoHref,
        });
      } else {
        setStatusMessage({
          type: 'warning',
          text: `${savedInDb ? 'Deine Rückmeldung wurde in der App gespeichert. ' : ''}${emailResult.errorText ?? 'Automatischer E-Mail-Versand derzeit nicht erreichbar.'} Bitte sende sie zur Sicherheit kurz über dein E-Mail-Programm:`,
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
                Rückmeldung · Bis {config.rsvpDeadline}
              </p>
              <h2 className="font-serif text-3xl lg:text-4xl font-medium text-zinc-900 leading-tight mb-4">
                Seid ihr dabei?
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed max-w-[44ch]">
                Bitte gebt uns kurz über das Formular Bescheid, mit wie vielen Erwachsenen und
                Kindern ihr kommt und an welchen Nächten (26., 27. oder 28. August) ihr eine
                Übernachtung benötigt. Eure Antwort wird automatisch per E-Mail an{' '}
                <span className="font-medium text-zinc-900">{RSVP_NOTIFICATION_EMAIL}</span>{' '}
                geschickt.
              </p>
            </div>

            <div className="border-t border-zinc-200 pt-6 space-y-3 text-sm text-zinc-700">
              <p className="text-xs text-zinc-500">Direkt &amp; unkompliziert</p>
              <p className="leading-relaxed">
                Ihr könnt das Formular direkt ohne Anmeldung ausfüllen und absenden. Wenn ihr eure
                Zusage zusätzlich dauerhaft in der App-Gästeliste speichern und später bearbeiten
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
              <form onSubmit={handleSubmit} className="space-y-6">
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

                {statusMessage && (
                  <div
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
                          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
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
                          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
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
                        idPrefix="stay-26"
                        label="Übernachtung am 26. August 2027"
                        sublabel="Donnerstag auf Freitag"
                        value={stayAug26}
                        onChange={setStayAug26}
                      />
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

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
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

                      <div>
                        <label
                          htmlFor="rsvp-song"
                          className="block text-xs font-medium text-zinc-700 mb-1.5"
                        >
                          Musikwunsch ab 20:00 Uhr
                        </label>
                        <input
                          id="rsvp-song"
                          type="text"
                          maxLength={VALIDATION_LIMITS.songWishMax}
                          value={songWish}
                          onChange={(e) => setSongWish(e.target.value)}
                          placeholder="Interpret &amp; Titel"
                          className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                        />
                        <a
                          href="#musikwuensche"
                          onClick={(e) => {
                            e.preventDefault();
                            document.getElementById('musikwuensche')?.scrollIntoView({
                              behavior: 'smooth',
                            });
                          }}
                          className="inline-block mt-1.5 text-xs text-[#244033] underline underline-offset-4 hover:text-[#1a3026]"
                        >
                          Weitere Wunschlieder direkt in der Playlist senden →
                        </a>
                      </div>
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
                        : existingRsvp
                          ? 'Zusage aktualisieren'
                          : 'Zusagen'}
                    </span>
                  </button>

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
