import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import {
  GithubAuthProvider,
  GoogleAuthProvider,
  fetchSignInMethodsForEmail,
  linkWithCredential,
  linkWithPopup,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type AuthCredential,
  type AuthError,
  type User as FirebaseUser,
} from "firebase/auth";
import { auth as firebaseAuth, db as firestore, firebaseEnabled } from "./firebase";

export type CalculatorSettings = {
  reports: number;
  hours: number;
  hourlyRate: number;
};

export type SavedReport = {
  id: string;
  name: string;
  createdAt: string;
  rows: number;
  columns: number;
  missing: number;
  duplicates: number;
  outliers: number;
  summary: string;
  metrics?: {
    field: string;
    sum: number;
    average: number;
    min: number;
    max: number;
  };
};

export type OAuthProviderName = "google" | "github";
export type AuthProviderName = OAuthProviderName | "password";

export type AccountProfile = {
  id: string;
  name: string;
  email: string;
  plan: string;
  settings: CalculatorSettings;
  reports: SavedReport[];
  isDemo: boolean;
  isGoogle?: boolean;
  authProvider?: OAuthProviderName;
  providers?: AuthProviderName[];
};

export type PendingLinkConflict = {
  email: string;
  attemptedProvider: OAuthProviderName;
  existingMethods: string[];
  credential: AuthCredential | null;
};

export type AuthNotice = {
  type: "linked";
  linkedProvider: OAuthProviderName;
  providers: AuthProviderName[];
};

type StoredAccount = AccountProfile & {
  salt: string;
  passwordHash: string;
};

export type CloudSyncStatus = "local" | "syncing" | "synced" | "error";

type AuthContextValue = {
  user: AccountProfile | null;
  ready: boolean;
  firebaseAvailable: boolean;
  syncStatus: CloudSyncStatus;
  pendingLink: PendingLinkConflict | null;
  authNotice: AuthNotice | null;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  loginDemo: () => void;
  loginGoogle: () => Promise<boolean>;
  loginGithub: () => Promise<boolean>;
  resolvePendingLinkWithOAuth: (provider: OAuthProviderName) => Promise<void>;
  resolvePendingLinkWithPassword: (password: string, emailOverride?: string) => Promise<void>;
  clearPendingLink: () => void;
  linkProvider: (provider: OAuthProviderName) => Promise<void>;
  dismissAuthNotice: () => void;
  logout: () => void;
  updateSettings: (settings: CalculatorSettings) => void;
  saveReport: (report: Omit<SavedReport, "id" | "createdAt">) => void;
  removeReport: (id: string) => void;
};

const USERS_KEY = "swiftreport.auth.users.v1";
const SESSION_KEY = "swiftreport.auth.session.v1";
const DEFAULT_SETTINGS: CalculatorSettings = { reports: 12, hours: 5, hourlyRate: 32 };
const AuthContext = createContext<AuthContextValue | null>(null);

function readUsers(): StoredAccount[] {
  try {
    const value = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredAccount[]) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {}
}

function profile(account: StoredAccount): AccountProfile {
  const { salt, passwordHash, ...safe } = account;
  return safe;
}

function stored(value: AccountProfile): StoredAccount {
  return { ...value, salt: "", passwordHash: "" };
}

async function hashPassword(password: string, salt: string) {
  if (!globalThis.crypto?.subtle) throw new Error("CRYPTO_UNAVAILABLE");
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 120000, hash: "SHA-256" },
    key,
    256
  );
  return Array.from(new Uint8Array(bits))
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || String(Date.now()) + "-" + Math.random().toString(36).slice(2);
}

function persistAccount(account: StoredAccount) {
  const users = readUsers();
  const index = users.findIndex((x) => x.id === account.id);
  if (index >= 0) users[index] = account;
  else users.push(account);
  writeUsers(users);
}

