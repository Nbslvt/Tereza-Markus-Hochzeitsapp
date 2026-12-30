import type { User } from 'firebase/auth';
import type { Timestamp } from 'firebase/firestore';
import { Lock, LogIn, Send, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { sendWeddingFormEmail } from '../lib/emailService';
import {
  createGuestbookEntry,
  deleteGuestbookEntry,
  RSVP_NOTIFICATION_EMAIL,
} from '../lib/firebase';
import { type GuestbookEntry, VALIDATION_LIMITS, type WeddingConfig } from '../types/wedding';

interface GuestbookSectionProps {
  config: WeddingConfig;
  entries: GuestbookEntry[];
  loading: boolean;
  error: string | null;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  onEntriesChange: (next: GuestbookEntry[]) => void;
}

function formatEntryDate(createdAt: unknown): string {
  const ts = createdAt as Timestamp | undefined;
  if (!ts || typeof ts.toDate !== 'function') return 'Gerade eben';
  return new Intl.DateTimeFormat('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(ts.toDate());
}

export function GuestbookSection({
  config,
  entries,
  loading,
  error,
  user,
  isAdmin,
  onSignIn,
  onEntriesChange,
}: GuestbookSectionProps) {
  const [authorName, setAuthorName] = useState(user?.displayName || '');
  const [authorEmail, setAuthorEmail] = useState(user?.email || '');
  const [relation, setRelation] = useState('Freunde des Brautpaars');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (user?.displayName) {
      setAuthorName((prev) => prev || user.displayName || '');
    }
    if (user?.email) {
      setAuthorEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = authorName.trim();
    const trimmedEmail = authorEmail.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || trimmedMessage.length < VALIDATION_LIMITS.guestbookMessageMin) {
      setFeedback({
        type: 'error',
        text: 'Bitte gib deinen Namen, deine E-Mail-Adresse und eine Nachricht ein.',
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setFeedback({
        type: 'error',
        text: 'Bitte gib eine gültige E-Mail-Adresse ein (z. B. name@beispiel.de).',
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      let savedInDb = false;
      try {
        const created = await createGuestbookEntry(
          user ? user.uid : null,
          trimmedName,
          relation,
          trimmedMessage,
        );
        if (isAdmin) {
          onEntriesChange([created, ...entries]);
        }
        savedInDb = true;
      } catch (dbErr) {
        console.error('Guestbook Firestore save failed (continuing with email):', dbErr);
      }

      const emailResult = await sendWeddingFormEmail({
        type: 'guestbook',
        coupleNames: config.coupleNames,
        guestName: trimmedName,
        email: trimmedEmail,
        relation: relation.trim(),
        message: trimmedMessage,
      });

      if (savedInDb || emailResult.sent) {
        setMessage('');
      }

      if (emailResult.sent) {
        setFeedback({
          type: emailResult.guestConfirmationSent ? 'success' : 'warning',
          text:
            `Vielen Dank für deine lieben Worte! Dein Eintrag wurde an ${RSVP_NOTIFICATION_EMAIL} gesendet${savedInDb ? ' und sicher für das Brautpaar im Gästebuch gespeichert' : ''}. ` +
            (emailResult.guestConfirmationSent
              ? `Du hast eine Bestätigung an ${trimmedEmail} erhalten.`
              : `Hinweis: Bestätigungs-E-Mail an ${trimmedEmail} konnte nicht zugestellt werden${emailResult.errorText ? ` (${emailResult.errorText})` : ''}.`),
        });
      } else {
        setFeedback({
          type: savedInDb ? 'warning' : 'error',
          text: `${savedInDb ? 'Dein Eintrag wurde sicher für das Brautpaar im Gästebuch gespeichert. ' : ''}${emailResult.errorText ?? 'E-Mail konnte gerade nicht gesendet werden.'}`,
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Eintrag konnte nicht gespeichert werden.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (entryId: string) => {
    try {
      await deleteGuestbookEntry(entryId);
      onEntriesChange(entries.filter((entry) => entry.id !== entryId));
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Eintrag konnte nicht gelöscht werden.',
      });
    }
  };

  return (
    <section id="gaestebuch" className="py-16 lg:py-24 border-b border-zinc-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Form Column */}
          <div className="lg:col-span-5">
            <p className="text-xs text-zinc-500 tracking-wide mb-3">
              Glückwünsche · Für das Erinnerungsbuch
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium text-zinc-900 leading-tight mb-4">
              Digitales Gästebuch
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed mb-8">
              Hinterlasst uns ganz ohne Anmeldung ein paar persönliche Zeilen, Tipps für die Ehe
              oder gemeinsame Erinnerungen — ihr bekommt anschließend eine Bestätigung per E-Mail.
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-zinc-200 bg-[#FAFAF8] p-6 space-y-4"
            >
              {!user && (
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-200 text-xs text-zinc-500">
                  <span>Ohne Anmeldung möglich · Nur für das Brautpaar sichtbar</span>
                  <button
                    type="button"
                    onClick={() => void onSignIn()}
                    className="inline-flex items-center gap-1 text-[#244033] underline underline-offset-4 hover:text-[#1a3026] whitespace-nowrap"
                  >
                    <LogIn className="w-3 h-3" />
                    <span>Brautpaar-Anmeldung</span>
                  </button>
                </div>
              )}

              {feedback && (
                <div
                  role="status"
                  className={`border p-3 text-xs ${
                    feedback.type === 'success'
                      ? 'border-[#244033]/30 bg-emerald-50/40 text-[#1a3026]'
                      : feedback.type === 'warning'
                        ? 'border-amber-300 bg-amber-50 text-amber-950'
                        : 'border-red-300 bg-red-50 text-red-900'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div>
                <label
                  htmlFor="gb-name"
                  className="block text-xs font-medium text-zinc-700 mb-1.5"
                >
                  Dein Name *
                </label>
                <input
                  id="gb-name"
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.authorNameMax}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Vor- und Nachname"
                  className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                />
              </div>

              <div>
                <label
                  htmlFor="gb-email"
                  className="block text-xs font-medium text-zinc-700 mb-1.5"
                >
                  E-Mail für Bestätigung *
                </label>
                <input
                  id="gb-email"
                  type="email"
                  required
                  maxLength={VALIDATION_LIMITS.emailMax}
                  value={authorEmail}
                  onChange={(e) => setAuthorEmail(e.target.value)}
                  placeholder="name@beispiel.de"
                  className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                />
              </div>

              <div>
                <label
                  htmlFor="gb-relation"
                  className="block text-xs font-medium text-zinc-700 mb-1.5"
                >
                  Woher kennt ihr das Brautpaar? *
                </label>
                <input
                  id="gb-relation"
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.relationMax}
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  placeholder="z. B. Familie, Freunde, Vinschgau, Nachbarschaft"
                  className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="gb-message"
                    className="block text-xs font-medium text-zinc-700"
                  >
                    Eure Nachricht *
                  </label>
                  <span className="text-xs text-zinc-400 tabular-nums">
                    {message.length}/{VALIDATION_LIMITS.guestbookMessageMax}
                  </span>
                </div>
                <textarea
                  id="gb-message"
                  required
                  rows={4}
                  minLength={VALIDATION_LIMITS.guestbookMessageMin}
                  maxLength={VALIDATION_LIMITS.guestbookMessageMax}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Alles Liebe für euren gemeinsamen Weg…"
                  className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Wird gesendet…' : 'Glückwunsch absenden'}</span>
                </button>
                {submitting && (
                  <span className="text-xs text-zinc-500">
                    E-Mails werden versendet, bitte kurz warten…
                  </span>
                )}
              </div>
            </form>
          </div>

          {/* Right Entries Column — Strictly Visible to Couple (Admin) */}
          <div className="lg:col-span-7">
            {!user ? (
              <div className="py-12 px-8 border border-zinc-200 bg-[#FAFAF8] space-y-4">
                <div className="flex items-center gap-2 text-xs text-zinc-500 tracking-wide">
                  <Lock className="w-3.5 h-3.5 text-[#244033]" />
                  <span>Geschützte Ansicht · Nur für das Brautpaar</span>
                </div>
                <p className="font-serif text-2xl text-zinc-900">
                  Gästebuch-Einträge nur mit Brautpaar-Anmeldung einsehbar
                </p>
                <p className="text-sm text-zinc-600 leading-relaxed max-w-xl">
                  Eure Glückwünsche könnt ihr links ganz ohne Anmeldung abschicken. Alle Einträge
                  bleiben privat und sind ausschließlich mit dem Brautpaar-Konto sichtbar.
                </p>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#244033] bg-white text-[#244033] text-xs font-medium hover:bg-[#244033] hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Als Brautpaar anmelden</span>
                </button>
              </div>
            ) : !isAdmin ? (
              <div className="py-12 px-8 border border-zinc-200 bg-[#FAFAF8] space-y-3">
                <div className="flex items-center gap-2 text-xs text-zinc-500 tracking-wide">
                  <Lock className="w-3.5 h-3.5 text-[#244033]" />
                  <span>Zugriff nur für das Brautpaar</span>
                </div>
                <p className="font-serif text-2xl text-zinc-900">
                  Gästebuch-Einträge nur mit Brautpaar-Anmeldung einsehbar
                </p>
                <p className="text-sm text-zinc-600 leading-relaxed max-w-xl">
                  Du bist aktuell als <span className="font-medium text-zinc-900">{user.email}</span>{' '}
                  angemeldet. Einen neuen Glückwunsch kannst du links jederzeit abschicken — die
                  gesammelten Einträge sind aus Datenschutzgründen ausschließlich für das
                  Brautpaar-Konto freigeschaltet.
                </p>
              </div>
            ) : loading ? (
              <div className="py-12 border-t border-b border-zinc-200 text-sm text-zinc-500 text-center">
                Gästebuch-Einträge werden geladen…
              </div>
            ) : error ? (
              <div className="p-6 border border-red-200 bg-red-50 text-sm text-red-800">{error}</div>
            ) : entries.length === 0 ? (
              <div className="py-14 px-6 border border-zinc-200 bg-[#FAFAF8] text-center">
                <p className="font-serif text-2xl text-zinc-900 mb-2">
                  Noch keine Glückwünsche eingetragen
                </p>
                <p className="text-sm text-zinc-600">
                  Macht den Anfang und hinterlasst die erste Nachricht für das Brautpaar.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-200 border-t border-b border-zinc-200">
                {entries.map((entry) => {
                  const canDelete = isAdmin || (user && entry.userId === user.uid);
                  return (
                    <article key={entry.id} className="py-6">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                          <span className="font-medium text-zinc-900 text-sm">
                            {entry.authorName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{entry.relation}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatEntryDate(entry.createdAt)}</span>
                        </div>

                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void handleDelete(entry.id)}
                            aria-label="Eintrag löschen"
                            className="p-1.5 text-zinc-400 hover:text-red-700 transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <p className="font-serif text-xl text-zinc-800 leading-relaxed italic">
                        „{entry.message}“
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
