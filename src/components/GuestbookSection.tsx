import type { User } from 'firebase/auth';
import type { Timestamp } from 'firebase/firestore';
import { LogIn, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createGuestbookEntry, deleteGuestbookEntry } from '../lib/firebase';
import { type GuestbookEntry, VALIDATION_LIMITS } from '../types/wedding';

interface GuestbookSectionProps {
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
  entries,
  loading,
  error,
  user,
  isAdmin,
  onSignIn,
  onEntriesChange,
}: GuestbookSectionProps) {
  const [authorName, setAuthorName] = useState(user?.displayName || '');
  const [relation, setRelation] = useState('Freunde des Brautpaars');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.displayName && !authorName) {
      setAuthorName(user.displayName);
    }
  }, [user, authorName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setFormError(null);

    try {
      const nameToUse = authorName.trim() || user.displayName || 'Hochzeitsgast';
      const created = await createGuestbookEntry(user.uid, nameToUse, relation, message);
      onEntriesChange([created, ...entries]);
      setMessage('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Eintrag konnte nicht gespeichert werden.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (entryId: string) => {
    try {
      await deleteGuestbookEntry(entryId);
      onEntriesChange(entries.filter((entry) => entry.id !== entryId));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Eintrag konnte nicht gelöscht werden.');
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
              Hinterlasst uns schon vor der Hochzeit oder direkt am Festtag ein paar persönliche
              Zeilen, Tipps für die Ehe oder gemeinsame Erinnerungen.
            </p>

            {!user ? (
              <div className="border border-zinc-200 bg-[#FAFAF8] p-6 space-y-4">
                <p className="text-sm text-zinc-700 leading-relaxed">
                  Um einen öffentlichen Glückwunsch ins Gästebuch einzutragen, melde dich kurz mit
                  Google an.
                </p>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Anmelden &amp; Glückwunsch schreiben</span>
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="border border-zinc-200 bg-[#FAFAF8] p-6 space-y-4"
              >
                {formError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
                    {formError}
                  </p>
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

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  {submitting ? 'Wird veröffentlicht…' : 'Eintrag veröffentlichen'}
                </button>
              </form>
            )}
          </div>

          {/* Right Entries Column */}
          <div className="lg:col-span-7">
            {loading ? (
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