function readSettings(value: unknown): CalculatorSettings {
  if (!value || typeof value !== "object") return DEFAULT_SETTINGS;
  const v = value as Partial<CalculatorSettings>;
  return {
    reports: Number.isFinite(v.reports) ? Math.min(100, Math.max(1, Number(v.reports))) : DEFAULT_SETTINGS.reports,
    hours: Number.isFinite(v.hours) ? Math.min(20, Math.max(1, Number(v.hours))) : DEFAULT_SETTINGS.hours,
    hourlyRate: Number.isFinite(v.hourlyRate) ? Math.min(150, Math.max(10, Number(v.hourlyRate))) : DEFAULT_SETTINGS.hourlyRate,
  };
}

function readReport(id: string, value: Record<string, unknown>): SavedReport {
  return {
    id,
    name: String(value.name || "CSV analysis"),
    createdAt: String(value.createdAt || new Date().toISOString()),
    rows: Number(value.rows) || 0,
    columns: Number(value.columns) || 0,
    missing: Number(value.missing) || 0,
    duplicates: Number(value.duplicates) || 0,
    outliers: Number(value.outliers) || 0,
    summary: String(value.summary || ""),
    metrics: value.metrics && typeof value.metrics === "object" ? (value.metrics as SavedReport["metrics"]) : undefined,
  };
}

function getLinkedProviders(firebaseUser: FirebaseUser): AuthProviderName[] {
  const providers: AuthProviderName[] = [];
  for (const info of firebaseUser.providerData) {
    if (info.providerId === "google.com" && !providers.includes("google")) providers.push("google");
    else if (info.providerId === "github.com" && !providers.includes("github")) providers.push("github");
    else if (info.providerId === "password" && !providers.includes("password")) providers.push("password");
  }
  return providers;
}

function getPrimaryOAuthProvider(providers: AuthProviderName[]): OAuthProviderName | undefined {
  if (providers.includes("google")) return "google";
  if (providers.includes("github")) return "github";
  return undefined;
}

function createOAuthProvider(provider: OAuthProviderName, emailHint?: string) {
  if (provider === "github") {
    const github = new GithubAuthProvider();
    github.addScope("read:user");
    github.addScope("user:email");
    if (emailHint) github.setCustomParameters({ login: emailHint });
    return github;
  }
  const google = new GoogleAuthProvider();
  google.setCustomParameters(
    emailHint ? { login_hint: emailHint, prompt: "select_account" } : { prompt: "select_account" }
  );
  return google;
}

async function attachPendingCredential(
  firebaseUser: FirebaseUser,
  credential: AuthCredential | null
): Promise<boolean> {
  if (!credential) return false;
  try {
    await linkWithCredential(firebaseUser, credential);
    return true;
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "auth/provider-already-linked") return true;
    throw error;
  }
}

