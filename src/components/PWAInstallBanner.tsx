import { Check, Copy, Download, ExternalLink, MessageCircle, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  getShareableAppUrl,
  isDevPreviewEnvironment,
  useOnlineStatus,
  usePWAInstall,
} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'mobile' | 'inline';
}

export function PWAInstallButton({ variant = 'primary' }: PWAInstallButtonProps) {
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
            ? 'App separat öffnen & installieren'
            : isInstallable
              ? 'Als Handy-App installieren'
              : isIOS
                ? 'Auf iPhone als App sichern'
                : 'Als Handy-App installieren'}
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
              aria-label="Anleitung schließen"
              className="absolute top-4 right-4 p-2 border border-zinc-200 text-zinc-600 hover:text-zinc-900"
            >
              <X className="w-4 h-4" />
            </button>

            <p className="text-xs text-zinc-500 mb-1.5">Tereza &amp; Markus · Hochzeitsapp</p>
            <h3 id="pwa-guide-title" className="font-serif text-2xl font-medium text-zinc-900 mb-3">
              {isEmbeddedIframe
                ? 'Zuerst im eigenen Tab öffnen'
                : isIOS
                  ? 'Auf dem iPhone installieren'
                  : 'Als Handy-App installieren'}
            </h3>

            {isEmbeddedIframe && (
              <div className="mb-4 border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950 leading-relaxed space-y-3">
                <p>
                  Die Einladung wird gerade eingebettet (z. B. über AI Studio) angezeigt. Wenn du
                  hier im Browser-Menü auf „Installieren“ tippst, wird nur die AI-Studio-Hülle
                  gespeichert statt unserer Hochzeitsapp.
                </p>
                {directAppUrl && (
                  <a
                    href={directAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Hochzeitsapp jetzt im eigenen Tab öffnen</span>
                  </a>
                )}
                <p className="text-[11px] text-amber-900">
                  Tippe dort danach auf „Als Handy-App installieren“ bzw. im Chrome-/Safari-Menü auf
                  „App installieren“ / „Zum Home-Bildschirm“.
                </p>
              </div>
            )}

            {isInAppBrowser && (
              <div className="mb-4 border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 leading-relaxed flex items-start gap-2">
                <ExternalLink className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Du öffnest die Seite gerade innerhalb von WhatsApp/einer App. Tippe zuerst oben
                  oder unten auf das Menü und wähle <strong>„In Safari öffnen“</strong> bzw.{' '}
                  <strong>„Im Browser öffnen“</strong>, damit die App installiert werden kann.
                </span>
              </div>
            )}

            {isIOS ? (
              <ol className="space-y-3 text-sm text-zinc-700 leading-relaxed list-decimal pl-5">
                <li>
                  Öffne den App-Link direkt in <strong>Safari</strong> (falls aus WhatsApp
                  geöffnet, zuerst rechts unten auf das Safari-Symbol tippen).
                </li>
                <li>
                  Tippe unten in der Leiste auf das Symbol{' '}
                  <span className="inline-flex items-center gap-1 font-medium text-zinc-900">
                    <Share className="w-3.5 h-3.5" /> Teilen
                  </span>
                  .
                </li>
                <li>
                  Scrolle etwas nach unten und tippe auf <strong>„Zum Home-Bildschirm“</strong>.
                </li>
              </ol>
            ) : (
              <div className="space-y-4 text-sm text-zinc-700 leading-relaxed">
                <p>
                  Öffne den direkten App-Link im Browser auf deinem Smartphone, um das App-Symbol
                  auf deinen Startbildschirm zu legen:
                </p>
                <div className="border-t border-zinc-200 pt-3">
                  <p className="text-xs font-medium text-zinc-900 mb-1">Android (Chrome)</p>
                  <p className="text-xs text-zinc-600">
                    Falls sich die Seite in WhatsApp oder AI Studio öffnet, zuerst im eigenen
                    Chrome-Tab öffnen. Danach über das Drei-Punkte-Menü{' '}
                    <strong>„App installieren“</strong> oder{' '}
                    <strong>„Zum Startbildschirm hinzufügen“</strong> wählen.
                  </p>
                </div>
                <div className="border-t border-zinc-200 pt-3">
                  <p className="text-xs font-medium text-zinc-900 mb-1">iPhone &amp; iPad (Safari)</p>
                  <p className="text-xs text-zinc-600">
                    In Safari öffnen, unten auf <strong>Teilen</strong> tippen und{' '}
                    <strong>„Zum Home-Bildschirm“</strong> wählen.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full py-2.5 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors"
            >
              Verstanden
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function AppInstallAndShareSection() {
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
    ? `https://wa.me/?text=${encodeURIComponent(
        `Hier ist die Hochzeitsapp von Tereza & Markus (27.–28.08.2027 auf dem Mairhof in Schluderns) – direkt im Browser öffnen & aufs Handy speichern: ${shareUrl}`,
      )}`
    : '';

  return (
    <section id="handy-app" className="py-12 border-b border-zinc-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="bg-[#FAFAF8] border border-zinc-200 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-zinc-500 tracking-wide">
              <Smartphone className="w-3.5 h-3.5 text-[#244033]" />
              <span>Für Smartphone &amp; unterwegs · Offline-fähig</span>
            </div>
            <h2 className="font-serif text-2xl lg:text-3xl font-medium text-zinc-900">
              Unsere Hochzeitsapp für euer Handy
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              {isInstalled
                ? 'Du nutzt bereits die installierte App-Version. Kopiere den Link hier, um ihn direkt an Familie und Gäste per WhatsApp weiterzuleiten.'
                : 'Speichert euch die Einladung mit Programm, Adresse, Fotos und Musikwünschen als App direkt auf dem Startbildschirm — oder teilt den öffentlichen App-Link per WhatsApp.'}
            </p>
            {isEmbeddedIframe && (
              <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 px-3 py-2 mt-2 leading-relaxed">
                Wichtig für Chrome-Installation: Öffnet die App vor der Installation über den
                Button im <strong>eigenen Browser-Tab</strong> (außerhalb von AI Studio), damit auf
                dem Startbildschirm unsere Hochzeitsapp und nicht AI Studio installiert wird.
              </p>
            )}
            {isDevPreview ? (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 mt-2 leading-relaxed">
                Hinweis für den Versand per WhatsApp: Diese Bearbeitungs-Vorschau ist nur für euch
                sichtbar. Öffnet eure veröffentlichte <strong>GitHub-Pages-Adresse</strong>{' '}
                (github.io), um den fertigen WhatsApp- &amp; App-Link direkt an alle Gäste zu
                verschicken.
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
                  <span>Per WhatsApp teilen</span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyAppLink()}
                  className="inline-flex items-center gap-2 px-5 py-3 border border-zinc-300 bg-white text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#244033]" />
                      <span>App-Link kopiert</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>App-Link kopieren</span>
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
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-300" />
      <span>Offline-Modus · Gespeicherte Infos verfügbar</span>
    </div>
  );
}
