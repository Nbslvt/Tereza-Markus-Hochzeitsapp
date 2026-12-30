import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../lib/i18n';
import { getLocalizedConfigField } from '../lib/translations';
import { COUPLE_IMAGES, type WeddingConfig } from '../types/wedding';
import { PWAInstallButton } from './PWAInstallBanner';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  config: WeddingConfig;
  onJumpTo: (id: string) => void;
}

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  isPast: boolean;
}

function computeCountdown(isoDate: string): CountdownParts {
  const target = new Date(isoDate).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, isPast: false };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  return { days, hours, minutes, isPast: false };
}

function formatLocalizedDate(isoDate: string, locale: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '28. August 2027';
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function formatLocalizedTime(isoDate: string, locale: string, hourSuffix: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return `14:30${hourSuffix}`;
  return (
    new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date) + hourSuffix
  );
}

export function HeroSection({ config, onJumpTo }: HeroSectionProps) {
  const { language, locale, copy } = useLanguage();
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    computeCountdown(config.weddingDateIso),
  );

  useEffect(() => {
    setCountdown(computeCountdown(config.weddingDateIso));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(config.weddingDateIso));
    }, 30000);
    return () => window.clearInterval(timer);
  }, [config.weddingDateIso]);

  const formattedDate = formatLocalizedDate(config.weddingDateIso, locale);
  const formattedTime = formatLocalizedTime(
    config.weddingDateIso,
    locale,
    copy.hero.hourSuffix,
  );
  const venueCity = getLocalizedConfigField('venueCity', config, language, copy);
  const dressCode = getLocalizedConfigField('dressCode', config, language, copy);
  const rsvpDeadline = getLocalizedConfigField('rsvpDeadline', config, language, copy);

  const deadlineDisplay =
    language === 'de'
      ? /vorzugsweise/i.test(rsvpDeadline)
        ? rsvpDeadline
        : `vorzugsweise bis ${rsvpDeadline}`
      : rsvpDeadline;

  return (
    <section id="top" className="border-b border-zinc-200 bg-[#FAFAF8]">
      <div className="max-w-[1200px] mx-auto px-6 pt-12 pb-10 lg:pt-16 lg:pb-14">
        {/* Dominant 2-column Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col justify-between py-2 gap-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 tracking-wide mb-6">
                <span>{formattedDate}</span>
                <span aria-hidden="true">·</span>
                <span>{config.venueName}</span>
                <span aria-hidden="true">·</span>
                <span>{venueCity}</span>
              </div>

              <h1 className="font-serif text-[clamp(2.75rem,4.8vw,4.25rem)] leading-[1.06] font-medium tracking-tight text-zinc-900 mb-6">
                {config.coupleNames} {copy.hero.headlineSuffix}
              </h1>

              <p className="text-base text-zinc-600 leading-relaxed max-w-[44ch] mb-8">
                {config.coupleNames} {copy.hero.intro}
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onJumpTo('rsvp')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#244033] text-white text-sm font-medium hover:bg-[#1a3026] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244033]"
                >
                  <span>{copy.hero.rsvpCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#fotos"
                  onClick={(e) => {
                    e.preventDefault();
                    onJumpTo('fotos');
                  }}
                  className="px-4 py-3 text-sm font-medium text-zinc-700 hover:text-zinc-900 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  {copy.hero.photosCta}
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-zinc-500">
                  {copy.hero.rsvpDeadlinePrefix} {deadlineDisplay}
                </p>
                <PWAInstallButton variant="inline" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <div className="relative aspect-[4/5] w-full max-w-[520px] lg:ml-auto overflow-hidden border border-zinc-200 bg-zinc-100">
              <ResilientImage
                src={COUPLE_IMAGES.couplePortraitLaughing}
                alt={`${config.coupleNames} — ${copy.hero.photoAlt}`}
                className="w-full h-full object-cover object-[50%_38%]"
                fallbackTitle={config.coupleNames}
              />
            </div>
            <p className="mt-2.5 text-xs font-serif italic text-zinc-500 lg:text-right">
              {config.coupleNames} — {copy.hero.photoCaptionSuffix} {config.venueName}
            </p>
          </div>
        </div>

        {/* Full-Width 4-Column Operational Facts & Live Countdown Strip */}
        <div className="mt-12 pt-8 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="text-xs text-zinc-500 mb-1.5">{copy.hero.countdownLabel}</p>
            {countdown.isPast ? (
              <p className="font-serif text-2xl font-medium text-zinc-900">{copy.hero.ourBigDay}</p>
            ) : (
              <p className="font-serif text-2xl font-medium text-zinc-900 tabular-nums">
                {countdown.days} {copy.hero.daysShort} · {String(countdown.hours).padStart(2, '0')}{' '}
                {copy.hero.hoursShort} · {String(countdown.minutes).padStart(2, '0')}{' '}
                {copy.hero.minutesShort}
              </p>
            )}
          </div>

          <div>
            <p className="text-xs text-zinc-500 mb-1.5">{copy.hero.fridayLabel}</p>
            <p className="font-serif text-2xl font-medium text-zinc-900 tabular-nums">
              {copy.hero.fridayTime}
            </p>
            <p className="text-xs text-zinc-600 mt-0.5">{copy.hero.fridaySub}</p>
          </div>

          <div>
            <p className="text-xs text-zinc-500 mb-1.5">{copy.hero.saturdayLabel}</p>
            <p className="font-serif text-2xl font-medium text-zinc-900 tabular-nums">
              10:00 · {formattedTime}
            </p>
            <p className="text-xs text-zinc-600 mt-0.5">{copy.hero.saturdaySub}</p>
          </div>

          <div>
            <p className="text-xs text-zinc-500 mb-1.5">{copy.hero.dressCodeLabel}</p>
            <p className="font-serif text-xl font-medium text-zinc-900 leading-snug">
              {dressCode}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
