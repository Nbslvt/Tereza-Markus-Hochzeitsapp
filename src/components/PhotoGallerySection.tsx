import type { User } from 'firebase/auth';
import { Download, ImagePlus, Lock, LogIn, Send, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { sendWeddingFormEmail } from '../lib/emailService';
import {
  createWeddingPhoto,
  deleteWeddingPhoto,
  RSVP_NOTIFICATION_EMAIL,
} from '../lib/firebase';
import { useLanguage } from '../lib/i18n';
import { downloadAllWeddingPhotosZip } from '../lib/photoDownload';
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

const VISIBLE_FILTER_CATEGORIES: PhotoCategory[] = ['archiv', 'kapelle', 'feier', 'portrait'];

const CURATED_VENUE_PHOTOS: Array<{
  id: string;
  imageUrl: string;
  caption: string;
  uploaderName: string;
  category: PhotoCategory;
  objectPositionClass?: string;
}> = [
  {
    id: 'mairhof-garten-ortler',
    imageUrl: COUPLE_IMAGES.heroEstate,
    caption: 'Blick aus dem Garten der FlowFarm Mairhof über Schluderns auf den Ortler',
    uploaderName: 'www.mairhof.com',
    category: 'empfang',
  },
  {
    id: 'mairhof-panorama',
    imageUrl: COUPLE_IMAGES.mairhofPanorama,
    caption: 'FlowFarm Mairhof in Gschneir — Hofansicht mit historischem Holzbau & Partyraum',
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
    id: 'mairhof-partyraum',
    imageUrl: COUPLE_IMAGES.wintergartenDinner,
    caption: 'Lichtdurchfluteter Panoramaraum mit Blick über das Tal',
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
    objectPositionClass: 'object-top',
  },
  {
    id: 'tereza-markus-portrait-lachen',
    imageUrl: COUPLE_IMAGES.couplePortraitLaughing,
    caption: 'Tereza & Markus — Gemeinsam lachen',
    uploaderName: 'Tereza & Markus',
    category: 'portrait',
    objectPositionClass: 'object-[50%_38%]',
  },
];

const MAX_FIRESTORE_IMAGE_CHARS = 680_000;
const MAX_UPLOAD_FILES = 6;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function prepareCompressedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Bilddatei konnte nicht gelesen werden.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Bildformat wird vom Browser nicht unterstützt.'));
      img.onload = () => {
        const dimensionSteps = [1200, 960, 760];
        const qualitySteps = [0.82, 0.72, 0.62, 0.5];

        for (const maxDim of dimensionSteps) {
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

          for (const quality of qualitySteps) {
            const dataUrl = canvas.toDataURL('image/jpeg', quality);
            if (dataUrl.length <= MAX_FIRESTORE_IMAGE_CHARS) {
              resolve(dataUrl);
              return;
            }
          }
        }

        reject(
          new Error(
            'Das Foto ist leider auch nach Komprimierung zu groß. Bitte wähle ein kleineres Bild.',
          ),
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function toAttachmentName(originalName: string, index: number): string {
  const base = originalName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48);
  return `${base || `hochzeitsfoto-${index + 1}`}.jpg`;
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
  const { copy } = useLanguage();
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [uploaderName, setUploaderName] = useState(user?.displayName || '');
  const [uploaderEmail, setUploaderEmail] = useState(user?.email || '');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<{ done: number; total: number } | null>(
    null,
  );
  const [downloadFeedback, setDownloadFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);
  const [lightboxItem, setLightboxItem] = useState<{
    imageUrl: string;
    caption: string;
    uploaderName: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const statusRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (user?.displayName) {
      setUploaderName((prev) => prev || user.displayName || '');
    }
    if (user?.email) {
      setUploaderEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  useEffect(() => {
    if (uploadStatus && statusRef.current) {
      statusRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [uploadStatus]);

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
    const raw = Array.from(files);
    if (raw.length > MAX_UPLOAD_FILES) {
      setUploadStatus({
        type: 'warning',
        text: copy.gallery.errMaxFiles.replace('{max}', String(MAX_UPLOAD_FILES)),
      });
    } else {
      setUploadStatus(null);
    }
    const list = raw.filter((f) => f.type.startsWith('image/')).slice(0, MAX_UPLOAD_FILES);
    if (list.length === 0) {
      setUploadStatus({
        type: 'error',
        text: copy.gallery.errType,
      });
      return;
    }
    setSelectedFiles(list);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = uploaderName.trim();
    const trimmedEmail = uploaderEmail.trim();

    if (!trimmedName || !trimmedEmail) {
      setUploadStatus({
        type: 'error',
        text: copy.gallery.errNameEmail,
      });
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setUploadStatus({
        type: 'error',
        text: copy.common.invalidEmail,
      });
      return;
    }

    if (selectedFiles.length === 0) {
      setUploadStatus({
        type: 'error',
        text: copy.gallery.errNoFile,
      });
      return;
    }

    setUploading(true);
    setUploadStatus(null);

    try {
      const createdList: WeddingPhoto[] = [];
      const emailAttachments: Array<{ name: string; mimeType: string; dataBase64: string }> = [];
      let dbError = '';

      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const imageDataUrl = await prepareCompressedDataUrl(file);
        const commaIdx = imageDataUrl.indexOf(',');
        if (commaIdx !== -1) {
          emailAttachments.push({
            name: toAttachmentName(file.name, i),
            mimeType: 'image/jpeg',
            dataBase64: imageDataUrl.slice(commaIdx + 1),
          });
        }

        try {
          const photoDoc = await createWeddingPhoto(
            user ? user.uid : null,
            trimmedName,
            '',
            'archiv',
            imageDataUrl,
          );
          createdList.push(photoDoc);
        } catch (dbErr) {
          dbError = dbErr instanceof Error ? dbErr.message : copy.gallery.uploadFailedFallback;
          console.error('Photo Firestore save failed (continuing with email):', dbErr);
        }
      }

      const savedInDb = createdList.length > 0;
      if (user && isAdmin && savedInDb) {
        onPhotosChange([...createdList.reverse(), ...photos]);
      }

      const emailResult = await sendWeddingFormEmail({
        type: 'photo',
        coupleNames: config.coupleNames,
        guestName: trimmedName,
        email: trimmedEmail,
        fileCount: selectedFiles.length,
        attachments: emailAttachments,
      });

      if (savedInDb || emailResult.sent) {
        setSelectedFiles([]);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }

      const countLabel =
        selectedFiles.length === 1
          ? copy.gallery.sentOne
          : copy.gallery.sentMany.replace('{count}', String(selectedFiles.length));

      if (emailResult.sent) {
        const guestNote = emailResult.guestConfirmationSent
          ? `${copy.gallery.confirmSentPrefix} ${trimmedEmail}.`
          : `${copy.gallery.confirmFailedPrefix} ${trimmedEmail}${emailResult.errorText ? ` (${emailResult.errorText})` : ''}.`;
        setUploadStatus({
          type: emailResult.guestConfirmationSent && !dbError ? 'success' : 'warning',
          text:
            `${countLabel} ${copy.gallery.sentEmailSuffix.replace('{email}', RSVP_NOTIFICATION_EMAIL)}` +
            `${savedInDb ? copy.gallery.sentDbSuffix : ''}.${guestNote}` +
            (dbError ? copy.gallery.partialDbWarning : ''),
        });
      } else if (savedInDb) {
        setUploadStatus({
          type: 'warning',
          text: `${countLabel}${copy.gallery.savedDbOnlySuffix} ${emailResult.errorText || copy.gallery.emailNotSentFallback}`,
        });
      } else {
        setUploadStatus({
          type: 'error',
          text: emailResult.errorText || dbError || copy.gallery.uploadFailedFallback,
        });
      }
    } catch (err) {
      setUploadStatus({
        type: 'error',
        text: err instanceof Error ? err.message : copy.gallery.uploadFailedFallback,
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
        text: err instanceof Error ? err.message : copy.gallery.deleteFailedFallback,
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

  const handleDownloadAllPhotos = async () => {
    if (photos.length === 0) {
      setDownloadFeedback({ type: 'warning', text: copy.gallery.downloadAllEmpty });
      return;
    }
    setDownloadingAll(true);
    setDownloadProgress({ done: 0, total: photos.length });
    setDownloadFeedback(null);
    try {
      const result = await downloadAllWeddingPhotosZip(photos, (done, total) => {
        setDownloadProgress({ done, total });
      });
      if (result.downloaded === 0) {
        setDownloadFeedback({
          type: 'error',
          text: copy.gallery.downloadAllPartial
            .replace('{downloaded}', '0')
            .replace('{total}', String(photos.length))
            .replace('{failed}', String(result.failed)),
        });
      } else if (result.failed > 0) {
        setDownloadFeedback({
          type: 'warning',
          text: copy.gallery.downloadAllPartial
            .replace('{downloaded}', String(result.downloaded))
            .replace('{total}', String(photos.length))
            .replace('{failed}', String(result.failed)),
        });
      } else {
        setDownloadFeedback({
          type: 'success',
          text: copy.gallery.downloadAllSuccess.replace('{count}', String(result.downloaded)),
        });
      }
    } catch (err) {
      setDownloadFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : copy.gallery.downloadAllEmpty,
      });
    } finally {
      setDownloadingAll(false);
      setDownloadProgress(null);
    }
  };

  return (
    <section id="fotos" className="py-16 lg:py-24 border-b border-zinc-200 bg-[#FAFAF8]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs text-zinc-500 tracking-wide mb-3">{copy.gallery.eyebrow}</p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium text-zinc-900">
              {copy.gallery.title}
            </h2>
          </div>

          {user && isAdmin && (
            <div className="flex flex-col md:items-end gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={downloadingAll || loading || photos.length === 0}
                  onClick={() => void handleDownloadAllPhotos()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>
                    {downloadingAll
                      ? `${copy.gallery.downloadingAllCta}${
                          downloadProgress ? ` ${downloadProgress.done}/${downloadProgress.total}` : ''
                        }`
                      : `${copy.gallery.downloadAllCta} (${photos.length})`}
                  </span>
                </button>
              </div>
              {downloadFeedback && (
                <p
                  role="status"
                  className={`text-xs px-3 py-1.5 border ${
                    downloadFeedback.type === 'success'
                      ? 'border-[#244033]/30 bg-emerald-50/40 text-[#1a3026]'
                      : downloadFeedback.type === 'warning'
                        ? 'border-amber-300 bg-amber-50 text-amber-950'
                        : 'border-red-300 bg-red-50 text-red-900'
                  }`}
                >
                  {downloadFeedback.text}
                </p>
              )}
              <div
                role="tablist"
                aria-label={copy.gallery.filterAria}
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-200/70"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'all'}
                  onClick={() => setFilter('all')}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    filter === 'all'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  {copy.gallery.allTab}
                </button>
                {VISIBLE_FILTER_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={filter === cat}
                    onClick={() => setFilter(cat)}
                    className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      filter === cat
                        ? 'bg-white text-zinc-900 shadow-xs'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {copy.gallery.categories[cat]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Simple Upload Form — Available without Login (like RSVP) */}
        <div className="bg-white border border-zinc-200 p-6 lg:p-8 mb-12">
          <form onSubmit={handleUploadSubmit} noValidate className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-200">
              <div>
                <h3 className="font-serif text-2xl font-medium text-zinc-900">
                  {copy.gallery.shareTitle.replace('{couple}', config.coupleNames)}
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {copy.gallery.shareSubtitlePrefix} {MAX_UPLOAD_FILES}{' '}
                  {copy.gallery.shareSubtitleSuffix}
                </p>
                <p className="text-xs text-[#244033] mt-2 leading-relaxed max-w-[68ch]">
                  <span className="font-medium">{copy.gallery.archiveNoticeLead}</span>{' '}
                  {copy.gallery.archiveNoticeBody}
                </p>
              </div>
              {user ? (
                <span className="text-xs text-zinc-600">
                  {copy.common.signedInAs} {user.email}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="inline-flex items-center gap-1.5 text-xs text-[#244033] hover:text-[#1a3026] underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{copy.common.coupleSignIn}</span>
                </button>
              )}
            </div>

            {uploadStatus && (
              <div
                ref={statusRef}
                role="status"
                className={`border p-3.5 text-sm ${
                  uploadStatus.type === 'success'
                    ? 'border-[#244033]/30 bg-emerald-50/40 text-[#1a3026]'
                    : uploadStatus.type === 'warning'
                      ? 'border-amber-300 bg-amber-50 text-amber-950'
                      : 'border-red-300 bg-red-50 text-red-900'
                }`}
              >
                {uploadStatus.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="photo-uploader"
                  className="block text-xs font-medium text-zinc-700 mb-1.5"
                >
                  {copy.gallery.nameLabel}
                </label>
                <input
                  id="photo-uploader"
                  type="text"
                  required
                  maxLength={VALIDATION_LIMITS.uploaderNameMax}
                  value={uploaderName}
                  onChange={(e) => setUploaderName(e.target.value)}
                  placeholder={copy.common.fullNamePlaceholder}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                />
              </div>

              <div>
                <label
                  htmlFor="photo-email"
                  className="block text-xs font-medium text-zinc-700 mb-1.5"
                >
                  {copy.gallery.emailLabel}
                </label>
                <input
                  id="photo-email"
                  type="email"
                  required
                  maxLength={VALIDATION_LIMITS.emailMax}
                  value={uploaderEmail}
                  onChange={(e) => setUploaderEmail(e.target.value)}
                  placeholder={copy.common.emailPlaceholder}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                {copy.gallery.fileLabelPrefix} {MAX_UPLOAD_FILES} {copy.gallery.fileLabelSuffix}
              </label>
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
                className={`border border-dashed p-6 sm:p-8 text-center cursor-pointer transition-colors ${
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
                <ImagePlus className="w-6 h-6 mx-auto mb-2.5 text-[#244033]" />
                <p className="text-sm font-medium text-zinc-900 mb-1">
                  {selectedFiles.length > 0
                    ? `${selectedFiles.length} ${
                        selectedFiles.length === 1
                          ? copy.gallery.dropTitleSelectedOne
                          : copy.gallery.dropTitleSelectedMany
                      }`
                    : copy.gallery.dropTitleEmpty}
                </p>
                <p className="text-xs text-zinc-500 break-words">
                  {selectedFiles.length > 0
                    ? selectedFiles.map((f) => f.name).join(', ')
                    : copy.gallery.dropSubEmpty}
                </p>
              </div>
              {selectedFiles.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFiles([]);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="mt-2 text-xs text-zinc-500 hover:text-zinc-900 underline underline-offset-4"
                >
                  {copy.gallery.clearSelection}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="submit"
                disabled={uploading}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#244033] text-white text-sm font-medium hover:bg-[#1a3026] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>{uploading ? copy.gallery.uploadingCta : copy.gallery.submitCta}</span>
              </button>
              {uploading && (
                <span className="text-xs text-zinc-500">{copy.gallery.uploadingWait}</span>
              )}
            </div>
          </form>
        </div>

        {/* Protected Gallery Grid — Viewing Strictly Requires Couple (Admin) Login */}
        {!user ? (
          <div className="bg-white border border-zinc-200 p-8 lg:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs text-zinc-500 tracking-wide">
                <Lock className="w-3.5 h-3.5 text-[#244033]" />
                <span>{copy.gallery.lockedEyebrow}</span>
              </div>
              <h3 className="font-serif text-2xl font-medium text-zinc-900">
                {copy.gallery.lockedTitle}
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                {copy.gallery.lockedBodyGuest}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#244033] bg-white text-[#244033] text-xs font-medium hover:bg-[#244033] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" />
              <span>{copy.common.signInAsCouple}</span>
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="bg-white border border-zinc-200 p-8 lg:p-10 space-y-2">
            <div className="flex items-center gap-2 text-xs text-zinc-500 tracking-wide">
              <Lock className="w-3.5 h-3.5 text-[#244033]" />
              <span>{copy.gallery.lockedNonAdminEyebrow}</span>
            </div>
            <h3 className="font-serif text-2xl font-medium text-zinc-900">
              {copy.gallery.lockedTitle}
            </h3>
            <p className="text-sm text-zinc-600 leading-relaxed max-w-2xl">
              {copy.gallery.lockedBodyNonAdminBefore}{' '}
              <span className="font-medium text-zinc-900">{user.email}</span>{' '}
              {copy.gallery.lockedBodyNonAdminAfter}
            </p>
          </div>
        ) : loading ? (
          <div className="py-12 text-center text-sm text-zinc-500">{copy.gallery.loading}</div>
        ) : error ? (
          <div className="p-6 border border-red-200 bg-red-50 text-sm text-red-800">{error}</div>
        ) : visibleGuestPhotos.length === 0 && visibleVenuePhotos.length === 0 ? (
          <div className="p-10 border border-zinc-200 bg-white text-center space-y-2">
            <p className="font-serif text-xl text-zinc-900">{copy.gallery.emptyTitle}</p>
            <p className="text-sm text-zinc-600">{copy.gallery.emptyBody}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {visibleGuestPhotos.map((photo) => {
              const canDelete = isAdmin || photo.userId === user.uid;
              return (
                <figure key={photo.id} className="group flex flex-col">
                  <div className="relative aspect-[4/3] overflow-hidden border border-zinc-200 bg-zinc-100">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxItem({
                          imageUrl: photo.imageUrl,
                          caption: photo.caption || copy.gallery.categories[photo.category],
                          uploaderName: photo.uploaderName,
                        })
                      }
                      className="w-full h-full block text-left"
                    >
                      <ResilientImage
                        src={photo.imageUrl}
                        alt={photo.caption || photo.uploaderName}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        fallbackTitle={photo.uploaderName}
                      />
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void handleDeletePhoto(photo)}
                        aria-label={copy.gallery.deleteAria}
                        className="absolute top-3 right-3 p-2 bg-white/95 border border-zinc-200 text-zinc-700 hover:text-red-700 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <figcaption className="mt-2.5 flex items-baseline justify-between gap-4 text-xs text-zinc-500">
                    <span className="font-serif italic text-sm text-zinc-800 truncate">
                      {photo.caption || copy.gallery.categories[photo.category]}
                    </span>
                    <span className="shrink-0">{photo.uploaderName}</span>
                  </figcaption>
                </figure>
              );
            })}

            {visibleVenuePhotos.map((item) => {
              const localizedCaption = copy.gallery.curatedCaptions[item.id] ?? item.caption;
              return (
                <figure key={item.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => setLightboxItem({ ...item, caption: localizedCaption })}
                    className="aspect-[4/3] overflow-hidden border border-zinc-200 bg-zinc-100 block text-left"
                  >
                    <ResilientImage
                      src={item.imageUrl}
                      alt={localizedCaption}
                      className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${
                        item.objectPositionClass ??
                        (item.category === 'portrait' ? 'object-top' : '')
                      }`}
                      fallbackTitle={config.venueName}
                    />
                  </button>
                  <figcaption className="mt-2.5 flex items-baseline justify-between gap-4 text-xs text-zinc-500">
                    <span className="font-serif italic text-sm text-zinc-800">
                      {localizedCaption}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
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
            className="relative max-w-4xl w-full max-h-[90vh] overflow-y-auto bg-white border border-zinc-200 p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label={copy.gallery.closePreviewAria}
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
              <span>
                {copy.gallery.takenByPrefix} {lightboxItem.uploaderName}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
