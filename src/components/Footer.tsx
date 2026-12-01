import { NAV_LINKS } from '../data/landingData'; 
import { usePreferences } from "../preferences";

export function Footer() {
  const { t } = usePreferences();
  return (
    <footer className="border-t border-white/[0.08] bg-[#090A0D]">
      <div className="mx-auto max-w-[1200px] px-6 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#top"
              className="font-display text-lg font-bold tracking-tight text-[#F4F5F7]"
            >
              SwiftReport
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#9CA3AF]">
              {t("{t("B2B-сервіс автоматизованої фінансової та управлінської звітності. Звіт за 5 хвилин замість 5 годин.")}")}
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-[#E5E7EB]">{t("Навігація")}</p>
            <ul className="mt-3 space-y-2 text-sm text-[#9CA3AF]">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="transition-colors hover:text-[#F4F5F7]"
                  >
                    {t(link.label)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-[#E5E7EB]">{t("Контакти")}</p>
            <ul className="mt-3 space-y-2 text-sm text-[#9CA3AF]">
              <li>
                <a
                  href="mailto:hello@swiftrtport.com"
                  className="transition-colors hover:text-[#F4F5F7]"
                >
                  hello@swiftrtport.com
                </a>
              </li>
              <li className="font-mono tabular-nums">
                <a href="tel:+380443904512" className="transition-colors hover:text-[#F4F5F7]">
                  +380 (44) 390-45-12
                </a>
              </li>
              <li>{t("м. Київ, вул. Велика Васильківська, 72")}</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/[0.08] pt-6 text-xs text-[#6B7280] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 SwiftReport. {t("Усі права захищено.")}</p>
          <p>{t("ISO/IEC 27001 · SOC 2 Type II · Шифрування TLS 1.3")}</p>
        </div>
      </div>
    </footer>
  );
}
