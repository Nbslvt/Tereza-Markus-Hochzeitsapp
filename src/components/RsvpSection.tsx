import type { User } from 'firebase/auth';
import { CheckCircle2, LogIn, LogOut, Trash2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { deleteUserRsvp, fetchUserRsvp, saveUserRsvp } from '../lib/firebase';
import {
  type AttendanceStatus,
  type MenuChoice,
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

const MENU_OPTIONS: { id: MenuChoice; label: string; detail: string }[] = [
  {
    id: 'classic',
    label: 'Klassisches Menü',
    detail: 'Rinderfilet an Kräuterjus mit Sommergemüse',
  },
  {
    id: 'vegetarian',
    label: 'Vegetarisches Menü',
    detail: 'Geröstetes Steinpilzrisotto mit altem Parmesan',
  },
  {
    id: 'vegan',
    label: 'Veganes Menü',
    detail: 'Gebackener Spitzkohl mit Trüffel-Jus & Belugalinsen',
  },
];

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
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [guestName, setGuestName] = useState('');
  const [email, setEmail] = useState('');
  const [attendance, setAttendance] = useState<AttendanceStatus>('attending');
  const [guestCount, setGuestCount] = useState(1);
  const [menuChoice, setMenuChoice] = useState<MenuChoice>('classic');
  const [companionNames, setCompanionNames] = useState('');
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [songWish, setSongWish] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setExistingRsvp(null);
      setGuestName('');
      setEmail('');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setStatusMessage(null);

    fetchUserRsvp(user.uid)
      .then((record) => {
        if (cancelled) return;
        if (record) {
          setExistingRsvp(record);
          setGuestName(record.guestName);
          setEmail(record.email);
          setAttendance(record.attendance);
          setGuestCount(record.guestCount);
          setMenuChoice(record.menuChoice);
          setCompanionNames(record.companionNames);
          setDietaryNotes(record.dietaryNotes);
          setSongWish(record.songWish);
          setNotes(record.notes);
        } else {
          setExistingRsvp(null);
          setGuestName(user.displayName || '');
          setEmail(user.email || '');
          setAttendance('attending');
          setGuestCount(1);
          setMenuChoice('classic');
          setCompanionNames('');
          setDietaryNotes('');
          setSongWish('');
          setNotes('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setStatusMessage({
            type: 'error',
            text: err instanceof Error ? err.message : 'RSVP konnte nicht geladen werden.',
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setStatusMessage(null);

    try {
      const saved = await saveUserRsvp(
        user.uid,
        {
          guestName,
          email,
          attendance,
          guestCount,
          menuChoice,
          companionNames,
          dietaryNotes,
          songWish,
          notes,
        },
        Boolean(existingRsvp),
      );
      setExistingRsvp(saved);
      setStatusMessage({
        type: 'success',
        text:
          attendance === 'attending'
            ? 'Vielen Dank! Deine Zusage und Menüauswahl wurden gespeichert.'
            : 'Vielen Dank für deine Rückmeldung. Schade, dass du nicht dabei sein kannst.',
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Speichern fehlgeschlagen.',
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
        text: 'Deine Rückmeldung wurde entfernt.',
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
                Bitte gebt uns über das Formular Bescheid, mit wie vielen Personen ihr kommt,
                welches Menü ihr bevorzugt und ob wir Allergien berücksichtigen dürfen. Ihr könnt
                eure Angaben bis zur Frist jederzeit aktualisieren.
              </p>
            </div>

            <div className="border-t border-zinc-200 pt-6 space-y-3 text-sm text-zinc-700">
              <p className="text-xs text-zinc-500">Hinweise zur Anmeldung</p>
              <p className="leading-relaxed">
                Für eine geschützte Zuordnung eurer persönlichen Daten erfolgt die Rückmeldung über
                eure verifizierte Google-Anmeldung. Eure Kontaktdaten und Menüwünsche sind
                ausschließlich für euch und das Brautpaar sichtbar.
              </p>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7 bg-white border border-zinc-200 p-8 lg:p-10">
            {!authReady || loading ? (
              <div className="py-12 text-center text-sm text-zinc-500">
                Rückmeldestatus wird geladen…
              </div>
            ) : !user ? (
              <div className="py-6 space-y-6">
                <div>
                  <h3 className="font-serif text-2xl font-medium text-zinc-900 mb-2">
                    Anmelden, um Zusage einzutragen
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    Melde dich mit einem Klick über Google an, um deine persönliche Einladung
                    abzurufen oder deine Rückmeldung zu bearbeiten.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#244033] text-white text-sm font-medium hover:bg-[#1a3026] transition-colors whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Mit Google anmelden &amp; zusagen</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-200">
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
                          ? `Zugesagt (${existingRsvp.guestCount} ${
                              existingRsvp.guestCount === 1 ? 'Person' : 'Personen'
                            })`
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
                    className={`border p-4 text-sm ${
                      statusMessage.type === 'success'
                        ? 'border-[#244033]/30 bg-emerald-50/40 text-[#1a3026]'
                        : 'border-red-300 bg-red-50 text-red-900'
                    }`}
                  >
                    {statusMessage.text}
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
                      className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                    />
                  </div>
                </div>

                {attendance === 'attending' && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="rsvp-count"
                          className="block text-xs font-medium text-zinc-700 mb-1.5"
                        >
                          Anzahl Personen
                        </label>
                        <select
                          id="rsvp-count"
                          value={guestCount}
                          onChange={(e) => setGuestCount(Number(e.target.value))}
                          className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 tabular-nums focus:outline-none focus:border-[#244033]"
                        >
                          {[1, 2, 3, 4, 5, 6].map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? 'Person' : 'Personen'}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="rsvp-companions"
                          className="block text-xs font-medium text-zinc-700 mb-1.5"
                        >
                          Namen der Begleitpersonen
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
                    </div>

                    {/* Menu Choice */}
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-2">
                        Bevorzugtes Abendmenü
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {MENU_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setMenuChoice(opt.id)}
                            className={`p-3.5 border text-left transition-colors ${
                              menuChoice === opt.id
                                ? 'border-[#244033] bg-[#FAFAF8]'
                                : 'border-zinc-200 bg-white hover:border-zinc-300'
                            }`}
                          >
                            <p className="text-xs font-semibold text-zinc-900 mb-1">{opt.label}</p>
                            <p className="text-xs text-zinc-500 leading-snug">{opt.detail}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="rsvp-dietary"
                          className="block text-xs font-medium text-zinc-700 mb-1.5"
                        >
                          Allergien &amp; Unverträglichkeiten
                        </label>
                        <input
                          id="rsvp-dietary"
                          type="text"
                          maxLength={VALIDATION_LIMITS.dietaryNotesMax}
                          value={dietaryNotes}
                          onChange={(e) => setDietaryNotes(e.target.value)}
                          placeholder="z. B. Laktosefrei, Nussallergie"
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
                    placeholder="Optionaler Hinweis zu Shuttle, Kinderstuhl oder persönlichen Worten…"
                    className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-3 bg-[#244033] text-white text-sm font-medium hover:bg-[#1a3026] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    {saving
                      ? 'Wird gespeichert…'
                      : existingRsvp
                        ? 'Rückmeldung aktualisieren'
                        : 'Rückmeldung absenden'}
                  </button>

                  {existingRsvp && (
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
