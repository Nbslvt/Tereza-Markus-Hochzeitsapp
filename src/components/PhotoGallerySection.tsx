import type { User } from 'firebase/auth';
import { ImagePlus, LogIn, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createWeddingPhoto, deleteWeddingPhoto } from '../lib/firebase';
import {
  COUPLE_IMAGES,
  type PhotoCategory,
  VALIDATION_LIMITS,
  type WeddingConfig,
  type WeddingPhoto,
} from '../types/wedding';
import { ResilientImage } from './ResilientImage';

interface PhotoGallerySectionProps {
  config: WeddingConfig;
  photos: WeddingPhoto[];
  loading: boolean;
  error: string | null;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  onPhotosChange: (next: WeddingPhoto[]) => void;
}

type GalleryFilter = 'all' | PhotoCategory;

const CATEGORY_LABELS: Record<PhotoCategory, string> = {
  kapelle: 'Kapelle & Trauung',
  empfang: 'Sektempfang & Hof',
  dinner: 'Dinner & Wintergarten',
  feier: 'Feier & Tanz',
  portrait: 'Brautpaar & Gäste',
};

const CURATED_VENUE_PHOTOS: Array<{
  id: string;
  imageUrl: string;
  caption: string;
  uploaderName: string;
  category: PhotoCategory;
}> = [
  {
    id: 'mairhof-panorama',
    imageUrl: COUPLE_IMAGES.mairhofPanorama,
    caption: 'FlowFarm Mairhof in Gschneir — Hofansicht mit historischem Holzbau & Wintergarten',
    uploaderName: 'www.mairhof.com',
    category: 'empfang',
  },
  {
    id: 'mairhof-kapelle-aussen',
    imageUrl: COUPLE_IMAGES.kapelleWiese,
    caption: 'Die hofeigene Kapelle mit Glockenturm und Kapellengarten in Schluderns',
    uploaderName: 'www.mairhof.com',
    category: 'kapelle',
  },
  {
    id: 'mairhof-kapelle-innen',
    imageUrl: COUPLE_IMAGES.kapelleInterior,
    caption: 'Blick in die festlich mit Rosen geschmückte Mairhof-Kapelle',
    uploaderName: 'www.mairhof.com',
    category: 'kapelle',
  },
  {
    id: 'mairhof-kapelle-tuer',
    imageUrl: COUPLE_IMAGES.kapelleDoor,
    caption: 'Offene Kapellentür mit Rosenstrauß und Ausblick in die Vinschger Bergwelt',
    uploaderName: 'www.mairhof.com',
    category: 'kapelle',
  },
  {
    id: 'mairhof-wintergarten',
    imageUrl: COUPLE_IMAGES.wintergartenDinner,
    caption: 'Der lichtdurchflutete Wintergarten mit Panoramablick über das Tal',
    uploaderName: 'www.mairhof.com',
    category: 'dinner',
  },
  {
    id: 'mairhof-stube',
    imageUrl: COUPLE_IMAGES.stube,
    caption: 'Die historische Stube von 1530 auf der FlowFarm Mairhof',
    uploaderName: 'www.mairhof.com',
    category: 'dinner',
  },
  {
    id: 'tereza-markus-portrait',
    imageUrl: COUPLE_IMAGES.couplePortrait,
    caption: 'Tereza & Markus — Wir freuen uns auf das Wochenende mit euch',
    uploaderName: 'Tereza & Markus',
    category: 'portrait',
  },
];

