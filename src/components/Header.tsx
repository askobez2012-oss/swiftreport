import { useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV_LINKS } from "../data/landingData";

interface HeaderProps { onRequestDemo: () => void; }

export function Header({ onRequestDemo }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeMenu = () => setMobileMenuOpen(false);
  const openDemo = () => { closeMenu(); onRequestDemo(); };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a href="#top" className="shrink-0 rounded-sm font-display text-lg font-extrabold tracking-tight text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">SwiftReport</a>
        <nav aria-label="Головна навігація" className="hidden items-center gap-4 text-sm font-medium text-slate-600 lg:flex xl:gap-7">
          {NAV_LINKS.map((link) => <a key={link.href} href={link.href} className="whitespace-nowrap py-2 transition-colors hover:text-sky-700">{link.label}</a>)}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={openDemo} className="hidden min-h-10 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-700 sm:inline-flex">Замовити демо</button>
          <button type="button" aria-expanded={mobileMenuOpen} aria-controls="mobile-nav-drawer" aria-label={mobileMenuOpen ? "Закрити меню" : "Відкрити меню"} onClick={() => setMobileMenuOpen((open) => !open)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-800 transition-colors hover:bg-slate-100 lg:hidden">
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {mobileMenuOpen && (
        <div id="mobile-nav-drawer" className="border-t border-slate-200 bg-white px-4 py-4 sm:px-6 lg:hidden">
          <nav aria-label="Мобільна навігація" className="mx-auto flex max-w-7xl flex-col gap-1">
            {NAV_LINKS.map((link) => <a key={link.href} href={link.href} onClick={closeMenu} className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-sky-700">{link.label}</a>)}
            <button type="button" onClick={openDemo} className="mt-2 min-h-11 w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 sm:hidden">Замовити демо</button>
          </nav>
        </div>
      )}
    </header>
  );
}
