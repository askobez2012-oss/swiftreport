import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertTriangle, LogIn, ShieldCheck, UserPlus, X } from "lucide-react";
import { usePreferences } from "../preferences";
import { getAuthErrorMessage, useAuth, type OAuthProviderName, type PendingLinkConflict } from "../auth";
import { ProviderIcon } from "./ProviderIcon";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

function getConflictDescription(conflict: PendingLinkConflict, en: boolean): string {
  const attempted = conflict.attemptedProvider === "github" ? "GitHub" : "Google";
  const emailPart = conflict.email ? (en ? ` (${conflict.email})` : ` (${conflict.email})`) : "";
  const hasGoogle = conflict.existingMethods.includes("google.com");
  const hasGithub = conflict.existingMethods.includes("github.com");
  const hasPassword = conflict.existingMethods.includes("password");

  if (hasGoogle && conflict.attemptedProvider !== "google") {
    return en
      ? `An account${emailPart} is already registered with Google. Confirm sign-in with Google below and we will automatically link ${attempted} to the same account.`
      : `Акаунт${emailPart} уже зареєстрований через Google. Підтвердіть вхід через Google нижче — ми автоматично прив’яжемо ${attempted} до цього ж профілю.`;
  }
  if (hasGithub && conflict.attemptedProvider !== "github") {
    return en
      ? `An account${emailPart} is already registered with GitHub. Confirm sign-in with GitHub below and we will automatically link ${attempted} to the same account.`
      : `Акаунт${emailPart} уже зареєстрований через GitHub. Підтвердіть вхід через GitHub нижче — ми автоматично прив’яжемо ${attempted} до цього ж профілю.`;
  }
  if (hasPassword) {
    return en
      ? `An account${emailPart} already uses Email & Password. Enter your password to sign in and automatically link ${attempted}.`
      : `Акаунт${emailPart} уже використовує вхід за Email і паролем. Введіть пароль, щоб увійти та автоматично прив’язати ${attempted}.`;
  }
  return en
    ? `An account${emailPart} already exists with another sign-in method. Sign in using your existing method below to automatically link ${attempted}.`
    : `Акаунт${emailPart} уже існує з іншим способом входу. Увійдіть наявним способом нижче, щоб автоматично прив’язати ${attempted}.`;
}

