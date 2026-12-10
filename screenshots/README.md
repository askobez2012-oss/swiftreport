# Звіт з використання десктопних AI-інструментів (ChatGPT Desktop / Codex, Claude Desktop та Google Antigravity)

* **Репозиторій проєкту:** https://github.com/askobez2012-oss/swiftreport
* **Деплой (Vercel):** https://swiftreport.vercel.app/

---

## 1. Робота в ChatGPT Desktop (Codex)

Використання десктопного інтерфейсу ChatGPT / Codex для генерації та перевірки змін у репозиторії `swiftreport` (інтеграція Firebase Authentication, Cloud Firestore та оновлення інтерфейсу):

![ChatGPT Desktop (Codex)](./chatgpt-codex.png)

---

## 2. Перевірка Claude Desktop (Claude Code)

Інтерфейс десктопного застосунку Claude Desktop та статус доступності режиму Claude Code:

![Claude Desktop](./claude-desktop.png)

---

## 3. Додатково: агентне середовище Google Antigravity та результат у SwiftReport

Локальний аналіз і редагування 5 файлів проєкту (`auth.tsx`, `AuthModal.tsx`, `AccountPanel.tsx`, `App.tsx`, `ProviderIcon.tsx`) для вирішення конфлікту провайдерів `auth/account-exists-with-different-credential` і ручної прив'язки Google + GitHub в особистому кабінеті:

![Google Antigravity та результат прив'язки провайдерів](./antigravity-swiftreport.png)

---

## 4. Враження від роботи з інструментами

### Що сподобалося:
* **Контекстний аналіз проєкту:** AI-агенти швидко знаходять потрібні компоненти (`auth.tsx`, `AuthModal.tsx`, `AccountPanel.tsx`), враховують існуючу двомовність (`uk`/`en`), світлу/темну теми та не ламають бекенд-файл `server.ts`.
* **Зручність для реальних задач:** за допомогою десктопних агентів вдалося реалізувати зв’язування облікових записів Google та GitHub в одному профілі з відображенням статусу підключених провайдерів у розділі *«Способи входу»*.
* **Наочний перегляд змін (Diff):** перед публікацією у GitHub можна перевірити кожен змінений рядок коду.

### Що не сподобалося:
* **Обмеження доступу в Claude Desktop:** режим Claude Code виявився недоступним на поточному тарифі, тому повноцінну роботу з кодом довелося виконувати через ChatGPT Desktop (Codex) та Google Antigravity.
* **Залежність від локальних утиліт:** за відсутності встановлених локально `git` та `node/npm` десктопні агенти витрачають додаткові кроки на пошук інструментів у системі та не можуть запустити локальну збірку `npm run build` (перевірка збірки відбувається вже на боці Vercel та GitHub Actions після завантаження файлів у репозиторій).
* **Часті запити дозволів:** під час роботи з файловою системою та PowerShell агент вимагає ручного підтвердження майже на кожну команду.
