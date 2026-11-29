import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { KyivOfficeMap } from './KyivOfficeMap';
import { ResilientImage } from './ResilientImage';

const PRINCIPLES = [
  {
    index: '01.',
    title: 'Єдине джерело правди без ручного зведення',
    description:
      'Платформа забирає первинні дані напряму з API облікових систем та банків, виключаючи помилки копіювання та зламані формули в Excel.',
  },
  {
    index: '02.',
    title: 'Деталізація кожної цифри до первинної проводки',
    description:
      'Фінансовий директор може за один клік перевірити, з яких рахунків, договорів або філій сформований підсумковий рядок у звіті.',
  },
  {
    index: '03.',
    title: 'Ізольована хмарна архітектура європейського рівня',
    description:
      'Дані шифруються протоколом TLS 1.3 при передачі та AES-256 при зберіганні на серверах у ЄС із розмежуванням прав доступу за ролями.',
  },
];

const KYIV_OFFICE = {
  name: 'Головний офіс SwiftRtport (Київ)',
  address: 'м. Київ, вул. Велика Васильківська, 72, БЦ «Олімпійський», 8 поверх, оф. 814',
  phoneDisplay: '+380 (44) 390-45-12',
  phoneHref: 'tel:+380443904512',
  email: 'hello@swiftrtport.com',
  hours: 'Пн–Пт, 09:00–18:00 (EET)',
  directionsUrl:
    'https://www.google.com/maps/search/?api=1&query=%D0%B2%D1%83%D0%BB%D0%B8%D1%86%D1%8F+%D0%92%D0%B5%D0%BB%D0%B8%D0%BA%D0%B0+%D0%92%D0%B0%D1%81%D0%B8%D0%BB%D1%8C%D0%BA%D1%96%D0%B2%D1%81%D1%8C%D0%BA%D0%B0+72+%D0%9A%D0%B8%D1%97%D0%B2',
};

export function AboutSection() {
  return (
    <section id="about" className="mx-auto max-w-[1200px] px-6 py-20 lg:py-28">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Editorial Office Visual */}
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#111318] lg:aspect-auto lg:h-full lg:min-h-[420px]">
            <ResilientImage
              src="/src/assets/images/about_team_office_1795606277958.jpg"
              alt="Команда інженерів SwiftRtport у київському офісі"
              fallbackLabel="Команда та інженерний центр SwiftRtport"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090A0D]/90 via-[#090A0D]/20 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-xs font-medium text-[#E5E7EB]">
                <span>Інженерна команда у Києві</span>
                <span aria-hidden="true" className="mx-2 text-white/40">
                  ·
                </span>
                <span className="text-sky-200">Хмарні кластери ЄС</span>
              </p>
            </div>
          </div>
        </div>

        {/* Right: Narrative & Principles */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-sky-200">Про нас</p>
            <h2 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight text-[#F4F5F7] text-balance md:text-4xl">
              Ми створили SwiftRtport, щоб фінансові команди аналізували бізнес, а не склеювали файли
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#B4BAC5]">
              Більшість B2B-компаній втрачає від 4 до 8 годин щотижня на ручний експорт виписок,
              уніфікацію валют і перевірку розбіжностей між відділом продажів та бухгалтерією.
              SwiftRtport автоматизує весь цикл підготовки управлінської звітності за 5 хвилин.
            </p>
            <p className="mt-4 text-xs font-medium text-[#9CA3AF]">
              <span>ISO/IEC 27001</span>
              <span aria-hidden="true" className="mx-2 text-white/25">
                ·
              </span>
              <span>SOC 2 Type II</span>
              <span aria-hidden="true" className="mx-2 text-white/25">
                ·
              </span>
              <span>Відповідність GDPR</span>
            </p>
          </div>

          <div className="mt-10 divide-y divide-white/[0.08] border-t border-white/[0.08]">
            {PRINCIPLES.map((item) => (
              <div key={item.index} className="py-5 first:pt-6 last:pb-0">
                <h3 className="font-display text-base font-semibold text-[#F4F5F7]">
                  <span className="mr-2 font-mono text-sm text-amber-300 tabular-nums">
                    {item.index}
                  </span>
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#9CA3AF]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Kyiv Office Contact Info & Interactive Google Map */}
      <div
        id="find-us"
        className="mt-16 scroll-mt-24 grid grid-cols-1 gap-8 border-t border-white/[0.08] pt-14 lg:grid-cols-12 lg:items-stretch"
      >
        <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111318] p-6 lg:col-span-5 lg:p-8">
          <div>
            <p className="text-xs font-medium text-sky-200">Як нас знайти</p>
            <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-[#F4F5F7] md:text-2xl">
              {KYIV_OFFICE.name}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
              Зустрічі з фінансовими командами та технічні консультації проходять за попереднім
              записом.
            </p>

            <dl className="mt-6 space-y-4 border-t border-white/[0.08] pt-6 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-[#9CA3AF]">Адреса в Києві</dt>
                  <dd className="mt-0.5 text-[#F4F5F7]">{KYIV_OFFICE.address}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-sky-200" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-[#9CA3AF]">Номер телефону</dt>
                  <dd className="mt-0.5 font-mono tabular-nums">
                    <a
                      href={KYIV_OFFICE.phoneHref}
                      className="text-[#F4F5F7] transition-colors hover:text-amber-300"
                    >
                      {KYIV_OFFICE.phoneDisplay}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-200" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-medium text-[#9CA3AF]">Електронна пошта</dt>
                  <dd className="mt-0.5">
                    <a
                      href={`mailto:${KYIV_OFFICE.email}`}
                      className="text-[#F4F5F7] transition-colors hover:text-amber-300"
                    >
                      {KYIV_OFFICE.email}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
            <span className="text-xs text-[#9CA3AF]">{KYIV_OFFICE.hours}</span>
            <a
              href={KYIV_OFFICE.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-[#F4F5F7] transition-colors duration-150 hover:border-amber-400 hover:text-amber-300 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <span>Прокласти маршрут</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111318] lg:col-span-7">
          <KyivOfficeMap
            officeName={KYIV_OFFICE.name}
            officeAddress={KYIV_OFFICE.address}
            officePhone={KYIV_OFFICE.phoneDisplay}
            officeEmail={KYIV_OFFICE.email}
          />
        </div>
      </div>
    </section>
  );
}
