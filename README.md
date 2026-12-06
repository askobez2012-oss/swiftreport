# SwiftReport

Лендінг B2B-платформи для автоматизації фінансової та управлінської звітності.

- **Живий сайт:** https://swiftreport.vercel.app
- **Репозиторій:** https://github.com/askobez2012-oss/swiftreport

## Можливості

- Адаптивна сторінка з можливостями, кейсами, тарифами й FAQ.
- Калькулятор економії часу та бюджету.
- Локальний CSV Analyzer з перевіркою пропусків, дублікатів і аномалій та експортом TXT/CSV.
- Українська й англійська локалізації, світла й темна теми.
- Локальні акаунти та демо-профіль, а також вхід через Google і GitHub за наявності Firebase-конфігурації.
- Хмарна синхронізація налаштувань калькулятора й історії CSV (до 30 записів) через Cloud Firestore.

## Firebase setup

Створіть Firebase Web App, увімкніть Google і GitHub у **Authentication → Sign-in method**, створіть базу **Cloud Firestore** і додайте змінні у `.env.local` або у Vercel Environment Variables. Для production-домену додайте `swiftreport.vercel.app` у **Authentication → Settings → Authorized domains**. У GitHub OAuth App вкажіть callback URL, який Firebase показує в налаштуваннях GitHub-провайдера (зазвичай `https://<VITE_FIREBASE_AUTH_DOMAIN>/__/auth/handler`):

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Без повного набору обов'язкових значень Firebase не ініціалізується: локальний/демо-профіль та локальний кеш продовжують працювати. Firebase Web API key є публічним ідентифікатором застосунку; доступ до даних контролюється правилами Firestore.

Рекомендовані базові правила Firestore (перевірте їх відповідність вимогам вашого проєкту перед публікацією):

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Дані розміщуються у `users/{uid}/settings/calculator` та `users/{uid}/csvAnalyses/{reportId}`. Якщо правила не дозволяють доступ, застосунок показує статус помилки синхронізації та зберігає локальний кеш; інтерфейс не падає.

## Локальний запуск і перевірки

Потрібен Bun.

```bash
bun install
bun run dev
bun run lint
bun run build
```

Firebase налаштовується через змінні Vercel для Production/Preview/Development. Файл `server.ts` не змінювався.