export function AuthModal({ isOpen, onClose }: Props) {
  const { language } = usePreferences();
  const {
    login,
    register,
    loginDemo,
    loginGoogle,
    loginGithub,
    resolvePendingLinkWithOAuth,
    resolvePendingLinkWithPassword,
    clearPendingLink,
    pendingLink,
    firebaseAvailable,
  } = useAuth();
  const en = language === "en";
  const dialogRef = useRef<HTMLElement | null>(null);

  const [tab, setTab] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [conflictEmail, setConflictEmail] = useState("");
  const [conflictPassword, setConflictPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const copy = en
    ? {
        login: "Sign in",
        register: "Create account",
        name: "Your name or company",
        email: "Email",
        password: "Password",
        confirm: "Confirm password",
        submit: "Continue",
        demo: "Enter demo account",
        google: "Continue with Google",
        googleOff: "Google sign-in is not configured",
        github: "Continue with GitHub",
        githubOff: "GitHub sign-in is not configured",
        close: "Close sign-in dialog",
        min: "Password must contain at least 6 characters.",
        match: "Passwords do not match.",
        nameError: "Enter at least 2 characters for your name or company.",
        emailError: "Enter a valid email address.",
        exists: "This email is already registered.",
        invalid: "Incorrect email or password.",
        crypto: "Secure password hashing is unavailable in this browser.",
        googleError: "Google sign-in failed. Check Firebase Authentication settings and try again.",
        githubError: "GitHub sign-in failed. Check Firebase Authentication settings and try again.",
        generic: "Something went wrong. Please try again.",
        note: "Local and demo accounts remain available without Firebase.",
        conflictTitle: "Existing account found",
        cancelConflict: "Cancel linking",
        linkPasswordBtn: "Sign in with password & link",
      }
    : {
        login: "Вхід",
        register: "Реєстрація",
        name: "Ваше ім’я або назва компанії",
        email: "Email",
        password: "Пароль",
        confirm: "Підтвердіть пароль",
        submit: "Продовжити",
        demo: "Увійти в демо-акаунт",
        google: "Увійти через Google",
        googleOff: "Вхід через Google не налаштований",
        github: "Увійти через GitHub",
        githubOff: "Вхід через GitHub не налаштований",
        close: "Закрити вікно входу",
        min: "Пароль має містити щонайменше 6 символів.",
        match: "Паролі не збігаються.",
        nameError: "Вкажіть ім’я або компанію (мінімум 2 символи).",
        emailError: "Вкажіть коректну адресу email.",
        exists: "Цей email уже зареєстрований.",
        invalid: "Неправильний email або пароль.",
        crypto: "У цьому браузері недоступне безпечне хешування пароля.",
        googleError: "Не вдалося увійти через Google. Перевірте налаштування Firebase Authentication.",
        githubError: "Не вдалося увійти через GitHub. Перевірте налаштування Firebase Authentication.",
        generic: "Сталася помилка. Спробуйте ще раз.",
        note: "Локальний і демо-акаунти доступні навіть без Firebase.",
        conflictTitle: "Знайдено існуючий акаунт",
        cancelConflict: "Скасувати прив’язку",
        linkPasswordBtn: "Увійти з паролем і зв’язати",
      };

  const handleClose = () => {
    clearPendingLink();
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const getFocusable = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])'
        ) ?? []
      );
    getFocusable()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearPendingLink();
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const items = getFocusable();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [isOpen, onClose, clearPendingLink]);

  useEffect(() => {
    if (isOpen) {
      setError("");
      setPassword("");
      setConfirm("");
      setConflictPassword("");
    }
  }, [isOpen, tab]);

  useEffect(() => {
    if (pendingLink) {
      setConflictEmail(pendingLink.email || "");
      setConflictPassword("");
    }
  }, [pendingLink]);

  if (!isOpen) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (tab === "register" && name.trim().length < 2) {
      setError(copy.nameError);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(copy.emailError);
      return;
    }
    if (password.length < 6) {
      setError(copy.min);
      return;
    }
    if (tab === "register" && password !== confirm) {
      setError(copy.match);
      return;
    }
    setBusy(true);
    try {
      if (tab === "register") await register(name, email, password);
      else await login(email, password);
      handleClose();
    } catch (err) {
      const code = err instanceof Error ? err.message : "";
      setError(
        code === "EMAIL_EXISTS"
          ? copy.exists
          : code === "INVALID_CREDENTIALS"
            ? copy.invalid
            : code === "CRYPTO_UNAVAILABLE"
              ? copy.crypto
              : copy.generic
      );
    } finally {
      setBusy(false);
    }
  };

  const handleOAuthSignIn = async (provider: OAuthProviderName) => {
    setError("");
    setBusy(true);
    try {
      const completed = provider === "google" ? await loginGoogle() : await loginGithub();
      if (completed) onClose();
    } catch (err) {
      console.warn(`${provider} auth error:`, err);
      setError(getAuthErrorMessage(err, en, provider === "google" ? copy.googleError : copy.githubError));
    } finally {
      setBusy(false);
    }
  };

  const handleResolveOAuth = async (provider: OAuthProviderName) => {
    setError("");
    setBusy(true);
    try {
      await resolvePendingLinkWithOAuth(provider);
      onClose();
    } catch (err) {
      console.warn("Pending link OAuth resolution error:", err);
      setError(getAuthErrorMessage(err, en, provider === "google" ? copy.googleError : copy.githubError));
    } finally {
      setBusy(false);
    }
  };

  const handleResolvePassword = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const targetEmail = (pendingLink?.email || conflictEmail).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      setError(copy.emailError);
      return;
    }
    if (conflictPassword.length < 6) {
      setError(copy.min);
      return;
    }
    setBusy(true);
    try {
      await resolvePendingLinkWithPassword(conflictPassword, targetEmail);
      onClose();
    } catch (err) {
      console.warn("Pending link password resolution error:", err);
      setError(getAuthErrorMessage(err, en, copy.invalid));
    } finally {
      setBusy(false);
    }
  };

  const hasGoogleConflictOption =
    !!pendingLink &&
    (pendingLink.existingMethods.includes("google.com") ||
      (pendingLink.existingMethods.length === 0 && pendingLink.attemptedProvider !== "google"));
  const hasGithubConflictOption =
    !!pendingLink &&
    (pendingLink.existingMethods.includes("github.com") ||
      (pendingLink.existingMethods.length === 0 && pendingLink.attemptedProvider !== "github"));
  const hasPasswordConflictOption =
    !!pendingLink &&
    (pendingLink.existingMethods.includes("password") || pendingLink.existingMethods.length === 0);

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-950/65 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="my-auto w-full max-w-md rounded-2xl border border-line bg-surface p-6 text-primary shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-alt text-accent">
              <ShieldCheck aria-hidden="true" />
            </div>
            <h2 id="auth-title" className="mt-4 text-2xl font-bold">
              {tab === "login" ? copy.login : copy.register}
            </h2>
            <p className="mt-1 text-sm text-secondary">SwiftReport · B2B workspace</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={copy.close}
            className="rounded-lg p-2 text-secondary hover:bg-surface-alt"
          >
            <X aria-hidden="true" />
          </button>
        </div>

        {pendingLink && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-primary"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-500" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{copy.conflictTitle}</p>
                <p className="mt-1 text-xs leading-relaxed text-secondary">
                  {getConflictDescription(pendingLink, en)}
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {hasGoogleConflictOption && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleResolveOAuth("google")}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-action px-3 py-2 text-xs font-semibold text-action-contrast disabled:opacity-60"
                >
                  <ProviderIcon provider="google" size={16} />
                  {en
                    ? `Sign in with Google & link ${pendingLink.attemptedProvider === "github" ? "GitHub" : "account"}`
                    : `Увійти через Google та зв’язати ${pendingLink.attemptedProvider === "github" ? "GitHub" : "акаунт"}`}
                </button>
              )}

              {hasGithubConflictOption && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleResolveOAuth("github")}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-action px-3 py-2 text-xs font-semibold text-action-contrast disabled:opacity-60"
                >
                  <ProviderIcon provider="github" size={16} />
                  {en
                    ? `Sign in with GitHub & link ${pendingLink.attemptedProvider === "google" ? "Google" : "account"}`
                    : `Увійти через GitHub та зв’язати ${pendingLink.attemptedProvider === "google" ? "Google" : "акаунт"}`}
                </button>
              )}

              {hasPasswordConflictOption && (
                <form onSubmit={handleResolvePassword} className="space-y-2 rounded-lg border border-line bg-surface p-3">
                  {!pendingLink.email && (
                    <input
                      type="email"
                      value={conflictEmail}
                      onChange={(e) => setConflictEmail(e.target.value)}
                      placeholder={copy.email}
                      aria-label={copy.email}
                      className="min-h-10 w-full rounded-lg border border-line bg-page px-3 text-xs text-primary"
                      required
                    />
                  )}
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={conflictPassword}
                    onChange={(e) => setConflictPassword(e.target.value)}
                    placeholder={copy.password}
                    aria-label={copy.password}
                    className="min-h-10 w-full rounded-lg border border-line bg-page px-3 text-xs text-primary"
                    minLength={6}
                    required
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-line bg-surface-alt px-3 py-2 text-xs font-semibold text-primary hover:opacity-90 disabled:opacity-60"
                  >
                    <ProviderIcon provider="password" size={14} />
                    {copy.linkPasswordBtn}
                  </button>
                </form>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setError("");
                  clearPendingLink();
                }}
                className="w-full py-1 text-center text-xs font-medium text-secondary underline-offset-2 hover:underline"
              >
                {copy.cancelConflict}
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={!firebaseAvailable || busy}
          onClick={() => void handleOAuthSignIn("google")}
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-line px-4 py-3 text-sm font-semibold text-primary hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ProviderIcon provider="google" size={18} />
          {firebaseAvailable ? copy.google : copy.googleOff}
        </button>

        <button
          type="button"
          disabled={!firebaseAvailable || busy}
          onClick={() => void handleOAuthSignIn("github")}
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-line px-4 py-3 text-sm font-semibold text-primary hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ProviderIcon provider="github" size={18} />
          {firebaseAvailable ? copy.github : copy.githubOff}
        </button>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-line" />
          <span className="text-xs text-muted">{en ? "OR USE EMAIL" : "АБО EMAIL"}</span>
          <span className="h-px flex-1 bg-line" />
        </div>

        <div className="grid grid-cols-2 rounded-xl bg-surface-alt p-1">
          <button
            type="button"
            onClick={() => setTab("login")}
            className={
              "rounded-lg px-3 py-2 text-sm font-semibold " +
              (tab === "login" ? "bg-surface text-primary shadow" : "text-secondary")
            }
          >
            {copy.login}
          </button>
          <button
            type="button"
            onClick={() => setTab("register")}
            className={
              "rounded-lg px-3 py-2 text-sm font-semibold " +
              (tab === "register" ? "bg-surface text-primary shadow" : "text-secondary")
            }
          >
            {copy.register}
          </button>
        </div>

        <form onSubmit={submit} className="mt-5 space-y-4">
          {tab === "register" && (
            <label className="block text-sm font-medium">
              {copy.name}
              <input
                autoComplete="organization"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-lg border border-line bg-page px-3 text-primary"
                required
                minLength={2}
              />
            </label>
          )}
          <label className="block text-sm font-medium">
            {copy.email}
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-line bg-page px-3 text-primary"
              required
            />
          </label>
          <label className="block text-sm font-medium">
            {copy.password}
            <input
              type="password"
              autoComplete={tab === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-line bg-page px-3 text-primary"
              minLength={6}
              required
            />
          </label>
          {tab === "register" && (
            <label className="block text-sm font-medium">
              {copy.confirm}
              <input
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-lg border border-line bg-page px-3 text-primary"
                required
              />
            </label>
          )}
          {error && (
            <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-500">
              {error}
            </p>
          )}
          <button
            disabled={busy}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-action px-4 py-3 text-sm font-semibold text-action-contrast disabled:opacity-60"
          >
            {tab === "login" ? <LogIn size={17} /> : <UserPlus size={17} />}{" "}
            {busy ? (en ? "Please wait…" : "Зачекайте…") : copy.submit}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-line" />
          <span className="text-xs text-muted">SwiftReport Demo</span>
          <span className="h-px flex-1 bg-line" />
        </div>

        <button
          type="button"
          onClick={() => {
            loginDemo();
            handleClose();
          }}
          className="min-h-11 w-full rounded-lg border border-line px-4 py-3 text-sm font-semibold text-primary hover:bg-surface-alt"
        >
          {copy.demo}
        </button>
        <p className="mt-3 text-center text-xs text-muted">{copy.note}</p>
      </section>
    </div>
  );
}
