import { useEffect, useState } from "react";
import { usePreferences } from "../preferences";
import { getAuthErrorMessage, useAuth, type AuthProviderName, type OAuthProviderName } from "../auth";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Cloud,
  CloudOff,
  FileSpreadsheet,
  Link2,
  LogOut,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { ProviderIcon } from "./ProviderIcon";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const OAUTH_PROVIDERS: { id: OAuthProviderName; label: string }[] = [
  { id: "google", label: "Google" },
  { id: "github", label: "GitHub" },
];

export function AccountPanel({ isOpen, onClose }: Props) {
  const { language } = usePreferences();
  const { user, logout, removeReport, syncStatus, firebaseAvailable, linkProvider } = useAuth();
  const [linking, setLinking] = useState<OAuthProviderName | null>(null);
  const [linkError, setLinkError] = useState("");
  const [linkSuccess, setLinkSuccess] = useState("");

  useEffect(() => {
    setLinkError("");
    setLinkSuccess("");
  }, [isOpen, user?.id]);

  if (!isOpen || !user) return null;

  const en = language === "en";
  const date = (value: string) =>
    new Intl.DateTimeFormat(en ? "en-US" : "uk-UA", { dateStyle: "medium", timeStyle: "short" }).format(
      new Date(value)
    );

  const syncLabel =
    syncStatus === "synced"
      ? en
        ? "Cloud data synchronized"
        : "Дані синхронізовано"
      : syncStatus === "syncing"
        ? en
          ? "Synchronizing…"
          : "Синхронізація…"
        : syncStatus === "error"
          ? en
            ? "Cloud access unavailable — local cache is active"
            : "Немає доступу до хмари — працює локальний кеш"
          : en
            ? "Local storage"
            : "Локальне збереження";

  const SyncIcon = syncStatus === "error" ? CloudOff : syncStatus === "syncing" ? RefreshCw : Cloud;

  const connectedProviders: AuthProviderName[] =
    user.providers && user.providers.length > 0
      ? user.providers
      : user.isGoogle
        ? [user.authProvider === "github" ? "github" : "google"]
        : [];

  const handleLinkProvider = async (provider: OAuthProviderName, label: string) => {
    setLinkError("");
    setLinkSuccess("");
    setLinking(provider);
    try {
      await linkProvider(provider);
      setLinkSuccess(
        en
          ? `${label} sign-in has been linked to your account.`
          : `Вхід через ${label} успішно прив’язано до вашого акаунта.`
      );
    } catch (error) {
      console.warn(`Manual link (${provider}) failed:`, error);
      setLinkError(
        getAuthErrorMessage(
          error,
          en,
          en
            ? `Unable to link ${label}. Please try again.`
            : `Не вдалося прив’язати ${label}. Спробуйте ще раз.`
        )
      );
    } finally {
      setLinking(null);
    }
  };

  const providerDisplayName = (provider: AuthProviderName) => {
    if (provider === "google") return "Google";
    if (provider === "github") return "GitHub";
    return en ? "Email & Password" : "Email і пароль";
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex justify-end bg-slate-950/60"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-title"
        className="h-full w-full max-w-xl overflow-y-auto border-l border-line bg-surface p-5 text-primary shadow-2xl sm:p-7"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">SwiftReport</p>
            <h2 id="account-title" className="mt-1 text-2xl font-bold">
              {en ? "Account" : "Особистий кабінет"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={en ? "Close account" : "Закрити кабінет"}
            className="rounded-lg p-2 hover:bg-surface-alt"
          >
            <X />
          </button>
        </div>

        <div className="mt-7 rounded-2xl border border-line bg-surface-alt p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-action text-lg font-bold text-action-contrast">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-semibold">{user.name}</h3>
              <p className="truncate text-sm text-secondary">{user.email}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-secondary">
            <Building2 size={16} />
            {en ? "Plan" : "Тариф"}: <strong className="text-primary">{user.plan}</strong>
            {connectedProviders.map((provider) => (
              <span
                key={provider}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-medium text-primary"
              >
                <ProviderIcon provider={provider} size={12} />
                {providerDisplayName(provider)}
              </span>
            ))}
          </div>

          <div
            className="mt-4 flex items-start gap-2 rounded-lg border border-line bg-surface px-3 py-2.5 text-xs"
            role="status"
          >
            <SyncIcon
              size={15}
              className={"mt-0.5 shrink-0 " + (syncStatus === "error" ? "text-red-500" : "text-accent")}
            />
            <span className="min-w-0">
              <strong className="block">{syncLabel}</strong>
              {!firebaseAvailable && (
                <span className="mt-1 block text-muted">
                  {en
                    ? "Add Firebase environment variables to enable Google/GitHub sign-in and cloud sync."
                    : "Додайте змінні Firebase, щоб увімкнути вхід через Google/GitHub і хмарну синхронізацію."}
                </span>
              )}
              {syncStatus === "error" && (
                <span className="mt-1 block text-muted">
                  {en
                    ? "Check Firestore security rules and the Firebase project configuration. Your local data is preserved."
                    : "Перевірте правила доступу Firestore та конфігурацію Firebase. Локальні дані збережено."}
                </span>
              )}
            </span>
          </div>

          {user.isDemo && (
            <p className="mt-3 text-xs text-accent">
              {en
                ? "Demo account — data is stored in this browser only."
                : "Демо-акаунт — дані зберігаються лише в цьому браузері."}
            </p>
          )}
        </div>

        <div className="mt-7">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold">{en ? "Sign-in methods" : "Способи входу"}</h3>
            {user.isGoogle && (
              <span className="text-xs text-muted">
                {en
                  ? `${connectedProviders.length} connected`
                  : `Підключено: ${connectedProviders.length}`}
              </span>
            )}
          </div>

          {user.isGoogle ? (
            <div className="mt-3 space-y-2.5">
              {OAUTH_PROVIDERS.map(({ id, label }) => {
                const isConnected = connectedProviders.includes(id);
                const isBusy = linking === id;
                return (
                  <div
                    key={id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-alt/50 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-primary">
                        <ProviderIcon provider={id} size={18} />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-primary">{label}</p>
                        <p className="text-xs text-secondary">
                          {isConnected
                            ? en
                              ? "Connected to this account"
                              : "Підключено до цього акаунта"
                            : en
                              ? "Not linked yet"
                              : "Ще не прив’язано"}
                        </p>
                      </div>
                    </div>

                    {isConnected ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-positive">
                        <CheckCircle2 size={14} aria-hidden="true" />
                        {en ? "Connected" : "Підключено"}
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!firebaseAvailable || linking !== null}
                        onClick={() => void handleLinkProvider(id, label)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-action px-3 py-1.5 text-xs font-semibold text-action-contrast transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Link2 size={14} aria-hidden="true" />
                        {isBusy
                          ? en
                            ? "Linking…"
                            : "Підключення…"
                          : en
                            ? `Link ${label}`
                            : `Прив’язати ${label}`}
                      </button>
                    )}
                  </div>
                );
              })}

              {connectedProviders.includes("password") && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-alt/50 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-primary">
                      <ProviderIcon provider="password" size={16} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-primary">
                        {en ? "Email & Password" : "Email і пароль"}
                      </p>
                      <p className="text-xs text-secondary">
                        {en ? "Connected to this account" : "Підключено до цього акаунта"}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-positive">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    {en ? "Connected" : "Підключено"}
                  </span>
                </div>
              )}

              {linkSuccess && (
                <p
                  role="status"
                  className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-positive"
                >
                  {linkSuccess}
                </p>
              )}
              {linkError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500"
                >
                  {linkError}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-3 rounded-xl border border-dashed border-line p-4 text-xs text-muted">
              {en
                ? "Google / GitHub provider linking is available when signed in with a Firebase cloud account."
                : "Прив’язка провайдерів Google / GitHub доступна для акаунтів, авторизованих через Firebase."}
            </p>
          )}
        </div>

        <div className="mt-7">
          <h3 className="font-semibold">{en ? "Calculator settings" : "Налаштування калькулятора"}</h3>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              [en ? "Reports/mo" : "Звітів/міс", user.settings.reports],
              [en ? "Hours/report" : "Годин/звіт", user.settings.hours],
              [en ? "Hourly rate" : "Ціна години", user.settings.hourlyRate + " €"],
            ].map(([label, value]) => (
              <div key={String(label)} className="min-w-0 rounded-xl border border-line p-3">
                <p className="text-xs text-muted">{label}</p>
                <p className="mt-1 break-words font-bold tabular-nums">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-7">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold">{en ? "Saved CSV analyses" : "Збережені CSV-аналізи"}</h3>
            <span className="rounded-full bg-surface-alt px-2.5 py-1 text-xs text-secondary">
              {user.reports.length}/30
            </span>
          </div>
          {user.reports.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-line p-5 text-sm text-muted">
              {en
                ? "Your saved analyses will appear here after you analyze a CSV file."
                : "Тут з’являться результати після аналізу CSV-файлу."}
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {user.reports.slice(0, 30).map((report) => (
                <li key={report.id} className="min-w-0 rounded-xl border border-line p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-semibold">
                        <FileSpreadsheet size={16} className="shrink-0 text-accent" />
                        <span className="break-all">{report.name}</span>
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                        <CalendarDays size={13} />
                        {date(report.createdAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeReport(report.id)}
                      aria-label={(en ? "Delete " : "Видалити ") + report.name}
                      className="shrink-0 rounded-lg p-2 text-muted hover:bg-red-500/10 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <p className="mt-3 text-sm text-secondary">
                    {report.rows} {en ? "rows" : "рядків"} · {report.columns}{" "}
                    {en ? "columns" : "стовпців"} · {en ? "empty" : "порожніх"}: {report.missing} ·{" "}
                    {en ? "duplicates" : "дублікатів"}: {report.duplicates} ·{" "}
                    {en ? "outliers" : "відхилень"}: {report.outliers}
                  </p>
                  <p className="mt-2 text-sm text-secondary">{report.summary}</p>
                  {report.metrics && (
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                      {[
                        [en ? "Sum" : "Сума", report.metrics.sum],
                        [en ? "Average" : "Середнє", report.metrics.average],
                        [en ? "Min" : "Мінімум", report.metrics.min],
                        [en ? "Max" : "Максимум", report.metrics.max],
                      ].map(([label, value]) => (
                        <div key={String(label)} className="min-w-0 rounded-lg bg-surface-alt p-2">
                          <span className="block text-muted">{label}</span>
                          <strong className="mt-1 block break-words tabular-nums">
                            {Number(value).toLocaleString(en ? "en-US" : "uk-UA", {
                              maximumFractionDigits: 2,
                            })}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            logout();
            onClose();
          }}
          className="mt-8 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-line px-4 py-3 text-sm font-semibold hover:bg-surface-alt"
        >
          <LogOut size={17} />
          {en ? "Sign out" : "Вийти"}
        </button>
      </aside>
    </div>
  );
}
