import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../lib/i18n';
import { LanguageSwitcher } from './LanguageSwitcher';
import { PWAInstallButton } from './PWAInstallBanner';

interface HeaderProps {
  coupleNames: string;
  activeSection: 'guest' | 'planner';
  onSelectMode: (mode: 'guest' | 'planner', targetId?: string) => void;
}

export function Header({ coupleNames, activeSection, onSelectMode }: HeaderProps) {
  const { copy } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (mode: 'guest' | 'planner', targetId?: string) => {
    setMobileOpen(false);
    onSelectMode(mode, targetId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF8]/95 backdrop-blur-sm border-b border-zinc-200">
      <div className="max-w-[1200px] mx-auto px-6 h-[68px] flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('guest', 'top');
          }}
          className="font-serif text-xl sm:text-2xl font-medium tracking-tight text-zinc-900 whitespace-nowrap shrink-0"
        >
          {coupleNames}
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label={copy.header.navAria}
          className="hidden lg:flex items-center gap-6 text-sm text-zinc-600"
        >
          <a
            href="#geschichte"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('guest', 'geschichte');
            }}
            className="hover:text-zinc-900 underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
          >
            {copy.header.invitation}
          </a>
          <a
            href="#tagesablauf"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('guest', 'tagesablauf');
            }}
            className="hover:text-zinc-900 underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
          >
            {copy.header.schedule}
          </a>
          <a
            href="#location"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('guest', 'location');
            }}
            className="hover:text-zinc-900 underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
          >
            {copy.header.location}
          </a>
          <a
            href="#fotos"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('guest', 'fotos');
            }}
            className="hover:text-zinc-900 underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
          >
            {copy.header.photos}
          </a>
          <button
            type="button"
            onClick={() => handleNavClick('planner')}
            className={`underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 ${
              activeSection === 'planner'
                ? 'text-[#244033] font-medium underline'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            {copy.header.couple}
          </button>
        </nav>

        {/* Zone 3: Language switcher + 1 primary CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="hidden sm:block">
            <LanguageSwitcher variant="header" />
          </div>
          <button
            type="button"
            onClick={() => handleNavClick('guest', 'rsvp')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 bg-[#244033] text-white text-xs font-medium tracking-wide hover:bg-[#1a3026] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#244033]"
          >
            {copy.header.rsvpNow}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? copy.header.closeMenu : copy.header.openMenu}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 border border-zinc-200 text-zinc-800 hover:bg-zinc-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-zinc-200 bg-[#FAFAF8] px-6 py-4 space-y-1">
          <div className="pb-3 border-b border-zinc-100">
            <LanguageSwitcher variant="mobile" />
          </div>
          <a
            href="#geschichte"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('guest', 'geschichte');
            }}
            className="block py-2.5 text-sm text-zinc-800 border-b border-zinc-100"
          >
            {copy.header.invitation}
          </a>
          <a
            href="#tagesablauf"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('guest', 'tagesablauf');
            }}
            className="block py-2.5 text-sm text-zinc-800 border-b border-zinc-100"
          >
            {copy.header.schedule}
          </a>
          <a
            href="#location"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('guest', 'location');
            }}
            className="block py-2.5 text-sm text-zinc-800 border-b border-zinc-100"
          >
            {copy.header.location}
          </a>
          <a
            href="#fotos"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('guest', 'fotos');
            }}
            className="block py-2.5 text-sm text-zinc-800 border-b border-zinc-100"
          >
            {copy.header.photosUpload}
          </a>
          <a
            href="#musikwuensche"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('guest', 'musikwuensche');
            }}
            className="block py-2.5 text-sm text-zinc-800 border-b border-zinc-100"
          >
            {copy.header.musicWishes}
          </a>
          <a
            href="#gaestebuch"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('guest', 'gaestebuch');
            }}
            className="block py-2.5 text-sm text-zinc-800 border-b border-zinc-100"
          >
            {copy.header.guestbook}
          </a>
          <button
            type="button"
            onClick={() => handleNavClick('planner')}
            className="w-full text-left py-2.5 text-sm text-zinc-800 border-b border-zinc-100"
          >
            {copy.header.coupleArea}
          </button>
          <div className="pt-3 space-y-2">
            <button
              type="button"
              onClick={() => handleNavClick('guest', 'rsvp')}
              className="w-full py-3 bg-[#244033] text-white text-sm font-medium text-center"
            >
              {copy.header.rsvpNow}
            </button>
            <PWAInstallButton variant="mobile" />
          </div>
        </div>
      )}
    </header>
  );
}
