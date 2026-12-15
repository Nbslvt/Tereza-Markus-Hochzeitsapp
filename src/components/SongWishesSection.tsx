import type { User } from 'firebase/auth';
import { Check, Copy, LogIn, Music, Send, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createSongWish, deleteSongWish } from '../lib/firebase';
import { type SongWish, VALIDATION_LIMITS, type WeddingConfig } from '../types/wedding';

interface SongWishesSectionProps {
  config: WeddingConfig;
  wishes: SongWish[];
  loading: boolean;
  error: string | null;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  onWishesChange: (next: SongWish[]) => void;
}

export function SongWishesSection({
  config,
  wishes,
  loading,
  error,
  user,
  isAdmin,
  onSignIn,
  onWishesChange,
}: SongWishesSectionProps) {
  const [guestName, setGuestName] = useState(user?.displayName || '');
  const [artist, setArtist] = useState('');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (user?.displayName && !guestName) {
      setGuestName(user.displayName);
    }
  }, [user, guestName]);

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
    if (!user) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const created = await createSongWish(
        user.uid,
        guestName || user.displayName || 'Hochzeitsgast',
        artist,
        title,
        note,
      );
      onWishesChange([created, ...wishes]);
      setArtist('');
      setTitle('');
      setNote('');
      setFeedback({
        type: 'success',
        text: 'Euer Wunschlied steht jetzt auf der Hochzeits-Playlist für ab 20:00 Uhr!',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Wunschlied konnte nicht gespeichert werden.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (wishId: string) => {
    try {
      await deleteSongWish(wishId);
      onWishesChange(wishes.filter((item) => item.id !== wishId));
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Eintrag konnte nicht gelöscht werden.',
      });
    }
  };

  return (
    <section id="musikwuensche" className="py-16 lg:py-24 border-b border-zinc-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs text-zinc-500 tracking-wide mb-3">
              Samstag ab 20:00 Uhr · Musik &amp; Sommernachtsparty
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium text-zinc-900 leading-tight">
              Eure Wunschlieder für die Party
            </h2>
            <p className="mt-3 text-sm text-zinc-600 leading-relaxed max-w-[58ch]">
              Ab 20:00 Uhr heißt es freie Musik im Wintergarten und auf dem Hof. Schickt uns und{' '}
              {config.coupleNames} schon vorab eure Lieblingssongs, damit garantiert jeder Titel auf
              der Tanzfläche landet.
            </p>
          </div>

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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Form Column */}
          <div className="lg:col-span-5 bg-[#FAFAF8] border border-zinc-200 p-7 lg:p-8">
            <h3 className="font-serif text-2xl font-medium text-zinc-900 mb-2">
              Wunschlied einreichen
            </h3>
            <p className="text-xs text-zinc-500 mb-6">
              Welcher Song darf ab 20:00 Uhr auf keinen Fall fehlen?
            </p>

            {!user ? (
              <div className="space-y-4">
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Melde dich kurz mit Google an, um ein oder mehrere Lieder direkt für unsere
                  Abend-Playlist vorzuschlagen.
                </p>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Anmelden &amp; Song wünschen</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {feedback && (
                  <div
                    role="status"
                    className={`border p-3 text-xs ${
                      feedback.type === 'success'
                        ? 'border-[#244033]/30 bg-emerald-50/40 text-[#1a3026]'
                        : 'border-red-300 bg-red-50 text-red-900'
                    }`}
                  >
                    {feedback.text}
                  </div>
                )}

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
                    className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
                </div>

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
                    className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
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
                    className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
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
                    className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Wird gesendet…' : 'Wunschlied abschicken'}</span>
                </button>
              </form>
            )}
          </div>

          {/* Community Playlist Column */}
          <div className="lg:col-span-7">
            {loading ? (
              <div className="py-12 text-center text-sm text-zinc-500">
                Musikwünsche werden geladen…
              </div>
            ) : error ? (
              <div className="p-6 border border-red-200 bg-red-50 text-sm text-red-800">{error}</div>
            ) : wishes.length === 0 ? (
              <div className="p-10 border border-zinc-200 bg-[#FAFAF8] text-center space-y-2">
                <Music className="w-6 h-6 mx-auto text-[#244033]" />
                <p className="font-serif text-xl text-zinc-900">
                  Noch keine Wunschlieder eingetragen
                </p>
                <p className="text-sm text-zinc-600">
                  Macht den Anfang und schickt uns euren ersten Lieblingssong für den Samstagabend!
                </p>
              </div>
            ) : (
              <div className="border-t border-b border-zinc-200 divide-y divide-zinc-200">
                {wishes.map((wish, idx) => {
                  const canDelete = isAdmin || (user && wish.userId === user.uid);
                  return (
                    <div
                      key={wish.id}
                      className="py-4 flex items-start justify-between gap-4"
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span className="text-xs text-zinc-400 tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <div className="min-w-0">
                          <p className="font-serif text-xl font-medium text-zinc-900 leading-snug">
                            {wish.artist} — {wish.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-500">
                            <span>Gewünscht von {wish.guestName}</span>
                            {wish.note && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="italic">{wish.note}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(wish.id)}
                          aria-label="Wunschlied löschen"
                          className="p-1.5 text-zinc-400 hover:text-red-700 transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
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
