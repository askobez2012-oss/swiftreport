import { useEffect, useState, type FormEvent, type RefObject } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { SERVICE_MODULES } from '../data/landingData';
import { usePreferences } from '../preferences';

interface ContactSectionProps {
  selectedService: string;
  prefilledMessage: string;
  nameInputRef: RefObject<HTMLInputElement | null>;
}

interface SubmissionReceipt {
  requestId: string;
  service: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection({
  selectedService,
  prefilledMessage,
  nameInputRef,
}: ContactSectionProps) {
  const { t } = usePreferences();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState(SERVICE_MODULES[0].title);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  useEffect(() => {
    if (selectedService) {
      setService(selectedService);
      setReceipt(null);
    }
  }, [selectedService]);

  useEffect(() => {
    if (prefilledMessage) {
      setMessage(prefilledMessage);
      setReceipt(null);
    }
  }, [prefilledMessage]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedCompany = company.trim();

    if (trimmedName.length < 2) {
      setErrorMessage(t('Вкажіть ваше імʼя та прізвище (мінімум 2 символи).'));
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMessage(t('Перевірте коректність робочої електронної пошти.'));
      return;
    }

    if (trimmedCompany.length < 2) {
      setErrorMessage(t('Вкажіть назву вашої компанії.'));
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          company: trimmedCompany,
          service,
          message: message.trim(),
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        requestId?: string;
        service?: string;
        error?: string;
      };

      if (!response.ok || !payload.ok || !payload.requestId) {
        setErrorMessage(payload.error || t('Не вдалося надіслати заявку. Спробуйте ще раз.'));
        return;
      }

      setReceipt({
        requestId: payload.requestId,
        service: payload.service || service,
      });
      setName('');
      setEmail('');
      setCompany('');
      setMessage('');
    } catch {
      setErrorMessage(t('Помилка зʼєднання із сервером. Перевірте мережу та повторіть спробу.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="mx-auto max-w-[1200px] px-6 py-20 lg:py-28">
      <div className="grid grid-cols-1 gap-12 border-t border-white/[0.08] pt-16 lg:grid-cols-12">
        {/* Left: Onboarding Steps */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="text-xs font-medium text-sky-200">{t('Форма звʼязку')}</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F4F5F7] text-balance md:text-4xl">
              {t('Запустіть тестовий звіт на ваших даних')}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#B4BAC5]">
              {t('Залиште контакти — наш фінансовий архітектор звʼяжеться протягом 2 робочих годин та допоможе налаштувати перший автоматичний звіт.')}
            </p>

            <div className="mt-8 space-y-5 border-t border-white/[0.08] pt-6">
              <div>
                <h3 className="text-sm font-semibold text-[#F4F5F7]">
                  <span className="mr-2 font-mono text-amber-300">01.</span>
                  {t('Аудит джерел даних (20 хв)')}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                  {t('Визначаємо структуру ваших ERP, CRM та таблиць, фіксуємо потрібні KPI.')}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#F4F5F7]">
                  <span className="mr-2 font-mono text-amber-300">02.</span>
                  {t('Підключення захищених конекторів')}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                  {t('Налаштовуємо читання даних без втручання у роботу вашої основної облікової бази.')}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#F4F5F7]">
                  <span className="mr-2 font-mono text-amber-300">03.</span>
                  {t('Готовий звіт за 5 хвилин')}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9CA3AF]">
                  {t('Перевіряєте точність звірки на реальних цифрах та отримуєте графік оновлень.')}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-white/[0.08] pt-6 text-xs text-[#9CA3AF]">
            <p>
              {t('Пряма лінія відділу впровадження:')}{' '}
              <a
                href="mailto:hello@swiftreport.com"
                className="font-medium text-[#E5E7EB] hover:text-amber-300"
              >
                hello@swiftreport.com
              </a>
            </p>
            <p className="mt-1 font-mono tabular-nums">{t('Пн–Пт, 09:00–18:00 (EET) · +380 (44) 390-45-12')}</p>
          </div>
        </div>

        {/* Right: Validated Lead Form */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-white/[0.08] bg-[#111318] p-6 lg:p-8">
            {receipt ? (
              <div role="status" className="space-y-4 py-6">
                <div className="flex items-center gap-3 text-emerald-200">
                  <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-xl font-semibold text-[#F4F5F7]">
                    {t('Заявку успішно зареєстровано')}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-[#B4BAC5]">
                  {t('Номер звернення:')}{' '}
                  <span className="font-mono font-semibold text-amber-300">
                    {receipt.requestId}
                  </span>{' '}
                  {t('Обраний напрямок:')} <span className="text-[#F4F5F7]">{t(receipt.service)}</span>.
                </p>
                <p className="text-xs text-[#9CA3AF]">
                  {t('Ваш запит зареєстровано. Наша команда зв’яжеться з вами за вказаними контактами для узгодження наступних кроків.')}
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-[#F4F5F7] transition-colors hover:border-amber-400 hover:text-amber-300 cursor-pointer"
                  >
                    {t('Надіслати ще один запит')}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#D1D5DB]"
                    >
                      {t('Імʼя та прізвище *')}
                    </label>
                    <input
                      ref={nameInputRef}
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('Марія Коваленко')}
                      className="mt-2 w-full rounded-lg border border-white/10 bg-[#090A0D] px-4 py-2.5 text-sm text-[#F4F5F7] placeholder:text-[#6B7280] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#D1D5DB]"
                    >
                      {t('Робочий email *')}
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="m.kovalenko@company.ua"
                      className="mt-2 w-full rounded-lg border border-white/10 bg-[#090A0D] px-4 py-2.5 text-sm text-[#F4F5F7] placeholder:text-[#6B7280] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-xs font-medium text-[#D1D5DB]"
                    >
                      {t('Компанія *')}
                    </label>
                    <input
                      id="contact-company"
                      name="company"
                      type="text"
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder={t('ТОВ «АгроЛогістик»')}
                      className="mt-2 w-full rounded-lg border border-white/10 bg-[#090A0D] px-4 py-2.5 text-sm text-[#F4F5F7] placeholder:text-[#6B7280] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-service"
                      className="block text-xs font-medium text-[#D1D5DB]"
                    >
                      {t('Модуль звітності')}
                    </label>
                    <select
                      id="contact-service"
                      name="service"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-white/10 bg-[#090A0D] px-4 py-2.5 text-sm text-[#F4F5F7] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                    >
                      {SERVICE_MODULES.map((mod) => (
                        <option key={mod.id} value={mod.title}>
                          {mod.title}
                        </option>
                      ))}
                      <option value="Комплексний пілот SwiftReport">
                        {t('Комплексний пілот SwiftReport')}
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#D1D5DB]"
                  >
                    {t('Які облікові системи ви використовуєте (необовʼязково)')}
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t('Наприклад: BAS Бухгалтерія, HubSpot CRM, 4 банківські рахунки, щотижневий звіт Cash Flow.')}
                    className="mt-2 w-full rounded-lg border border-white/10 bg-[#090A0D] px-4 py-2.5 text-sm text-[#F4F5F7] placeholder:text-[#6B7280] focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-red-400/30 bg-red-950/30 px-4 py-3 text-xs text-red-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <p className="text-xs text-[#9CA3AF]">
                    {t('Надсилаючи форму, ви погоджуєтесь з умовами конфіденційності даних.')}
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-amber-400 px-6 py-2.5 text-sm font-semibold text-[#090A0D] transition-colors duration-150 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-70 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                  >
                    {isSubmitting && (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    )}
                    <span>{isSubmitting ? t('Надсилаємо...') : t('Надіслати заявку на демо')}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
