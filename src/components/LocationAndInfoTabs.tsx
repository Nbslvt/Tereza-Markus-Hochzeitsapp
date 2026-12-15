import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import type { WeddingConfig } from '../types/wedding';

type InfoTab = 'venue' | 'travel' | 'hotels' | 'registry';

interface LocationAndInfoTabsProps {
  config: WeddingConfig;
}

export function LocationAndInfoTabs({ config }: LocationAndInfoTabsProps) {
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

  return (
    <section id="location" className="py-16 lg:py-24 border-b border-zinc-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs text-zinc-500 tracking-wide mb-3">
              Praktische Hinweise · Gästeinfo
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl font-medium text-zinc-900">
              Location, Anreise &amp; Übernachtung
            </h2>
          </div>

          {/* Interactive Tab Bar */}
          <div
            role="tablist"
            aria-label="Details zur Location"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-100 border border-zinc-200"
          >
            {(
              [
                { id: 'venue', label: 'Hof & Garten' },
                { id: 'travel', label: 'Anreise & Parken' },
                { id: 'hotels', label: 'Hotels & Shuttle' },
                { id: 'registry', label: 'Wunschliste' },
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
                  {config.venueName} · {config.venueCity}
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed max-w-[60ch]">
                  Der jahrhundertealte Bergbauernhof in Gschneir auf rund 1.350 m Höhe verbindet
                  die historische Stube aus dem Jahr 1530 mit einem lichtdurchfluteten modernen
                  Wintergarten sowie einer eigenen Kapelle auf der Kapellenwiese — mit freiem
                  Blick auf Ortler und Stilfser Joch. Für die Wiese rund um die Kapelle empfehlen
                  wir bequeme Blockabsätze oder flache Schuhe.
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
                        <span>Kopiert</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Adresse kopieren</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-zinc-200 pt-6 lg:pt-0 lg:pl-10 space-y-4">
                <div>
                  <p className="text-xs text-zinc-500 mb-1">Kapelle &amp; Schlechtwetter-Plan</p>
                  <p className="text-sm text-zinc-700">
                    Bei Bergwetter weichen wir von der Kapellenwiese direkt in den überdachten
                    Wintergarten und die historische Stube aus.
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 mb-1">Abendtemperaturen auf 1.350 m</p>
                  <p className="text-sm text-zinc-700">
                    In Gschneir oberhalb von Schluderns wird es abends angenehm frisch — bitte
                    denkt an eine warme Jacke oder ein Schultertuch für die Sternennacht.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'travel' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <p className="text-xs text-zinc-500 mb-2">Mit dem Auto</p>
                <h3 className="font-serif text-xl font-medium text-zinc-900 mb-2">
                  Über Reschenpass oder Meran
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Anfahrt aus Norden über den Reschenpass (SS40) oder aus Süden über Bozen und
                  Meran (SS38). Direkt an der FlowFarm Mairhof stehen ausreichend kostenfreie
                  Parkplätze zur Verfügung.
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 mb-2">Mit der Bahn</p>
                <h3 className="font-serif text-xl font-medium text-zinc-900 mb-2">
                  Bahnhof Schluderns (Vinschgau)
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Bequeme Anbindung mit der Vinschger Bahn ab Meran bzw. Mals direkt bis zum
                  Bahnhof Schluderns. Von dort sind es nur wenige Gehminuten oder eine kurze Fahrt
                  zum Mairhof.
                </p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 mb-2">Rückfahrt am Abend</p>
                <h3 className="font-serif text-xl font-medium text-zinc-900 mb-2">
                  Heimbring-Shuttle ab 23:00 Uhr
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Ab 23:00 Uhr bis 03:00 Uhr bringt euch unser Fahrdienst sicher zu den
                  Unterkünften in Schluderns, Glurns und Mals.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'hotels' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="border border-zinc-200 bg-white p-6">
                <p className="text-xs text-zinc-500 mb-1">
                  Direkt auf dem Hof · Unter einem Dach
                </p>
                <h3 className="font-serif text-2xl font-medium text-zinc-900 mb-2">
                  Mairhof Suiten · Zirben &amp; Ortler
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed mb-4">
                  Für den engsten Kreis stehen die stilvollen Suiten direkt auf der FlowFarm
                  Mairhof inklusive regionalem Bio-Frühstück zur Verfügung.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs text-zinc-700 font-medium tabular-nums">
                    Stichwort: TEREZA-MARKUS-2027
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('hotel1', 'TEREZA-MARKUS-2027')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-300 text-xs font-medium text-zinc-700 hover:text-zinc-900 whitespace-nowrap"
                  >
                    {copiedKey === 'hotel1' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#244033]" />
                        <span>Kopiert</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Code kopieren</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="border border-zinc-200 bg-white p-6">
                <p className="text-xs text-zinc-500 mb-1">
                  Gschneir &amp; Umgebung · Kurzer Shuttle
                </p>
                <h3 className="font-serif text-2xl font-medium text-zinc-900 mb-2">
                  Pension Ortlerblick &amp; Hotels in Schluderns
                </h3>
                <p className="text-sm text-zinc-600 leading-relaxed mb-4">
                  In unmittelbarer Nachbarschaft sowie in Schluderns, Glurns und Mals gibt es
                  weitere gemütliche Zimmer und Pensionen mit nächtlicher Shuttle-Anbindung.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs text-zinc-700 font-medium tabular-nums">
                    Stichwort: MAIRHOF-2027
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('hotel2', 'MAIRHOF-2027')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-300 text-xs font-medium text-zinc-700 hover:text-zinc-900 whitespace-nowrap"
                  >
                    {copiedKey === 'hotel2' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#244033]" />
                        <span>Kopiert</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Code kopieren</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'registry' && (
            <div className="max-w-2xl space-y-4">
              <h3 className="font-serif text-2xl font-medium text-zinc-900">
                Geschenke &amp; Flitterwochen
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">{config.registryText}</p>
              <p className="text-xs text-zinc-500">
                Für Überraschungen, Programmpunkte oder Fragen wendet euch gerne vorab direkt an
                unsere Trauzeugen oder schreibt uns über das Rückmeldeformular.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
