import { useLanguage } from '../lib/i18n';
import { LANGUAGES } from '../lib/translations';

interface LanguageSwitcherProps {
  variant?: 'header' | 'gate' | 'mobile';
}

export function LanguageSwitcher({ variant = 'header' }: LanguageSwitcherProps) {
  const { language, setLanguage, copy } = useLanguage();

  if (variant === 'mobile') {
    return (
      <div
        role="group"
        aria-label={copy.langSwitcherAria}
        className="grid grid-cols-4 border border-zinc-200 bg-white"
      >
        {LANGUAGES.map((lang, idx) => {
          const active = language === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => setLanguage(lang.code)}
              aria-pressed={active}
              title={lang.label}
              className={`py-2 text-xs font-medium tracking-wide transition-colors ${
                idx > 0 ? 'border-l border-zinc-200' : ''
              } ${
                active
                  ? 'bg-[#244033] text-white'
                  : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
              }`}
            >
              {lang.short}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={copy.langSwitcherAria}
      className={`inline-flex items-center border border-zinc-200 bg-white shrink-0 ${
        variant === 'gate' ? 'self-end' : ''
      }`}
    >
      {LANGUAGES.map((lang, idx) => {
        const active = language === lang.code;
        return (
          <button
            key={lang.code}
            type="button"
            onClick={() => setLanguage(lang.code)}
            aria-pressed={active}
            title={lang.label}
            className={`px-2 py-1.5 text-[11px] font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 ${
              idx > 0 ? 'border-l border-zinc-200' : ''
            } ${
              active
                ? 'bg-[#244033] text-white'
                : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
            }`}
          >
            {lang.short}
          </button>
        );
      })}
    </div>
  );
}