async function loadCloudProfile(
  user: FirebaseUser,
  cached: AccountProfile | null,
  onStatus: (s: CloudSyncStatus) => void
): Promise<AccountProfile> {
  const db = firestore;
  if (!db) throw new Error("FIRESTORE_UNAVAILABLE");
  onStatus("syncing");
  const [userSnap, settingsSnap, reportsSnap] = await Promise.all([
    getDoc(doc(db, "users", user.uid)),
    getDoc(doc(db, "users", user.uid, "settings", "calculator")),
    getDocs(query(collection(db, "users", user.uid, "csvAnalyses"), orderBy("createdAt", "desc"), limit(30))),
  ]);
  const data = userSnap.data() || {};
  const reports = reportsSnap.docs.map((item) => readReport(item.id, item.data())).slice(0, 30);
  const providers = getLinkedProviders(user);
  const authProvider = getPrimaryOAuthProvider(providers);
  const fallbackLabel =
    authProvider === "github"
      ? "GitHub user"
      : authProvider === "google"
        ? "Google user"
        : user.email?.split("@")[0] || "User";
  const result: AccountProfile = {
    id: user.uid,
    name: user.displayName || String(data.name || cached?.name || user.email?.split("@")[0] || fallbackLabel),
    email: user.email || cached?.email || "",
    plan: String(data.plan || "Starter"),
    settings: settingsSnap.exists() ? readSettings(settingsSnap.data()) : cached?.settings || DEFAULT_SETTINGS,
    reports: reports.length ? reports : cached?.reports || [],
    isDemo: false,
    isGoogle: true,
    authProvider: authProvider ?? (providers.includes("github") ? "github" : "google"),
    providers,
  };
  persistAccount(stored(result));
  await setDoc(
    doc(db, "users", user.uid),
    {
      name: result.name,
      email: result.email,
      provider: authProvider ?? "password",
      providers,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
  if (!settingsSnap.exists()) {
    await setDoc(doc(db, "users", user.uid, "settings", "calculator"), result.settings, { merge: true });
  }
  if (reports.length === 0 && result.reports.length) {
    await Promise.all(
      result.reports
        .slice(0, 30)
        .map((item) => setDoc(doc(db, "users", user.uid, "csvAnalyses", item.id), item, { merge: true }))
    );
  }
  onStatus("synced");
  return result;
}

export function getAuthErrorMessage(error: unknown, en: boolean, fallback: string): string {
  const code = (error as { code?: string } | null)?.code || (error instanceof Error ? error.message : "");
  switch (code) {
    case "auth/popup-closed-by-user":
      return en
        ? "Sign-in window was closed before authentication completed."
        : "Вікно входу було закрито до завершення авторизації.";
    case "auth/popup-blocked":
      return en
        ? "The browser blocked the popup window. Please allow popups for this site and try again."
        : "Браузер заблокував спливаюче вікно. Дозвольте pop-up для цього сайту та спробуйте ще раз.";
    case "auth/cancelled-popup-request":
      return en
        ? "Sign-in request was cancelled. Please try again."
        : "Запит на вхід було скасовано. Спробуйте ще раз.";
    case "auth/credential-already-in-use":
    case "auth/email-already-in-use":
      return en
        ? "This provider account is already linked to another SwiftReport profile."
        : "Цей акаунт уже прив’язаний до іншого профілю SwiftReport.";
    case "auth/wrong-password":
    case "auth/invalid-credential":
    case "auth/user-not-found":
      return en
        ? "Incorrect email or password. Please check your credentials and try again."
        : "Неправильний email або пароль. Перевірте дані та спробуйте ще раз.";
    case "auth/too-many-requests":
      return en
        ? "Too many attempts. Please wait a moment and try again."
        : "Забагато спроб. Зачекайте трохи та спробуйте ще раз.";
    case "auth/requires-recent-login":
      return en
        ? "Please sign out and sign back in before linking another provider."
        : "Вийдіть і увійдіть знову, щоб прив’язати інший спосіб входу.";
    case "auth/network-request-failed":
      return en
        ? "Network error while connecting to Firebase. Check your connection and try again."
        : "Помилка мережі під час з’єднання з Firebase. Перевірте інтернет і спробуйте ще раз.";
    case "FIREBASE_NOT_CONFIGURED":
      return en
        ? "Firebase authentication is not configured."
        : "Авторизацію Firebase не налаштовано.";
    case "EMAIL_REQUIRED":
      return en
        ? "Enter the email address for your account."
        : "Вкажіть email вашого акаунта.";
    default:
      return fallback;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AccountProfile | null>(null);
  const [ready, setReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>(firebaseEnabled ? "syncing" : "local");
  const [pendingLink, setPendingLink] = useState<PendingLinkConflict | null>(null);
  const [authNotice, setAuthNotice] = useState<AuthNotice | null>(null);

  const syncFirebaseUser = useCallback(async (firebaseUser: FirebaseUser) => {
    const cached = readUsers().find((x) => x.id === firebaseUser.uid);
    const local = cached ? profile(cached) : null;
    if (local) setUser(local);
    try {
      const synced = await loadCloudProfile(firebaseUser, local, setSyncStatus);
      setUser(synced);
      return synced;
    } catch (error) {
      console.warn("SwiftReport Firestore sync unavailable:", error);
      setSyncStatus("error");
      const providers = getLinkedProviders(firebaseUser);
      const authProvider = getPrimaryOAuthProvider(providers);
      const fallback: AccountProfile = {
        id: firebaseUser.uid,
        name:
          firebaseUser.displayName ||
          local?.name ||
          (authProvider === "github"
            ? "GitHub user"
            : authProvider === "google"
              ? "Google user"
              : firebaseUser.email?.split("@")[0] || "User"),
        email: firebaseUser.email || local?.email || "",
        plan: local?.plan || "Starter",
        settings: local?.settings || DEFAULT_SETTINGS,
        reports: local?.reports || [],
        isDemo: false,
        isGoogle: true,
        authProvider: authProvider ?? "google",
        providers,
      };
      setUser(fallback);
      return fallback;
    }
  }, []);

  useEffect(() => {
    try {
      const id = localStorage.getItem(SESSION_KEY);
      if (id) {
        const account = readUsers().find((x) => x.id === id);
        if (account) setUser(profile(account));
        else localStorage.removeItem(SESSION_KEY);
      }
    } catch {}

    if (!firebaseAuth || !firestore) {
      setReady(true);
      setSyncStatus("local");
      return;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser((current) => (current?.isGoogle ? null : current));
        setReady(true);
        setSyncStatus("local");
        return;
      }
      await syncFirebaseUser(firebaseUser);
      setReady(true);
    });
    return unsubscribe;
  }, [syncFirebaseUser]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    if (readUsers().some((x) => x.email === normalized)) throw new Error("EMAIL_EXISTS");
    const salt = makeId();
    const passwordHash = await hashPassword(password, salt);
    const account: StoredAccount = {
      id: makeId(),
      name: name.trim(),
      email: normalized,
      plan: "Starter",
      settings: DEFAULT_SETTINGS,
      reports: [],
      isDemo: false,
      salt,
      passwordHash,
    };
    persistAccount(account);
    localStorage.setItem(SESSION_KEY, account.id);
    setUser(profile(account));
    setSyncStatus("local");
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    const account = readUsers().find((x) => x.email === normalized);
    if (!account) throw new Error("INVALID_CREDENTIALS");
    const candidate = await hashPassword(password, account.salt);
    if (candidate !== account.passwordHash) throw new Error("INVALID_CREDENTIALS");
    localStorage.setItem(SESSION_KEY, account.id);
    setUser(profile(account));
    setSyncStatus("local");
  }, []);

  const loginDemo = useCallback(() => {
    const email = "demo@swiftreport.local";
    let account = readUsers().find((x) => x.email === email);
    if (!account) {
      const salt = makeId();
      account = {
        id: makeId(),
        name: "SwiftReport Demo",
        email,
        plan: "Business · Demo",
        settings: { reports: 24, hours: 4, hourlyRate: 45 },
        reports: [],
        isDemo: true,
        salt,
        passwordHash: "",
      };
      persistAccount(account);
    }
    localStorage.setItem(SESSION_KEY, account.id);
    setUser(profile(account));
    setSyncStatus("local");
  }, []);

  const finalizeLinkedSignIn = useCallback(
    async (firebaseUser: FirebaseUser, attemptedProvider: OAuthProviderName, credential: AuthCredential | null) => {
      try {
        const linked = await attachPendingCredential(firebaseUser, credential);
        await firebaseUser.reload().catch(() => {});
        const activeUser = firebaseAuth?.currentUser || firebaseUser;
        const synced = await syncFirebaseUser(activeUser);
        setPendingLink(null);
        if (linked) {
          setAuthNotice({
            type: "linked",
            linkedProvider: attemptedProvider,
            providers: synced.providers || getLinkedProviders(activeUser),
          });
        }
      } catch (error) {
        const code = (error as { code?: string }).code;
        if (code === "auth/credential-already-in-use") {
          setPendingLink(null);
          await syncFirebaseUser(firebaseAuth?.currentUser || firebaseUser);
        }
        throw error;
      }
    },
    [syncFirebaseUser]
  );

  const signInWithOAuth = useCallback(
    async (attemptedProvider: OAuthProviderName): Promise<boolean> => {
      if (!firebaseAuth) throw new Error("FIREBASE_NOT_CONFIGURED");
      const provider = createOAuthProvider(attemptedProvider, pendingLink?.email);
      try {
        const result = await signInWithPopup(firebaseAuth, provider);
        if (pendingLink && pendingLink.attemptedProvider !== attemptedProvider) {
          await finalizeLinkedSignIn(result.user, pendingLink.attemptedProvider, pendingLink.credential);
        } else {
          setPendingLink(null);
          await syncFirebaseUser(result.user);
        }
        return true;
      } catch (error) {
        const authError = error as AuthError & { customData?: { email?: string } };
        if (authError.code === "auth/account-exists-with-different-credential") {
          const pendingCredential =
            attemptedProvider === "github"
              ? GithubAuthProvider.credentialFromError(authError)
              : GoogleAuthProvider.credentialFromError(authError);
          const email = authError.customData?.email || "";
          const methods = email
            ? await fetchSignInMethodsForEmail(firebaseAuth, email).catch(() => [] as string[])
            : [];

          const conflict: PendingLinkConflict = {
            email,
            attemptedProvider,
            existingMethods: methods,
            credential: pendingCredential,
          };

          const existingOAuth: OAuthProviderName | null =
            methods.includes("google.com") && attemptedProvider !== "google"
              ? "google"
              : methods.includes("github.com") && attemptedProvider !== "github"
                ? "github"
                : null;

          if (existingOAuth && pendingCredential) {
            try {
              const existingResult = await signInWithPopup(
                firebaseAuth,
                createOAuthProvider(existingOAuth, email)
              );
              await finalizeLinkedSignIn(existingResult.user, attemptedProvider, pendingCredential);
              return true;
            } catch (reauthError) {
              const reauthCode = (reauthError as { code?: string }).code;
              setPendingLink(conflict);
              if (
                reauthCode === "auth/popup-blocked" ||
                reauthCode === "auth/popup-closed-by-user" ||
                reauthCode === "auth/cancelled-popup-request"
              ) {
                return false;
              }
              throw reauthError;
            }
          }

          setPendingLink(conflict);
          return false;
        }
        throw error;
      }
    },
    [finalizeLinkedSignIn, pendingLink, syncFirebaseUser]
  );

  const loginGoogle = useCallback(() => signInWithOAuth("google"), [signInWithOAuth]);
  const loginGithub = useCallback(() => signInWithOAuth("github"), [signInWithOAuth]);

  const resolvePendingLinkWithOAuth = useCallback(
    async (provider: OAuthProviderName) => {
      if (!firebaseAuth) throw new Error("FIREBASE_NOT_CONFIGURED");
      const currentConflict = pendingLink;
      const result = await signInWithPopup(
        firebaseAuth,
        createOAuthProvider(provider, currentConflict?.email)
      );
      if (currentConflict) {
        await finalizeLinkedSignIn(result.user, currentConflict.attemptedProvider, currentConflict.credential);
      } else {
        await syncFirebaseUser(result.user);
      }
    },
    [finalizeLinkedSignIn, pendingLink, syncFirebaseUser]
  );

  const resolvePendingLinkWithPassword = useCallback(
    async (password: string, emailOverride?: string) => {
      if (!firebaseAuth) throw new Error("FIREBASE_NOT_CONFIGURED");
      const currentConflict = pendingLink;
      const targetEmail = (emailOverride || currentConflict?.email || "").trim();
      if (!targetEmail) throw new Error("EMAIL_REQUIRED");
      const result = await signInWithEmailAndPassword(firebaseAuth, targetEmail, password);
      if (currentConflict) {
        await finalizeLinkedSignIn(result.user, currentConflict.attemptedProvider, currentConflict.credential);
      } else {
        await syncFirebaseUser(result.user);
      }
    },
    [finalizeLinkedSignIn, pendingLink, syncFirebaseUser]
  );

  const clearPendingLink = useCallback(() => setPendingLink(null), []);
  const dismissAuthNotice = useCallback(() => setAuthNotice(null), []);

  const linkProvider = useCallback(
    async (target: OAuthProviderName) => {
      if (!firebaseAuth) throw new Error("FIREBASE_NOT_CONFIGURED");
      const currentUser = firebaseAuth.currentUser;
      if (!currentUser) throw new Error("NOT_FIREBASE_USER");
      const provider = createOAuthProvider(target, currentUser.email || undefined);
      try {
        const result = await linkWithPopup(currentUser, provider);
        await result.user.reload().catch(() => {});
        const activeUser = firebaseAuth.currentUser || result.user;
        const synced = await syncFirebaseUser(activeUser);
        setAuthNotice({
          type: "linked",
          linkedProvider: target,
          providers: synced.providers || getLinkedProviders(activeUser),
        });
      } catch (error) {
        const code = (error as { code?: string }).code;
        if (code === "auth/provider-already-linked") {
          await syncFirebaseUser(currentUser);
          return;
        }
        throw error;
      }
    },
    [syncFirebaseUser]
  );

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {}
    setUser(null);
    setPendingLink(null);
    setAuthNotice(null);
    setSyncStatus("local");
    if (firebaseAuth) {
      void signOut(firebaseAuth).catch((error) => console.warn("Firebase sign-out failed:", error));
    }
  }, []);

  const updateSettings = useCallback(
    (settings: CalculatorSettings) => {
      if (!user) return;
      const account = readUsers().find((x) => x.id === user.id) || stored(user);
      const updated = { ...account, settings };
      persistAccount(updated);
      setUser(profile(updated));
      if (user.isGoogle && firestore) {
        setSyncStatus("syncing");
        void setDoc(doc(firestore, "users", user.id, "settings", "calculator"), settings, { merge: true })
          .then(() => setSyncStatus("synced"))
          .catch((error) => {
            console.warn("Calculator settings sync failed:", error);
            setSyncStatus("error");
          });
      }
    },
    [user]
  );

  const saveReport = useCallback(
    (report: Omit<SavedReport, "id" | "createdAt">) => {
      if (!user) return;
      const db = firestore;
      const account = readUsers().find((x) => x.id === user.id) || stored(user);
      const entry: SavedReport = { ...report, id: makeId(), createdAt: new Date().toISOString() };
      const updated = { ...account, reports: [entry, ...account.reports].slice(0, 30) };
      persistAccount(updated);
      setUser(profile(updated));
      if (user.isGoogle && db) {
        setSyncStatus("syncing");
        void setDoc(doc(db, "users", user.id, "csvAnalyses", entry.id), entry)
          .then(async () => {
            const recent = await getDocs(
              query(collection(db, "users", user.id, "csvAnalyses"), orderBy("createdAt", "desc"), limit(31))
            );
            await Promise.all(recent.docs.slice(30).map((item) => deleteDoc(item.ref)));
            setSyncStatus("synced");
          })
          .catch((error) => {
            console.warn("CSV history sync failed:", error);
            setSyncStatus("error");
          });
      }
    },
    [user]
  );

  const removeReport = useCallback(
    (id: string) => {
      if (!user) return;
      const account = readUsers().find((x) => x.id === user.id) || stored(user);
      const updated = { ...account, reports: account.reports.filter((x) => x.id !== id) };
      persistAccount(updated);
      setUser(profile(updated));
      if (user.isGoogle && firestore) {
        void deleteDoc(doc(firestore, "users", user.id, "csvAnalyses", id))
          .then(() => setSyncStatus("synced"))
          .catch((error) => {
            console.warn("CSV history delete failed:", error);
            setSyncStatus("error");
          });
      }
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      ready,
      firebaseAvailable: firebaseEnabled,
      syncStatus,
      pendingLink,
      authNotice,
      register,
      login,
      loginDemo,
      loginGoogle,
      loginGithub,
      resolvePendingLinkWithOAuth,
      resolvePendingLinkWithPassword,
      clearPendingLink,
      linkProvider,
      dismissAuthNotice,
      logout,
      updateSettings,
      saveReport,
      removeReport,
    }),
    [
      user,
      ready,
      syncStatus,
      pendingLink,
      authNotice,
      register,
      login,
      loginDemo,
      loginGoogle,
      loginGithub,
      resolvePendingLinkWithOAuth,
      resolvePendingLinkWithPassword,
      clearPendingLink,
      linkProvider,
      dismissAuthNotice,
      logout,
      updateSettings,
      saveReport,
      removeReport,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
