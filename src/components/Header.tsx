import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X, LogIn, LogOut } from "lucide-react";
import { NAV_LINKS } from "../data/landingData";
import { usePreferences } from "../preferences";
import { useAuth } from "../auth";

interface HeaderProps {
  onRequestDemo: () => void;
  onOpenAuth: () => void;
  onOpenAccount: () => void;
}

export function Header({ onRequestDemo, onOpenAuth, onOpenAccount }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("");
  const { theme, language, setTheme, setLanguage, t } = usePreferences();
  const { user, logout } = useAuth();
  const en = language === "en";
  const close = () => setMobileMenuOpen(false);
  const demo = () => { close(); onRequestDemo(); };
  const auth = () => { close(); onOpenAuth(); };
  const account = () => { close(); onOpenAccount(); };

  useEffect(() => {
    const sections = NAV_LINKS.map((item) => document.querySelector(item.href)).filter((item): item is Element => Boolean(item));
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      const active = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (active?.target.id) setActiveHref("#" + active.target.id);
    }, { rootMargin: "-22% 0px -65% 0px", threshold: [0, .1, .25, .5] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const controls = (
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={() => setLanguage(language === "uk" ? "en" : "uk")} aria-label={language === "uk" ? "Switch language to English" : "Перемкнути мову на українську"} className="min-h-9 rounded-lg border border-line/80 px-2.5 text-[11px] font-bold text-primary transition-colors hover:bg-surface-alt">{language.toUpperCase()}</button>
      <button type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line/80 text-primary transition-colors hover:bg-surface-alt">
        {theme === "light" ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );

  const userActions = (
    <div className="flex shrink-0 items-center gap-1.5">
      {user ? <>
        <button type="button" onClick={account} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-line/80 px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-surface-alt" aria-label={en ? "Open account" : "Відкрити кабінет"}>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-action text-[10px] text-action-contrast">{user.name.slice(0, 1).toUpperCase()}</span>
          <span className="hidden max-w-24 truncate 2xl:inline">{user.name}</span><span>{en ? "Account" : "Кабінет"}</span>
        </button>
        <button type="button" onClick={logout} aria-label={en ? "Sign out" : "Вийти"} title={en ? "Sign out" : "Вийти"} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line/80 text-primary transition-colors hover:bg-surface-alt"><LogOut size={15} /></button>
      </> : <button type="button" onClick={auth} className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-line/80 px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-surface-alt"><LogIn size={14} />{en ? "Sign in" : "Увійти"}</button>}
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-surface/75 text-primary shadow-[0_4px_24px_rgb(15_23_42/.04)] backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <a href="#top" className="shrink-0 font-display text-lg font-extrabold tracking-tight text-primary">SwiftReport</a>
        <nav aria-label={t("Головна навігація")} className="hidden min-w-0 items-center gap-2 text-[12px] font-medium text-secondary min-[1180px]:flex xl:gap-3 2xl:gap-4 2xl:text-[13px]">
          {NAV_LINKS.map((item) => <a key={item.href} href={item.href} aria-current={activeHref === item.href ? "location" : undefined} className={"whitespace-nowrap rounded-md px-1 py-2 transition-colors hover:text-accent " + (activeHref === item.href ? "font-bold text-accent" : "")}>{t(item.label)}</a>)}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="hidden sm:block">{controls}</div>
          <div className="hidden sm:block">{userActions}</div>
          <button type="button" onClick={demo} className="hidden min-h-9 whitespace-nowrap rounded-lg bg-action px-3 py-2 text-xs font-semibold text-action-contrast transition-colors hover:opacity-90 sm:inline-flex">{t("Замовити демо")}</button>
          <button type="button" aria-expanded={mobileMenuOpen} aria-controls="mobile-nav-drawer" aria-label={mobileMenuOpen ? t("Закрити меню") : t("Відкрити меню")} onClick={() => setMobileMenuOpen((value) => !value)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-primary min-[1180px]:hidden">
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {mobileMenuOpen && <div id="mobile-nav-drawer" className="border-t border-line bg-surface/95 px-4 py-4 backdrop-blur-xl sm:px-6 min-[1180px]:hidden">
        <nav aria-label={t("Мобільна навігація")} className="mx-auto flex max-w-7xl flex-col gap-1">
          {NAV_LINKS.map((item) => <a key={item.href} href={item.href} onClick={close} aria-current={activeHref === item.href ? "location" : undefined} className={"rounded-lg px-3 py-3 text-sm font-medium transition-colors hover:bg-surface-alt " + (activeHref === item.href ? "text-accent" : "text-primary")}>{t(item.label)}</a>)}
          <div className="flex items-center justify-between gap-3 px-3 py-2"><div className="sm:hidden">{controls}</div>{userActions}</div>
          <button type="button" onClick={demo} className="mt-2 min-h-11 w-full rounded-lg bg-action px-4 py-3 text-sm font-semibold text-action-contrast">{t("Замовити демо")}</button>
        </nav>
      </div>}
    </header>
  );
}
