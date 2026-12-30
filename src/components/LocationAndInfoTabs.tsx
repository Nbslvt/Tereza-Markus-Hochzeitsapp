import { Check, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../lib/i18n';
import { getLocalizedConfigField } from '../lib/translations';
import type { WeddingConfig } from '../types/wedding';

type InfoTab = 'venue' | 'travel' | 'hotels' | 'registry';

interface LocationAndInfoTabsProps {
  config: WeddingConfig;
}

export function LocationAndInfoTabs({ config }: LocationAndInfoTabsProps) {
  const { language, copy } = useLanguage();
  const [activeTab, setActiveTab] = useState<InfoTab>('venue');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  const venueCity = getLocalizedConfigField('venueCity', config, language, copy);
  const registryText = getLocalizedConfigField('registryText', config, language, copy);

  return (
    <section id="location" className="py-16 lg:py-24 border-b border-zinc-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs text-zinc-500 tracking-wide mb-3">{copy.location.eyebrow}</p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium text-zinc-900">
              {copy.location.title}
            </h2>
          </div>

          {/* Interactive Tab Bar */}
          <div
            role="tablist"
            aria-label={copy.location.tablistAria}
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-100 border border-zinc-200"
          >
            {(
              [
                { id: 'venue', label: copy.location.tabs.venue },
                { id: 'travel', label: copy.location.tabs.travel },
                { id: 'hotels', label: copy.location.tabs.hotels },
                { id: 'registry', label: copy.location.tabs.registry },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#FAFAF8] border border-zinc-200 p-8 lg:p-10">
          {activeTab === 'venue' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7 space-y-4">
                <h3 className="font-serif text-2xl font-medium text-zinc-900">
                  {config.venueName} · {venueCity}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed max-w-[60ch]">
                  {copy.location.venueDescription}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <span className="text-sm text-zinc-800 font-medium">{config.venueAddress}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('address', config.venueAddress)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-300 bg-white text-xs font-medium text-zinc-700 hover:text-zinc-900 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedKey === 'address' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#244033]" />
                        <span>{copy.common.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copy.location.copyAddress}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-zinc-200 pt-6 lg:pt-0 lg:pl-10 space-y-4">
                <div>
                  <p className="text-xs text-zinc-500 mb-1">{copy.location.badWeatherTitle}</p>
                  <p className="text-sm text-zinc-700">{copy.location.badWeatherText}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 mb-1">{copy.location.tempTitle}</p>
                  <p className="text-sm text-zinc-700">{copy.location.tempText}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'travel' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <p className="text-xs text-zinc-500 mb-2">{copy.location.carEyebrow}</p>
                <h3 className="font-serif text-xl font-medium text-zinc-900 mb-2">
                  {copy.location.carTitle}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{copy.location.carText}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 mb-2">{copy.location.trainEyebrow}</p>
                <h3 className="font-serif text-xl font-medium text-zinc-900 mb-2">
                  {copy.location.trainTitle}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{copy.location.trainText}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 mb-2">{copy.location.returnEyebrow}</p>
                <h3 className="font-serif text-xl font-medium text-zinc-900 mb-2">
                  {copy.location.returnTitle}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{copy.location.returnText}</p>
              </div>
            </div>
          )}

          {activeTab === 'hotels' && (
            <div className="space-y-8">
              <div className="border-b border-zinc-200 pb-6 space-y-2 max-w-3xl">
                <p className="text-sm text-zinc-700 leading-relaxed">{copy.location.hotelsIntro1}</p>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  {copy.location.hotelsIntro2Before}{' '}
                  <span className="font-medium text-zinc-900 tabular-nums">
                    {copy.location.hotelsIntro2Cost}
                  </span>
                  . {copy.location.hotelsIntro2After}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="border border-zinc-200 bg-white p-6 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-zinc-500 mb-1">{copy.location.mairhofMeta}</p>
                    <h3 className="font-serif text-2xl font-medium text-zinc-900 mb-2">
                      Mairhof Suiten · Zirben &amp; Ortler
                    </h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      {copy.location.mairhofDesc}
                    </p>
                  </div>
                  <a
                    href="https://www.mairhof.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#244033] hover:text-[#1a3026] underline underline-offset-4 self-start"
                  >
                    <span>www.mairhof.com</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="border border-zinc-200 bg-white p-6 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-zinc-500 mb-1">{copy.location.ortlerblickMeta}</p>
                    <h3 className="font-serif text-2xl font-medium text-zinc-900 mb-2">
                      Pension Ortlerblick
                    </h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      {copy.location.ortlerblickDesc}
                    </p>
                  </div>
                  <a
                    href="https://www.ortlerblick.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#244033] hover:text-[#1a3026] underline underline-offset-4 self-start"
                  >
                    <span>www.ortlerblick.com</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="border border-zinc-200 bg-white p-6 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-zinc-500 mb-1">{copy.location.palihofMeta}</p>
                    <h3 className="font-serif text-2xl font-medium text-zinc-900 mb-2">Palihof</h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      {copy.location.palihofDesc}
                    </p>
                  </div>
                  <a
                    href="https://www.palihof.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#244033] hover:text-[#1a3026] underline underline-offset-4 self-start"
                  >
                    <span>www.palihof.com</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'registry' && (
            <div className="max-w-2xl space-y-4">
              <h3 className="font-serif text-2xl font-medium text-zinc-900">
                {copy.location.registryTitle}
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">{registryText}</p>
              <p className="text-xs text-zinc-500">{copy.location.registryNote}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
