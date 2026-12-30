import { ArrowRight, Lock } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../lib/i18n';
import { LanguageSwitcher } from './LanguageSwitcher';
import { PWAInstallButton } from './PWAInstallBanner';

interface PasswordGateProps {
  coupleNames: string;
  onUnlock: () => void;
}

const INVITE_PASSWORD = 'tmwedding';

export function PasswordGate({ coupleNames, onUnlock }: PasswordGateProps) {
  const { copy } = useLanguage();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim().toLowerCase() === INVITE_PASSWORD) {
      setError(null);
      onUnlock();
      return;
    }
    setError(copy.passwordGate.wrongPassword);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-zinc-900 flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-white border border-zinc-200 p-8 sm:p-10 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2 text-xs text-zinc-500 tracking-wide">
            <Lock className="w-3.5 h-3.5 text-[#244033]" />
            <span>{copy.passwordGate.eyebrow}</span>
          </div>
          <LanguageSwitcher variant="gate" />
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-zinc-900 leading-tight mb-3">
          {coupleNames}
        </h1>
        <p className="text-sm text-zinc-600 leading-relaxed mb-7">{copy.passwordGate.subtitle}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="invite-password"
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              {copy.passwordGate.passwordLabel}
            </label>
            <input
              id="invite-password"
              type="password"
              required
              autoFocus
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder={copy.passwordGate.passwordPlaceholder}
              className="w-full px-3.5 py-2.5 border border-zinc-300 bg-white text-sm text-zinc-900 focus:outline-none focus:border-[#244033]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#244033] text-white text-xs font-medium hover:bg-[#1a3026] transition-colors"
          >
            <span>{copy.passwordGate.unlockCta}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-zinc-200 space-y-3">
          <p className="text-xs text-zinc-500 leading-relaxed">{copy.passwordGate.tip}</p>
          <PWAInstallButton variant="inline" />
        </div>
      </div>
    </div>
  );
}
