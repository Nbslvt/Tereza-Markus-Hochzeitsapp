import type { User } from 'firebase/auth';
import { Download, LogIn, Plus, RefreshCw, Save, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  adminUpdateTableAssignment,
  BOOTSTRAPPED_ADMIN_EMAIL,
  deleteLamaRegistration,
  deleteScheduleItem,
  deleteSongWish,
  deleteUserMassageRegistration,
  deleteUserRsvp,
  fetchAllLamaRegistrations,
  fetchAllMassageRegistrations,
  fetchAllRsvps,
  fetchScheduleItems,
  fetchSongWishes,
  fetchWeddingPhotos,
  MAIN_WEDDING_ID,
  saveScheduleItem,
  saveWeddingConfig,
} from '../lib/firebase';
import { downloadAllWeddingPhotosZip } from '../lib/photoDownload';
import {
  type AttendanceStatus,
  FRIDAY_LABEL,
  type LamaRegistration,
  type MassageRegistration,
  type RsvpRecord,
  SATURDAY_LABEL,
  type ScheduleItem,
  type SongWish,
  VALIDATION_LIMITS,
  type WeddingConfig,
  type WeddingPhoto,
} from '../types/wedding';

interface CouplePlannerSectionProps {
  user: User | null;
  isAdmin: boolean;
  config: WeddingConfig;
  schedule: ScheduleItem[];
  songWishes: SongWish[];
  photos: WeddingPhoto[];
  onSignIn: () => Promise<void>;
  onConfigUpdated: (next: WeddingConfig) => void;
  onScheduleUpdated: (next: ScheduleItem[]) => void;
  onSongWishesUpdated: (next: SongWish[]) => void;
  onPhotosUpdated: (next: WeddingPhoto[]) => void;
  onBackToInvitation: () => void;
}

type PlannerTab = 'guests' | 'activities' | 'settings';
type RsvpFilter = 'all' | AttendanceStatus;

