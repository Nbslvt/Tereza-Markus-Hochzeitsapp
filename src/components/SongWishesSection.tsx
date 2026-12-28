import type { User } from 'firebase/auth';
import { Check, Copy, LogIn, Mail, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { sendWeddingFormEmail } from '../lib/emailService';
import { createSongWish, RSVP_NOTIFICATION_EMAIL } from '../lib/firebase';
import { type SongWish, VALIDATION_LIMITS, type WeddingConfig } from '../types/wedding';

interface SongWishesSectionProps {
  config: WeddingConfig;
  wishes: SongWish[];
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  onWishesChange: (next: SongWish[]) => void;
  onOpenPlanner: () => void;
}

export function SongWishesSection({
  config,
  wishes,
  user,
  isAdmin,
  onSignIn,
  onWishesChange,
  onOpenPlanner,
}: SongWishesSectionProps) {
  const [guestName, setGuestName] = useState(user?.displayName || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [artist, setArtist] = useState('');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (user?.displayName) {
      setGuestName((prev) => prev || user.displayName || '');
    }
    if (user?.email) {
      setGuestEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const directSongLink =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}#musikwuensche`
      : '#musikwuensche';

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(directSongLink);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = guestName.trim();
    const trimmedEmail = guestEmail.trim();
    const trimmedArtist = artist.trim();
    const trimmedTitle = title.trim();
    const trimmedNote = note.trim();

    if (!trimmedName || !trimmedEmail || !trimmedArtist || !trimmedTitle) {
      setFeedback({
        type: 'error',
        text: 'Bitte fülle Name, E-Mail, Interpret und Songtitel aus.',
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
        const created = await createSongWish(
          user ? user.uid : null,
          trimmedName,
          trimmedArtist,
          trimmedTitle,
          trimmedNote,
        );
        if (isAdmin) {
          onWishesChange([created, ...wishes]);
        }
        savedInDb = true;
      } catch (dbErr) {
        console.error('SongWish Firestore save failed (continuing with email):', dbErr);
      }

      const emailResult = await sendWeddingFormEmail({
        type: 'song_wish',
        coupleNames: config.coupleNames,
        guestName: trimmedName,
        email: trimmedEmail,
        artist: trimmedArtist,
        title: trimmedTitle,
        note: trimmedNote,
      });

      if (savedInDb || emailResult.sent) {
        setArtist('');
        setTitle('');
        setNote('');
      }

      if (emailResult.sent) {
        setFeedback({
          type: emailResult.guestConfirmationSent ? 'success' : 'warning',
          text:
            `Vielen Dank! Dein Musikwunsch („${trimmedArtist} — ${trimmedTitle}“) wurde an ${RSVP_NOTIFICATION_EMAIL} gesendet${savedInDb ? ' und in der Liste gespeichert' : ''}. ` +
            (emailResult.guestConfirmationSent
              ? `Du hast eine Bestätigungs-E-Mail an ${trimmedEmail} erhalten.`
              : `Hinweis: Bestätigungs-E-Mail an ${trimmedEmail} konnte nicht zugestellt werden${emailResult.errorText ? ` (${emailResult.errorText})` : ''}.`),
        });
      } else {
        setFeedback({
          type: savedInDb ? 'warning' : 'error',
          text: `${savedInDb ? `Dein Musikwunsch („${trimmedArtist} — ${trimmedTitle}“) wurde in der App gespeichert. ` : ''}${emailResult.errorText ?? 'E-Mail konnte nicht versendet werden.'}`,
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Wunschlied konnte nicht gespeichert werden.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="musikwuensche" className="py-16 lg:py-24 border-b border-zinc-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Explanation Column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs text-zinc-500 tracking-wide mb-3">
                Samstag ab 20:00 Uhr · Bitte bis spätestens 20. August 2027 schicken
              </p>
              <h2 className="font-serif text-3xl lg:text-4xl font-medium text-zinc-900 leading-tight">
                Eure Wunschlieder für die Party
              </h2>
              <p className="mt-4 text-sm text-zinc-600 leading-relaxed max-w-[44ch]">
                Ab 20:00 Uhr heißt es freie Musik im Wintergarten und auf dem Hof. Bitte schickt
                uns eure Wunschlieder spätestens bis zum 20. August 2027 ganz ohne Anmeldung über
                das Formular — ihr erhaltet eine persönliche Bestätigung per E-Mail.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => void handleCopyShareLink()}
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-zinc-300 bg-[#FAFAF8] text-xs font-medium text-zinc-800 hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#244033]" />
                    <span>Direktlink kopiert</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Musikwunsch-Link teilen</span>
                  </>
                )}
              </button>
            </div>

            {isAdmin && (
              <div className="border-t border-zinc-200 pt-5">
                <button
                  type="button"
                  onClick={onOpenPlanner}
                  className="text-xs font-medium text-[#244033] underline underline-offset-4 hover:text-[#1a3026]"
                >
                  Alle {wishes.length} Wunschlieder im Brautpaar-Planer herunterladen →
                </button>
              </div>
            )}
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7 bg-[#FAFAF8] border border-zinc-200 p-7 lg:p-10">
            <h3 className="font-serif text-2xl font-medium text-zinc-900 mb-2">
              Wunschlied einreichen
            </h3>
            <p className="text-xs text-zinc-500 mb-5 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>Die komplette Liste bleibt beim Brautpaar — bitte bis spätestens 20. August 2027 schicken. Du bekommst eine E-Mail-Bestätigung.</span>
            </p>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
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

              {feedback && (
                <div
                  role="status"
                  className={`border p-3.5 text-sm ${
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="song-guest-name"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Dein Name *
                  </label>
                  <input
                    id="song-guest-name"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.authorNameMax}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Vor- und Nachname"
                    className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="song-guest-email"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    E-Mail für Bestätigung *
                  </label>
                  <input
                    id="song-guest-email"
                    type="email"
                    required
                    maxLength={VALIDATION_LIMITS.emailMax}
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="name@beispiel.de"
                    className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="song-artist"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Interpret / Band *
                  </label>
                  <input
                    id="song-artist"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.songArtistMax}
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    placeholder="z. B. Queen, Seeed, Fleetwood Mac"
                    className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="song-title"
                    className="block text-xs font-medium text-zinc-700 mb-1"
                  >
                    Songtitel *
                  </label>
                  <input
                    id="song-title"
                    type="text"
                    required
                    maxLength={VALIDATION_LIMITS.songTitleMax}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Titel des Liedes"
                    className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="song-note" className="block text-xs font-medium text-zinc-700 mb-1">
                  Kurzer Hinweis (optional)
                </label>
                <input
                  id="song-note"
                  type="text"
                  maxLength={VALIDATION_LIMITS.songNoteMax}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="z. B. Für später zum Mitsingen"
                  className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Wird gesendet…' : 'Wunschlied abschicken'}</span>
                </button>
                {submitting && (
                  <span className="text-xs text-zinc-500">
                    E-Mails werden versendet, bitte kurz warten…
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