async function prepareImageBlob(file: File): Promise<{ blob: Blob; contentType: string }> {
  const allowedDirect = ['image/jpeg', 'image/png', 'image/webp'];
  if (file.size <= 1.5 * 1024 * 1024 && allowedDirect.includes(file.type)) {
    return { blob: file, contentType: file.type };
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Bilddatei konnte nicht gelesen werden.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Bildformat wird vom Browser nicht unterstützt.'));
      img.onload = () => {
        const maxDim = 1600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Bildverarbeitung fehlgeschlagen.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Bildkomprimierung fehlgeschlagen.'));
              return;
            }
            resolve({ blob, contentType: 'image/jpeg' });
          },
          'image/jpeg',
          0.86,
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function PhotoGallerySection({
  config,
  photos,
  loading,
  error,
  user,
  isAdmin,
  onSignIn,
  onPhotosChange,
}: PhotoGallerySectionProps) {
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [uploaderName, setUploaderName] = useState(user?.displayName || '');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<PhotoCategory>('empfang');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [lightboxItem, setLightboxItem] = useState<{
    imageUrl: string;
    caption: string;
    uploaderName: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (user?.displayName && !uploaderName) {
      setUploaderName(user.displayName);
    }
  }, [user, uploaderName]);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem]);

  const handleFileSelection = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, 6);
    if (list.length === 0) {
      setUploadStatus({
        type: 'error',
        text: 'Bitte wähle gültige Bilddateien (JPG, PNG oder WebP).',
      });
      return;
    }
    setUploadStatus(null);
    setSelectedFiles(list);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || selectedFiles.length === 0) return;
    setUploading(true);
    setUploadStatus(null);

    try {
      const nameToUse = uploaderName.trim() || user.displayName || 'Hochzeitsgast';
      const createdList: WeddingPhoto[] = [];

      for (const file of selectedFiles) {
        const { blob, contentType } = await prepareImageBlob(file);
        const res = await fetch('/api/photos/upload', {
          method: 'POST',
          headers: { 'Content-Type': contentType },
          body: blob,
        });
        const data = (await res.json()) as { imageUrl?: string; error?: string };
        if (!res.ok || !data.imageUrl) {
          throw new Error(data.error || 'Foto-Upload fehlgeschlagen.');
        }

        const photoDoc = await createWeddingPhoto(
          user.uid,
          nameToUse,
          caption.trim(),
          category,
          data.imageUrl,
        );
        createdList.push(photoDoc);
      }

      onPhotosChange([...createdList.reverse(), ...photos]);
      setSelectedFiles([]);
      setCaption('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setUploadStatus({
        type: 'success',
        text:
          createdList.length === 1
            ? 'Dein Foto wurde in die Hochzeitsgalerie hochgeladen.'
            : `${createdList.length} Fotos wurden erfolgreich hochgeladen.`,
      });
    } catch (err) {
      setUploadStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Upload fehlgeschlagen.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = async (photo: WeddingPhoto) => {
    try {
      await deleteWeddingPhoto(photo);
      onPhotosChange(photos.filter((p) => p.id !== photo.id));
    } catch (err) {
      setUploadStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Foto konnte nicht gelöscht werden.',
      });
    }
  };

  const visibleVenuePhotos = useMemo(() => {
    if (filter === 'all') return CURATED_VENUE_PHOTOS;
    return CURATED_VENUE_PHOTOS.filter((item) => item.category === filter);
  }, [filter]);

  const visibleGuestPhotos = useMemo(() => {
    if (filter === 'all') return photos;
    return photos.filter((item) => item.category === filter);
  }, [photos, filter]);

  return (
    <section id="fotos" className="py-16 lg:py-24 border-b border-zinc-200 bg-[#FAFAF8]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs text-zinc-500 tracking-wide mb-3">
              FlowFarm Mairhof &amp; Kapelle · Erinnerungen teilen
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium text-zinc-900">
              Hochzeitsfotos &amp; Upload
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Fotos nach Bereich filtern"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-200/70"
          >
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === 'all'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Alle
            </button>
            {(Object.keys(CATEGORY_LABELS) as PhotoCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === cat
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>

        {/* Upload Panel */}
        <div className="bg-white border border-zinc-200 p-6 lg:p-8 mb-12">
          {!user ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h3 className="font-serif text-2xl font-medium text-zinc-900 mb-1">
                  Teilt eure Schnappschüsse mit {config.coupleNames}
                </h3>
                <p className="text-sm text-zinc-600">
                  Melde dich kurz mit Google an, um eigene Fotos von der Kapelle, dem Empfang oder
                  der Feier direkt hochzuladen.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-4 h-4" />
                <span>Anmelden &amp; Fotos hochladen</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleUploadSubmit} className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
                <div>
                  <h3 className="font-serif text-2xl font-medium text-zinc-900">
                    Fotos hochladen
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Bis zu 6 Bilder gleichzeitig (JPG, PNG oder WebP) — automatische Optimierung für
                    Mobilfotos.
                  </p>
                </div>
                <span className="text-xs text-zinc-600">Hochladen als {user.email}</span>
              </div>

              {uploadStatus && (
                <div
                  role="status"
                  className={`border p-3.5 text-xs ${
                    uploadStatus.type === 'success'
                      ? 'border-[#244033]/30 bg-emerald-50/40 text-[#1a3026]'
                      : 'border-red-300 bg-red-50 text-red-900'
                  }`}
                >
                  {uploadStatus.text}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Drag & Drop Dropzone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFileSelection(e.dataTransfer.files);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`lg:col-span-6 border border-dashed p-8 text-center cursor-pointer transition-colors ${
                    isDragging
                      ? 'border-[#244033] bg-emerald-50/30'
                      : 'border-zinc-300 bg-[#FAFAF8] hover:border-zinc-400'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={(e) => handleFileSelection(e.target.files)}
                    className="sr-only"
                  />
                  <ImagePlus className="w-7 h-7 mx-auto mb-3 text-[#244033]" />
                  <p className="text-sm font-medium text-zinc-900 mb-1">
                    {selectedFiles.length > 0
                      ? `${selectedFiles.length} ${
                          selectedFiles.length === 1 ? 'Foto ausgewählt' : 'Fotos ausgewählt'
                        }`
                      : 'Fotos hierher ziehen oder auswählen'}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {selectedFiles.length > 0
                      ? selectedFiles.map((f) => f.name).join(', ')
                      : 'Klicken, um Bilder vom Smartphone oder Computer zu wählen'}
                  </p>
                </div>

                {/* Metadata Inputs */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="photo-uploader"
                        className="block text-xs font-medium text-zinc-700 mb-1"
                      >
                        Dein Name *
                      </label>
                      <input
                        id="photo-uploader"
                        type="text"
                        required
                        maxLength={VALIDATION_LIMITS.uploaderNameMax}
                        value={uploaderName}
                        onChange={(e) => setUploaderName(e.target.value)}
                        placeholder="Vor- und Nachname"
                        className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="photo-category"
                        className="block text-xs font-medium text-zinc-700 mb-1"
                      >
                        Moment / Bereich
                      </label>
                      <select
                        id="photo-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value as PhotoCategory)}
                        className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                      >
                        {(Object.keys(CATEGORY_LABELS) as PhotoCategory[]).map((cat) => (
                          <option key={cat} value={cat}>
                            {CATEGORY_LABELS[cat]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="photo-caption"
                      className="block text-xs font-medium text-zinc-700 mb-1"
                    >
                      Bildunterschrift (optional)
                    </label>
                    <input
                      id="photo-caption"
                      type="text"
                      maxLength={VALIDATION_LIMITS.photoCaptionMax}
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="z. B. Anstoß vor der Kapelle in Schluderns"
                      className="w-full px-3.5 py-2 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={uploading || selectedFiles.length === 0}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{uploading ? 'Lädt hoch…' : 'In Galerie veröffentlichen'}</span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="py-12 text-center text-sm text-zinc-500">
            Hochzeitsfotos werden geladen…
          </div>
        ) : error ? (
          <div className="p-6 border border-red-200 bg-red-50 text-sm text-red-800">{error}</div>
        ) : visibleGuestPhotos.length === 0 && visibleVenuePhotos.length === 0 ? (
          <div className="p-10 border border-zinc-200 bg-white text-center space-y-2">
            <p className="font-serif text-xl text-zinc-900">
              In dieser Kategorie gibt es noch keine Fotos
            </p>
            <p className="text-sm text-zinc-600">
              Ladet hier am Hochzeitswochenende gerne die ersten Aufnahmen hoch!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {visibleGuestPhotos.map((photo) => {
              const canDelete = isAdmin || (user && photo.userId === user.uid);
              return (
                <figure key={photo.id} className="group flex flex-col">
                  <div className="relative aspect-[4/3] overflow-hidden border border-zinc-200 bg-zinc-100">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxItem({
                          imageUrl: photo.imageUrl,
                          caption: photo.caption || 'Hochzeitsfoto',
                          uploaderName: photo.uploaderName,
                        })
                      }
                      className="w-full h-full block text-left"
                    >
                      <ResilientImage
                        src={photo.imageUrl}
                        alt={photo.caption || `Foto von ${photo.uploaderName}`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        fallbackTitle={photo.uploaderName}
                      />
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void handleDeletePhoto(photo)}
                        aria-label="Foto löschen"
                        className="absolute top-3 right-3 p-2 bg-white/95 border border-zinc-200 text-zinc-700 hover:text-red-700 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <figcaption className="mt-2.5 flex items-baseline justify-between gap-4 text-xs text-zinc-500">
                    <span className="font-serif italic text-sm text-zinc-800 truncate">
                      {photo.caption || CATEGORY_LABELS[photo.category]}
                    </span>
                    <span className="shrink-0">von {photo.uploaderName}</span>
                  </figcaption>
                </figure>
              );
            })}

            {visibleVenuePhotos.map((item) => (
              <figure key={item.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="aspect-[4/3] overflow-hidden border border-zinc-200 bg-zinc-100 block text-left"
                >
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.caption}
                    className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${
                      item.category === 'portrait' ? 'object-top' : ''
                    }`}
                    fallbackTitle={config.venueName}
                  />
                </button>
                <figcaption className="mt-2.5 flex items-baseline justify-between gap-4 text-xs text-zinc-500">
                  <span className="font-serif italic text-sm text-zinc-800">{item.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white border border-zinc-200 p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Vorschau schließen"
              className="absolute top-4 right-4 z-10 p-2 bg-white border border-zinc-200 text-zinc-700 hover:text-zinc-900"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="max-h-[72vh] overflow-hidden bg-zinc-100">
              <ResilientImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.caption}
                className="w-full max-h-[72vh] object-contain mx-auto"
                fallbackTitle={lightboxItem.caption}
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-500">
              <p className="font-serif italic text-base text-zinc-900">{lightboxItem.caption}</p>
              <span>Aufgenommen von {lightboxItem.uploaderName}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