export function CouplePlannerSection({
  user,
  isAdmin,
  config,
  schedule,
  songWishes,
  photos,
  onSignIn,
  onConfigUpdated,
  onScheduleUpdated,
  onSongWishesUpdated,
  onPhotosUpdated,
  onBackToInvitation,
}: CouplePlannerSectionProps) {
  const [activeTab, setActiveTab] = useState<PlannerTab>('guests');
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [massageList, setMassageList] = useState<MassageRegistration[]>([]);
  const [lamaList, setLamaList] = useState<LamaRegistration[]>([]);
  const [loadingRsvps, setLoadingRsvps] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [filter, setFilter] = useState<RsvpFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tableDrafts, setTableDrafts] = useState<Record<string, string>>({});
  const [savingRowId, setSavingRowId] = useState<string | null>(null);
  const [downloadingPhotos, setDownloadingPhotos] = useState(false);
  const [photoProgress, setPhotoProgress] = useState<{ done: number; total: number } | null>(null);
  const [photoFeedback, setPhotoFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  const [configDraft, setConfigDraft] = useState<WeddingConfig>(config);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configFeedback, setConfigFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [newDay, setNewDay] = useState(SATURDAY_LABEL);
  const [newTime, setNewTime] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [savingSchedule, setSavingSchedule] = useState(false);

  useEffect(() => {
    setConfigDraft(config);
  }, [config]);

  const loadPlannerData = useCallback(async () => {
    if (!user || !isAdmin) {
      setRsvps([]);
      setMassageList([]);
      setLamaList([]);
      return;
    }

    setLoadingRsvps(true);
    setRsvpError(null);

    try {
      const [rows, massages, lamas, freshSongs, freshPhotos] = await Promise.all([
        fetchAllRsvps(),
        fetchAllMassageRegistrations(),
        fetchAllLamaRegistrations(),
        fetchSongWishes(),
        fetchWeddingPhotos(),
      ]);
      setRsvps(rows);
      setMassageList(massages);
      setLamaList(lamas);
      onSongWishesUpdated(freshSongs);
      onPhotosUpdated(freshPhotos);
      const drafts: Record<string, string> = {};
      rows.forEach((row) => {
        drafts[row.id] = row.tableAssignment || '';
      });
      setTableDrafts(drafts);
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : 'Daten konnten nicht geladen werden.');
    } finally {
      setLoadingRsvps(false);
    }
  }, [user, isAdmin, onSongWishesUpdated, onPhotosUpdated]);

  useEffect(() => {
    void loadPlannerData();
  }, [loadPlannerData]);

  const stats = useMemo(() => {
    let confirmedGuests = 0;
    let confirmedAdults = 0;
    let confirmedChildren = 0;
    let confirmedParties = 0;
    let declinedParties = 0;
    let stay27 = 0;
    let stay28 = 0;

    rsvps.forEach((row) => {
      if (row.attendance === 'attending') {
        const adults = row.adultCount ?? row.guestCount;
        const children = row.childCount ?? 0;
        const total =
          row.adultCount !== undefined || row.childCount !== undefined
            ? adults + children
            : row.guestCount;

        confirmedParties += 1;
        confirmedAdults += adults;
        confirmedChildren += children;
        confirmedGuests += total;
        if (row.stayAug27) stay27 += total;
        if (row.stayAug28) stay28 += total;
      } else {
        declinedParties += 1;
      }
    });

    return {
      confirmedGuests,
      confirmedAdults,
      confirmedChildren,
      confirmedParties,
      declinedParties,
      stay27,
      stay28,
    };
  }, [rsvps]);

  const filteredRsvps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rsvps.filter((row) => {
      if (filter !== 'all' && row.attendance !== filter) return false;
      if (!q) return true;
      return (
        row.guestName.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q) ||
        row.companionNames.toLowerCase().includes(q) ||
        row.dietaryNotes.toLowerCase().includes(q)
      );
    });
  }, [rsvps, filter, searchQuery]);

  const handleSaveTable = async (row: RsvpRecord) => {
    const nextTable = (tableDrafts[row.id] ?? '').trim();
    if (nextTable === (row.tableAssignment ?? '')) return;
    setSavingRowId(row.id);
    try {
      await adminUpdateTableAssignment(row.id, nextTable);
      setRsvps((prev) =>
        prev.map((item) => (item.id === row.id ? { ...item, tableAssignment: nextTable } : item)),
      );
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : 'Tisch konnte nicht gespeichert werden.');
    } finally {
      setSavingRowId(null);
    }
  };

  const handleDeleteRsvp = async (rsvpId: string) => {
    try {
      await deleteUserRsvp(rsvpId);
      setRsvps((prev) => prev.filter((item) => item.id !== rsvpId));
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : 'Eintrag konnte nicht gelöscht werden.');
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Name',
      'E-Mail',
      'Status',
      'Personen',
      'Erwachsene',
      'Kinder',
      'Übernachtung 27.08.',
      'Übernachtung 28.08.',
      'Begleitpersonen',
      'Allergien',
      'Tisch',
      'Notiz',
    ];
    const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = rsvps.map((r) => {
      const isAttending = r.attendance === 'attending';
      const adults = isAttending ? (r.adultCount ?? r.guestCount) : 0;
      const children = isAttending ? (r.childCount ?? 0) : 0;
      const total = isAttending
        ? r.adultCount !== undefined || r.childCount !== undefined
          ? adults + children
          : r.guestCount
        : 0;
      return [
        r.guestName,
        r.email,
        isAttending ? 'Zugesagt' : 'Abgesagt',
        total,
        adults,
        children,
        isAttending && r.stayAug27 ? 'Ja' : 'Nein',
        isAttending && r.stayAug28 ? 'Ja' : 'Nein',
        r.companionNames,
        r.dietaryNotes,
        r.tableAssignment || '',
        r.notes,
      ];
    });
    const csvContent = [headers.map(escape).join(';'), ...rows.map((r) => r.map(escape).join(';'))].join(
      '\n',
    );
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hochzeit-gaesteliste.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingConfig(true);
    setConfigFeedback(null);
    try {
      const saved = await saveWeddingConfig(configDraft, user.uid);
      onConfigUpdated(saved);
      setConfigFeedback({
        type: 'success',
        text: 'Hochzeitsdaten wurden erfolgreich gespeichert und sind für alle Gäste live sichtbar.',
      });
    } catch (err) {
      setConfigFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Konfiguration konnte nicht gespeichert werden.',
      });
    } finally {
      setSavingConfig(false);
    }
  };

  const ensureScheduleSeeded = async (uid: string, itemsToSeed: ScheduleItem[]) => {
    const existingRemote = await fetchScheduleItems();
    if (existingRemote.length === 0 && itemsToSeed.length > 0) {
      for (const existingItem of itemsToSeed) {
        await saveScheduleItem(existingItem, uid, configDraft);
      }
    }
  };

  const handleAddScheduleItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingSchedule(true);
    setConfigFeedback(null);

    try {
      await ensureScheduleSeeded(user.uid, schedule);
      const nextSortOrder = Math.min(
        50,
        Math.max(0, ...schedule.map((item) => item.sortOrder)) + 1,
      );
      const newItem: ScheduleItem = {
        id: `item-${Date.now()}`,
        weddingId: MAIN_WEDDING_ID,
        day: newDay,
        time: newTime,
        title: newTitle,
        location: newLocation,
        description: newDescription,
        sortOrder: nextSortOrder,
        visibility: 'public',
      };
      await saveScheduleItem(newItem, user.uid, configDraft);
      onScheduleUpdated([...schedule, newItem]);
      setNewTime('');
      setNewTitle('');
      setNewLocation('');
      setNewDescription('');
      setConfigFeedback({
        type: 'success',
        text: 'Neuer Programmpunkt wurde zum Tagesablauf hinzugefügt.',
      });
    } catch (err) {
      setConfigFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Programmpunkt konnte nicht gespeichert werden.',
      });
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleRemoveScheduleItem = async (itemId: string) => {
    if (!user) return;
    setConfigFeedback(null);
    try {
      const remaining = schedule.filter((item) => item.id !== itemId);
      const existingRemote = await fetchScheduleItems();
      if (existingRemote.length === 0) {
        for (const item of remaining) {
          await saveScheduleItem(item, user.uid, configDraft);
        }
      } else {
        await deleteScheduleItem(itemId);
      }
      onScheduleUpdated(remaining);
    } catch (err) {
      setConfigFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Programmpunkt konnte nicht gelöscht werden.',
      });
    }
  };

  const handleRemoveMassage = async (regId: string) => {
    try {
      await deleteUserMassageRegistration(regId);
      setMassageList((prev) => prev.filter((item) => item.id !== regId));
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : 'Massage-Eintrag konnte nicht gelöscht werden.');
    }
  };

  const handleRemoveLama = async (regId: string) => {
    try {
      await deleteLamaRegistration(regId);
      setLamaList((prev) => prev.filter((item) => item.id !== regId));
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : 'Lamaspaziergang-Eintrag konnte nicht gelöscht werden.');
    }
  };

  const handleRemoveSongWish = async (wishId: string) => {
    try {
      await deleteSongWish(wishId);
      onSongWishesUpdated(songWishes.filter((item) => item.id !== wishId));
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : 'Wunschlied konnte nicht gelöscht werden.');
    }
  };

  const handleExportSongsCsv = () => {
    const headers = ['Nr.', 'Interpret / Band', 'Songtitel', 'Gewünscht von', 'Hinweis'];
    const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = songWishes.map((w, idx) => [
      idx + 1,
      w.artist,
      w.title,
      w.guestName,
      w.note || '',
    ]);
    const csvContent = [
      headers.map(escape).join(';'),
      ...rows.map((r) => r.map(escape).join(';')),
    ].join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hochzeit-wunschlieder.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportSongsTxt = () => {
    const lines = [
      `Wunschlieder – Hochzeit ${config.coupleNames} (Samstag ab 20:00 Uhr)`,
      '================================================================',
      '',
      ...songWishes.map(
        (w, idx) =>
          `${String(idx + 1).padStart(2, '0')}. ${w.artist} — ${w.title} (von ${w.guestName})${w.note ? ` · ${w.note}` : ''}`,
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hochzeit-wunschlieder.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const totalMassagePersons = useMemo(
    () => massageList.reduce((acc, item) => acc + item.personCount, 0),
    [massageList],
  );

  const lamaTotals = useMemo(
    () =>
      lamaList.reduce(
        (acc, item) => ({
          adults: acc.adults + item.adultCount,
          children: acc.children + item.childCount,
          total: acc.total + item.adultCount + item.childCount,
        }),
        { adults: 0, children: 0, total: 0 },
      ),
    [lamaList],
  );

  const handleDownloadAllPhotos = async () => {
    if (photos.length === 0) {
      setPhotoFeedback({
        type: 'warning',
        text: 'Noch keine Gäste-Fotos zum Herunterladen vorhanden.',
      });
      return;
    }
    setDownloadingPhotos(true);
    setPhotoProgress({ done: 0, total: photos.length });
    setPhotoFeedback(null);
    try {
      const result = await downloadAllWeddingPhotosZip(photos, (done, total) => {
        setPhotoProgress({ done, total });
      });
      if (result.downloaded === 0) {
        setPhotoFeedback({
          type: 'error',
          text: `0 von ${photos.length} Fotos konnten geladen werden.`,
        });
      } else if (result.failed > 0) {
        setPhotoFeedback({
          type: 'warning',
          text: `${result.downloaded} von ${photos.length} Fotos heruntergeladen (${result.failed} konnten nicht geladen werden).`,
        });
      } else {
        setPhotoFeedback({
          type: 'success',
          text: `${result.downloaded} Fotos als ZIP heruntergeladen.`,
        });
      }
    } catch (err) {
      setPhotoFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'ZIP konnte nicht erstellt werden.',
      });
    } finally {
      setDownloadingPhotos(false);
      setPhotoProgress(null);
    }
  };

  return (
    <section className="py-14 lg:py-20 bg-[#FAFAF8] min-h-[75vh]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-zinc-200">
          <div>
            <p className="text-xs text-zinc-500 tracking-wide mb-2">
              Planungsbereich · Verwaltung
            </p>
            <h1 className="font-serif text-3xl lg:text-4xl font-medium text-zinc-900">
              Brautpaar-Planer
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user && isAdmin && (
              <>
                <button
                  type="button"
                  disabled={downloadingPhotos || photos.length === 0}
                  onClick={() => void handleDownloadAllPhotos()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>
                    {downloadingPhotos
                      ? `ZIP wird erstellt…${photoProgress ? ` ${photoProgress.done}/${photoProgress.total}` : ''}`
                      : `Alle Fotos herunterladen (${photos.length})`}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={loadingRsvps}
                  onClick={() => void loadPlannerData()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-zinc-300 bg-white text-xs font-medium text-zinc-700 hover:text-zinc-900 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingRsvps ? 'animate-spin' : ''}`} />
                  <span>{loadingRsvps ? 'Lädt…' : 'Aktualisieren'}</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onBackToInvitation}
              className="px-4 py-2 border border-zinc-300 bg-white text-xs font-medium text-zinc-700 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
            >
              Zurück zur Einladung
            </button>
          </div>
        </div>

        {photoFeedback && user && isAdmin && (
          <div
            role="status"
            className={`mt-4 border p-3 text-xs ${
              photoFeedback.type === 'success'
                ? 'border-[#244033]/30 bg-emerald-50/40 text-[#1a3026]'
                : photoFeedback.type === 'warning'
                  ? 'border-amber-300 bg-amber-50 text-amber-950'
                  : 'border-red-300 bg-red-50 text-red-900'
            }`}
          >
            {photoFeedback.text}
          </div>
        )}

        {!user ? (
          <div className="mt-10 max-w-xl bg-white border border-zinc-200 p-8 space-y-5">
            <h2 className="font-serif text-2xl font-medium text-zinc-900">
              Anmeldung für das Brautpaar
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Melde dich mit dem autorisierten Konto ({BOOTSTRAPPED_ADMIN_EMAIL}) an, um alle
              Gäste-Rückmeldungen einzusehen, Tische zuzuweisen und Einladungsdaten live zu
              bearbeiten.
            </p>
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              <span>Mit Google anmelden</span>
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="mt-10 max-w-xl bg-white border border-zinc-200 p-8 space-y-4">
            <h2 className="font-serif text-2xl font-medium text-zinc-900">
              Zugriff nur für das Brautpaar
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Du bist aktuell als <span className="font-medium text-zinc-900">{user.email}</span>{' '}
              angemeldet. Die vollständige Gästeliste und Übernachtungsplanung ist aus Datenschutzgründen
              ausschließlich für das Brautpaar-Konto freigeschaltet.
            </p>
            <button
              type="button"
              onClick={onBackToInvitation}
              className="px-5 py-2.5 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors whitespace-nowrap"
            >
              Zurück zur Einladung
            </button>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            {/* 4-Column KPI Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 bg-white border border-zinc-200 p-6">
              <div>
                <p className="text-xs text-zinc-500 mb-1">Zugesagte Personen</p>
                <p className="font-serif text-3xl font-medium text-zinc-900 tabular-nums">
                  {stats.confirmedGuests}
                </p>
                <p className="text-[11px] text-zinc-500 mt-1 tabular-nums">
                  {stats.confirmedAdults} Erw. · {stats.confirmedChildren} Ki.
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 mb-1">Zusagen (Haushalte)</p>
                <p className="font-serif text-3xl font-medium text-[#244033] tabular-nums">
                  {stats.confirmedParties}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 mb-1">Absagen</p>
                <p className="font-serif text-3xl font-medium text-zinc-900 tabular-nums">
                  {stats.declinedParties}
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 mb-1">Übernachtungen (27./28.)</p>
                <p className="font-serif text-3xl font-medium text-zinc-900 tabular-nums">
                  {stats.stay27} / {stats.stay28}
                </p>
              </div>
            </div>

            {/* Sub-Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-200/70">
                <button
                  type="button"
                  onClick={() => setActiveTab('guests')}
                  className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'guests'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  Gästeliste &amp; RSVPs
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('activities')}
                  className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'activities'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  Lama, Massage &amp; Musik ({lamaTotals.total} Lama · {totalMassagePersons} Massage ·{' '}
                  {songWishes.length} Songs)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'settings'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  Hochzeitsdaten &amp; Ablauf
                </button>
              </div>

              {activeTab === 'guests' && rsvps.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-zinc-300 bg-white text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV exportieren</span>
                </button>
              )}
            </div>

            {rsvpError && (
              <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
                {rsvpError}
              </p>
            )}

            {activeTab === 'guests' ? (
              <div className="bg-white border border-zinc-200 p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="inline-flex items-center gap-1 p-1 bg-zinc-100 border border-zinc-200">
                    {(
                      [
                        { id: 'all', label: 'Alle' },
                        { id: 'attending', label: 'Zugesagt' },
                        { id: 'declined', label: 'Abgesagt' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFilter(opt.id)}
                        className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          filter === opt.id
                            ? 'bg-white text-zinc-900 shadow-xs'
                            : 'text-zinc-600 hover:text-zinc-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Nach Name, Begleitung oder Allergie suchen…"
                    className="w-full sm:w-72 px-3.5 py-2 border border-zinc-300 bg-white text-xs text-zinc-900 focus:outline-none focus:border-[#244033]"
                  />
                </div>

                {loadingRsvps ? (
                  <p className="py-10 text-center text-sm text-zinc-500">
                    Gästeliste wird geladen…
                  </p>
                ) : filteredRsvps.length === 0 ? (
                  <p className="py-10 text-center text-sm text-zinc-500">
                    Keine passenden Rückmeldungen vorhanden.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-zinc-200 text-xs text-zinc-500 font-medium">
                          <th className="py-3 pr-4">Gast &amp; Begleitung</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Pers.</th>
                          <th className="py-3 px-4">Erw. / Ki. &amp; Übernachtung</th>
                          <th className="py-3 px-4">Tisch</th>
                          <th className="py-3 pl-4 text-right">Aktion</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-200">
                        {filteredRsvps.map((row) => (
                          <tr key={row.id} className="align-top">
                            <td className="py-4 pr-4">
                              <p className="font-medium text-zinc-900">{row.guestName}</p>
                              <p className="text-xs text-zinc-500">{row.email}</p>
                              {row.companionNames && (
                                <p className="text-xs text-zinc-600 mt-1">
                                  Begleitung: {row.companionNames}
                                </p>
                              )}
                            </td>
                            <td className="py-4 px-4 whitespace-nowrap">
                              <span
                                className={`text-xs font-medium ${
                                  row.attendance === 'attending'
                                    ? 'text-[#244033]'
                                    : 'text-zinc-500'
                                }`}
                              >
                                {row.attendance === 'attending' ? 'Zugesagt' : 'Abgesagt'}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-right tabular-nums text-zinc-900">
                              {row.attendance === 'attending' ? row.guestCount : 0}
                            </td>
                            <td className="py-4 px-4">
                              {row.attendance === 'attending' ? (
                                <>
                                  <p className="text-xs font-medium text-zinc-800 tabular-nums">
                                    {row.adultCount ?? row.guestCount} Erw. · {row.childCount ?? 0} Ki.
                                  </p>
                                  <p className="text-xs text-zinc-600 mt-0.5 tabular-nums">
                                    Übernachtung:{' '}
                                    {[
                                      row.stayAug27 ? '27.08.' : null,
                                      row.stayAug28 ? '28.08.' : null,
                                    ]
                                      .filter(Boolean)
                                      .join(', ') || 'Nein'}
                                  </p>
                                </>
                              ) : (
                                <p className="text-xs text-zinc-500">—</p>
                              )}
                              {row.dietaryNotes && (
                                <p className="text-xs text-zinc-600 mt-0.5">{row.dietaryNotes}</p>
                              )}
                              {row.notes && (
                                <p className="text-xs text-zinc-500 italic mt-0.5">{row.notes}</p>
                              )}
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  maxLength={VALIDATION_LIMITS.tableAssignmentMax}
                                  value={tableDrafts[row.id] ?? ''}
                                  onChange={(e) =>
                                    setTableDrafts((prev) => ({
                                      ...prev,
                                      [row.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Tisch"
                                  className="w-24 px-2 py-1 border border-zinc-300 text-xs text-zinc-900 focus:outline-none focus:border-[#244033]"
                                />
                                <button
                                  type="button"
                                  disabled={savingRowId === row.id}
                                  onClick={() => void handleSaveTable(row)}
                                  aria-label="Tischzuweisung speichern"
                                  className="p-1.5 border border-zinc-300 text-zinc-700 hover:text-zinc-900 hover:bg-zinc-50 disabled:opacity-50"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                            <td className="py-4 pl-4 text-right">
                              <button
                                type="button"
                                onClick={() => void handleDeleteRsvp(row.id)}
                                aria-label="RSVP entfernen"
                                className="p-1.5 text-zinc-400 hover:text-red-700 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : activeTab === 'activities' ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Lama Walk Registrations */}
                  <div className="lg:col-span-6 bg-white border border-zinc-200 p-6 lg:p-8 space-y-5">
                    <div className="flex items-baseline justify-between gap-4 border-b border-zinc-200 pb-4">
                      <div>
                        <h2 className="font-serif text-2xl font-medium text-zinc-900">
                          Lamaspaziergang
                        </h2>
                        <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                          Samstag, 28.08. · 10:00 – 11:30 Uhr · {lamaTotals.adults} Erw. ·{' '}
                          {lamaTotals.children} Ki.
                        </p>
                      </div>
                      <span className="font-serif text-2xl font-medium text-[#244033] tabular-nums">
                        {lamaTotals.total} {lamaTotals.total === 1 ? 'Person' : 'Personen'}
                      </span>
                    </div>

                    {lamaList.length === 0 ? (
                      <p className="py-8 text-center text-sm text-zinc-500">
                        Bisher noch keine Anmeldungen für den Lamaspaziergang eingegangen.
                      </p>
                    ) : (
                      <div className="divide-y divide-zinc-200">
                        {lamaList.map((reg) => (
                          <div key={reg.id} className="py-3.5 flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-medium text-zinc-900">
                                {reg.guestName}{' '}
                                <span className="text-xs font-normal text-zinc-500 tabular-nums">
                                  ({reg.adultCount} Erw., {reg.childCount} Ki.)
                                </span>
                              </p>
                              {reg.email && (
                                <p className="text-xs text-zinc-500 mt-0.5">{reg.email}</p>
                              )}
                              {reg.notes && (
                                <p className="text-xs text-zinc-500 italic mt-0.5">{reg.notes}</p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleRemoveLama(reg.id)}
                              aria-label="Lamaspaziergang-Anmeldung löschen"
                              className="p-1 text-zinc-400 hover:text-red-700 shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Massage Registrations */}
                  <div className="lg:col-span-6 bg-white border border-zinc-200 p-6 lg:p-8 space-y-5">
                    <div className="flex items-baseline justify-between gap-4 border-b border-zinc-200 pb-4">
                      <div>
                        <h2 className="font-serif text-2xl font-medium text-zinc-900">
                          Massage-Voranmeldungen
                        </h2>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          Samstag, 28.08. · 10:00 – 13:00 Uhr · Bis 31. Juli 2027
                        </p>
                      </div>
                      <span className="font-serif text-2xl font-medium text-[#244033] tabular-nums">
                        {totalMassagePersons} {totalMassagePersons === 1 ? 'Person' : 'Personen'}
                      </span>
                    </div>

                    {massageList.length === 0 ? (
                      <p className="py-8 text-center text-sm text-zinc-500">
                        Bisher noch keine Massage-Voranmeldungen eingegangen.
                      </p>
                    ) : (
                      <div className="divide-y divide-zinc-200">
                        {massageList.map((reg) => (
                          <div key={reg.id} className="py-3.5 flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-medium text-zinc-900">
                                {reg.guestName}{' '}
                                <span className="text-xs font-normal text-zinc-500 tabular-nums">
                                  ({reg.personCount} {reg.personCount === 1 ? 'Person' : 'Personen'})
                                </span>
                              </p>
                              {reg.email && (
                                <p className="text-xs text-zinc-500 mt-0.5">{reg.email}</p>
                              )}
                              <p className="text-xs text-[#244033] mt-0.5 tabular-nums">
                                Zeitfenster: {reg.preferredWindow}
                              </p>
                              {reg.notes && (
                                <p className="text-xs text-zinc-500 italic mt-0.5">{reg.notes}</p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleRemoveMassage(reg.id)}
                              aria-label="Massage-Voranmeldung löschen"
                              className="p-1 text-zinc-400 hover:text-red-700 shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Song Wishes */}
                <div className="bg-white border border-zinc-200 p-6 lg:p-8 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-4">
                    <div>
                      <h2 className="font-serif text-2xl font-medium text-zinc-900">
                        Wunschlieder ab 20:00 Uhr
                      </h2>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Nur für das Brautpaar sichtbar · {songWishes.length}{' '}
                        {songWishes.length === 1 ? 'Lied' : 'Lieder'} · Bis 20. August 2027
                      </p>
                    </div>
                    {songWishes.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleExportSongsCsv}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-300 bg-white text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>CSV (Excel)</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleExportSongsTxt}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-300 bg-white text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>TXT-Liste</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {songWishes.length === 0 ? (
                    <p className="py-8 text-center text-sm text-zinc-500">
                      Noch keine Wunschlieder über den Musik-Link gesendet.
                    </p>
                  ) : (
                    <div className="divide-y divide-zinc-200">
                      {songWishes.map((wish) => (
                        <div key={wish.id} className="py-3.5 flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-medium text-zinc-900">
                              {wish.artist} — {wish.title}
                            </p>
                            <p className="text-xs text-zinc-500 mt-0.5">
                              Von {wish.guestName}
                              {wish.note ? ` · ${wish.note}` : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleRemoveSongWish(wish.id)}
                            aria-label="Wunschlied löschen"
                            className="p-1 text-zinc-400 hover:text-red-700 shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Wedding Config Form */}
                <form
                  onSubmit={handleSaveConfig}
                  className="lg:col-span-7 bg-white border border-zinc-200 p-6 lg:p-8 space-y-5"
                >
                  <h2 className="font-serif text-2xl font-medium text-zinc-900">
                    Eckdaten &amp; Einladungstexte
                  </h2>

                  {configFeedback && (
                    <div
                      className={`border p-3.5 text-xs ${
                        configFeedback.type === 'success'
                          ? 'border-[#244033]/30 bg-emerald-50/40 text-[#1a3026]'
                          : 'border-red-300 bg-red-50 text-red-900'
                      }`}
                    >
                      {configFeedback.text}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1">
                        Namen des Brautpaars
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={VALIDATION_LIMITS.coupleNamesMax}
                        value={configDraft.coupleNames}
                        onChange={(e) =>
                          setConfigDraft((p) => ({ ...p, coupleNames: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-zinc-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1">
                        Datum &amp; Uhrzeit (ISO)
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={VALIDATION_LIMITS.weddingDateMax}
                        value={configDraft.weddingDateIso}
                        onChange={(e) =>
                          setConfigDraft((p) => ({ ...p, weddingDateIso: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-zinc-300 text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1">
                        Location-Name
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={VALIDATION_LIMITS.venueNameMax}
                        value={configDraft.venueName}
                        onChange={(e) =>
                          setConfigDraft((p) => ({ ...p, venueName: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-zinc-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1">
                        Ort / Region
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={VALIDATION_LIMITS.venueCityMax}
                        value={configDraft.venueCity}
                        onChange={(e) =>
                          setConfigDraft((p) => ({ ...p, venueCity: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-zinc-300 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1">
                        Adresse der Location
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={VALIDATION_LIMITS.venueAddressMax}
                        value={configDraft.venueAddress}
                        onChange={(e) =>
                          setConfigDraft((p) => ({ ...p, venueAddress: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-zinc-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1">
                        RSVP-Rückmeldefrist
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={VALIDATION_LIMITS.rsvpDeadlineMax}
                        value={configDraft.rsvpDeadline}
                        onChange={(e) =>
                          setConfigDraft((p) => ({ ...p, rsvpDeadline: e.target.value }))
                        }
                        className="w-full px-3 py-2 border border-zinc-300 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">Dresscode</label>
                    <input
                      type="text"
                      required
                      maxLength={VALIDATION_LIMITS.dressCodeMax}
                      value={configDraft.dressCode}
                      onChange={(e) => setConfigDraft((p) => ({ ...p, dressCode: e.target.value }))}
                      className="w-full px-3 py-2 border border-zinc-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Überschrift unserer Geschichte
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={VALIDATION_LIMITS.storyTitleMax}
                      value={configDraft.storyTitle}
                      onChange={(e) =>
                        setConfigDraft((p) => ({ ...p, storyTitle: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-zinc-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Text unserer Geschichte
                    </label>
                    <textarea
                      rows={4}
                      required
                      maxLength={VALIDATION_LIMITS.storyTextMax}
                      value={configDraft.storyText}
                      onChange={(e) => setConfigDraft((p) => ({ ...p, storyText: e.target.value }))}
                      className="w-full px-3 py-2 border border-zinc-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Hinweis zu Geschenken
                    </label>
                    <textarea
                      rows={3}
                      required
                      maxLength={VALIDATION_LIMITS.registryTextMax}
                      value={configDraft.registryText}
                      onChange={(e) =>
                        setConfigDraft((p) => ({ ...p, registryText: e.target.value }))
                      }
                      className="w-full px-3 py-2 border border-zinc-300 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingConfig}
                    className="px-6 py-2.5 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    {savingConfig ? 'Speichert…' : 'Änderungen veröffentlichen'}
                  </button>
                </form>

                {/* Schedule Manager */}
                <div className="lg:col-span-5 bg-white border border-zinc-200 p-6 lg:p-8 space-y-6">
                  <h2 className="font-serif text-2xl font-medium text-zinc-900">
                    Tagesablauf verwalten
                  </h2>

                  <div className="divide-y divide-zinc-200 border-t border-b border-zinc-200">
                    {schedule.map((item) => (
                      <div key={item.id} className="py-3 flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-medium text-[#244033] tabular-nums">
                            {item.day ? `${item.day} · ` : ''}
                            {item.time} · {item.location}
                          </p>
                          <p className="text-sm font-medium text-zinc-900">{item.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleRemoveScheduleItem(item.id)}
                          aria-label="Programmpunkt löschen"
                          className="p-1 text-zinc-400 hover:text-red-700 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleAddScheduleItem} className="space-y-3 pt-2">
                    <p className="text-xs font-medium text-zinc-700">Neuen Programmpunkt ergänzen</p>
                    <select
                      value={newDay}
                      onChange={(e) => setNewDay(e.target.value)}
                      className="w-full px-3 py-2 border border-zinc-300 bg-white text-xs"
                    >
                      <option value={FRIDAY_LABEL}>{FRIDAY_LABEL}</option>
                      <option value={SATURDAY_LABEL}>{SATURDAY_LABEL}</option>
                    </select>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        maxLength={VALIDATION_LIMITS.scheduleTimeMax}
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                        placeholder="z. B. 17:30 Uhr"
                        className="px-3 py-2 border border-zinc-300 text-xs"
                      />
                      <input
                        type="text"
                        required
                        maxLength={VALIDATION_LIMITS.scheduleLocationMax}
                        value={newLocation}
                        onChange={(e) => setNewLocation(e.target.value)}
                        placeholder="Ort (z. B. Stube)"
                        className="px-3 py-2 border border-zinc-300 text-xs"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      maxLength={VALIDATION_LIMITS.scheduleTitleMax}
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Titel des Programmpunkts"
                      className="w-full px-3 py-2 border border-zinc-300 text-xs"
                    />
                    <textarea
                      rows={2}
                      required
                      maxLength={VALIDATION_LIMITS.scheduleDescriptionMax}
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      placeholder="Kurze Beschreibung für die Gäste"
                      className="w-full px-3 py-2 border border-zinc-300 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={savingSchedule}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 disabled:opacity-50 whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{savingSchedule ? 'Fügt hinzu…' : 'Programmpunkt hinzufügen'}</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
