import { Check, Copy, Download, ExternalLink, MessageCircle, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  getShareableAppUrl,
  isDevPreviewEnvironment,
  useOnlineStatus,
  usePWAInstall,
} from '../hooks/usePWAInstall';
import { useLanguage } from '../lib/i18n';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'mobile' | 'inline';
}

export function PWAInstallButton({ variant = 'primary' }: PWAInstallButtonProps) {
  const { copy } = useLanguage();
  const { isInstallable, isInstalled, isIOS, isInAppBrowser, isEmbeddedIframe, install } =
    usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable && !isEmbeddedIframe) {
      const ok = await install();
      if (!ok) {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  const directAppUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className={
          variant === 'mobile'
            ? 'w-full py-2.5 border border-zinc-300 bg-white text-zinc-900 text-xs font-medium inline-flex items-center justify-center gap-2 hover:bg-zinc-50 transition-colors'
            : variant === 'inline'
              ? 'inline-flex items-center gap-2 px-3.5 py-2 border border-zinc-300 bg-white text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0'
              : 'inline-flex items-center gap-2 px-5 py-3 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors whitespace-nowrap shrink-0'
        }
      >
        <Download className="w-3.5 h-3.5" />
        <span>
          {isEmbeddedIframe
            ? copy.pwa.btnEmbedded
            : isInstallable
              ? copy.pwa.btnInstall
              : isIOS
                ? copy.pwa.btnIOS
                : copy.pwa.btnInstall}
        </span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="relative max-w-md w-full max-h-[90vh] overflow-y-auto bg-white border border-zinc-200 p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              aria-label={copy.pwa.closeGuideAria}
              className="absolute top-4 right-4 p-2 border border-zinc-200 text-zinc-600 hover:text-zinc-900"
            >
              <X className="w-4 h-4" />
            </button>

            <p className="text-xs text-zinc-500 mb-1.5">{copy.pwa.guideEyebrow}</p>
            <h3 id="pwa-guide-title" className="font-serif text-2xl font-medium text-zinc-900 mb-3">
              {isEmbeddedIframe
                ? copy.pwa.guideTitleEmbedded
                : isIOS
                  ? copy.pwa.guideTitleIOS
                  : copy.pwa.guideTitleDefault}
            </h3>

            {isEmbeddedIframe && (
              <div className="mb-4 border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950 leading-relaxed space-y-3">
                <p>{copy.pwa.embeddedNote}</p>
                {directAppUrl && (
                  <a
                    href={directAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{copy.pwa.openOwnTab}</span>
                  </a>
                )}
                <p className="text-[11px] text-amber-900">{copy.pwa.embeddedHint}</p>
              </div>
            )}

            {isInAppBrowser && (
              <div className="mb-4 border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 leading-relaxed flex items-start gap-2">
                <ExternalLink className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{copy.pwa.inAppWarning}</span>
              </div>
            )}

            {isIOS ? (
              <ol className="space-y-3 text-sm text-zinc-700 leading-relaxed list-decimal pl-5">
                <li>{copy.pwa.iosStep1}</li>
                <li>
                  {copy.pwa.iosStep2Before}{' '}
                  <span className="inline-flex items-center gap-1 font-medium text-zinc-900">
                    <Share className="w-3.5 h-3.5" /> {copy.pwa.iosStep2Share}
                  </span>
                  .
                </li>
                <li>{copy.pwa.iosStep3}</li>
              </ol>
            ) : (
              <div className="space-y-4 text-sm text-zinc-700 leading-relaxed">
                <p>{copy.pwa.defaultIntro}</p>
                <div className="border-t border-zinc-200 pt-3">
                  <p className="text-xs font-medium text-zinc-900 mb-1">{copy.pwa.androidTitle}</p>
                  <p className="text-xs text-zinc-600">{copy.pwa.androidText}</p>
                </div>
                <div className="border-t border-zinc-200 pt-3">
                  <p className="text-xs font-medium text-zinc-900 mb-1">{copy.pwa.iphoneTitle}</p>
                  <p className="text-xs text-zinc-600">{copy.pwa.iphoneText}</p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full py-2.5 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors"
            >
              {copy.pwa.understood}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function AppInstallAndShareSection() {
  const { copy } = useLanguage();
  const [copied, setCopied] = useState(false);
  const { isInstalled, isEmbeddedIframe } = usePWAInstall();
  const isDevPreview = isDevPreviewEnvironment();
  const shareUrl = getShareableAppUrl();

  const handleCopyAppLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const whatsappHref = shareUrl
    ? `https://wa.me/?text=${encodeURIComponent(`${copy.pwa.whatsappMessagePrefix} ${shareUrl}`)}`
    : '';

  return (
    <section id="handy-app" className="py-12 border-b border-zinc-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="bg-[#FAFAF8] border border-zinc-200 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-zinc-500 tracking-wide">
              <Smartphone className="w-3.5 h-3.5 text-[#244033]" />
              <span>{copy.pwa.sectionEyebrow}</span>
            </div>
            <h2 className="font-serif text-2xl lg:text-3xl font-medium text-zinc-900">
              {copy.pwa.sectionTitle}
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              {isInstalled ? copy.pwa.sectionBodyInstalled : copy.pwa.sectionBodyDefault}
            </p>
            {isEmbeddedIframe && (
              <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 px-3 py-2 mt-2 leading-relaxed">
                {copy.pwa.sectionEmbeddedWarn}
              </p>
            )}
            {isDevPreview ? (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 mt-2 leading-relaxed">
                {copy.pwa.sectionDevWarn}
              </p>
            ) : (
              shareUrl && (
                <p className="text-xs text-zinc-500 break-all pt-1 select-all">{shareUrl}</p>
              )
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <PWAInstallButton variant="primary" />
            {shareUrl && (
              <>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 border border-zinc-300 bg-white text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#244033]" />
                  <span>{copy.pwa.shareWhatsapp}</span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyAppLink()}
                  className="inline-flex items-center gap-2 px-5 py-3 border border-zinc-300 bg-white text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#244033]" />
                      <span>{copy.pwa.linkCopied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copy.pwa.copyLink}</span>
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function OfflineIndicator() {
  const { copy } = useLanguage();
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-300" />
      <span>{copy.pwa.offlineBadge}</span>
    </div>
  );
}
