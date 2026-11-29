# Surau Seri Dahlia Hub

---

### 1. PROJECT OVERVIEW & ARCHITECTURE

1. Tech Stack: React (Vite), Tailwind CSS, Framer Motion (animations), Firebase JS SDK v10+ (Firestore & Auth), Lucide-React / FontAwesome icons.
2. Styling & Aesthetic Guidelines:
   - Primary Theme: Deep Emerald Green (`#063C2E`), Rich Gold/Brass (`#D4AF37`), Warm Bronze (`#8C6239`), Glassmorphism dark panels, and Cream/Off-White backgrounds (`#F7F5F0`).
   - Islamic Aesthetics: Subtle Arabesque background patterns, Arch / Mihrab silhouettes for prayer cards, Islamic corner motifs, gold calligraphic elements.
   - High Contrast & Kiosk-Optimized: Crisp typography (Amiri / Serif for Arabic/Quotes, Montserrat or Inter for UI text) with high legibility for large TV displays (15m distance) and smooth scaling for mobile web viewports (390px-430px).

3. Multi-Environment Configuration:
   - Configure the Firebase web app in an ignored `.env.local` file or in
     deployment environment settings. Vite exposes `VITE_` values to the
     browser, so never put secrets in these variables.
   - When `import.meta.env.DEV` is true, set `VITE_FIREBASE_DEV_API_KEY`,
     `VITE_FIREBASE_DEV_AUTH_DOMAIN`, `VITE_FIREBASE_DEV_PROJECT_ID`,
     `VITE_FIREBASE_DEV_STORAGE_BUCKET`, and `VITE_FIREBASE_DEV_MESSAGING_SENDER_ID`.
     Otherwise, set the corresponding `VITE_FIREBASE_PROD_*` variables.
   - `VITE_FIREBASE_DEV_MEASUREMENT_ID` and `VITE_FIREBASE_PROD_MEASUREMENT_ID`
     are optional. Set the corresponding `VITE_FIREBASE_DEV_APP_ID` or
     `VITE_FIREBASE_PROD_APP_ID` to enable Firebase Analytics; Analytics is
     disabled without an app ID. Vite's `DEV` flag is determined by
     `NODE_ENV`, not by the mode name alone.

Poster uploads use the authenticated-user model already used by the admin
activity form; this project does not define a separate admin role or contain a
Firestore rules file. Preserve the existing Firestore rules when adding access
for public reads and authenticated writes to `posterSettings/main`.

---

### 2. PAGE 1: TV DASHBOARD & MOBILE WEB VIEW (`/` and responsive layouts)

#### Layout Structure (Desktop TV Kiosk Mode vs. Mobile Web View)

- Desktop View (`> 1024px`): Multi-card grid dashboard matching the attached proposed layout design. Glassmorphism dark cards on a subtle animated dark emerald background.
- Mobile View (`< 768px`): Vertical single-column feed matching the proposed mobile layout design with rich Islamic textured backgrounds and Mihrab card styling.

#### Core Modules & Technical Logic:

1. Live Clock & Dynamic Hijri/Gregorian Calendar:
   - Automated 12-hour digital clock with seconds indicator.
   - Live updates for Gregorian date (e.g., "Khamis, 13 Ogos 2026") and estimated Hijri date (e.g., "29 Safar 1448").

2. JAKIM Prayer Times & Active Countdown:
   - Fetch prayer times real-time from Waktu Solat API for zone `SGR01` (Kajang/Selangor).
   - Display prayer cards for Subuh, Syuruq, Zuhur, Asar, Maghrib, Isyak with Arabic & Malay names.
   - Dynamically highlight the Current Prayer and Next Prayer slot with gold lighting and active countdown timer (to Next Prayer / Iqamah).

3. Dynamic Activity Board (`activities` collection in Firestore):
   - Scroll Marquee / Auto-Scroll: Vertical smooth auto-scroll for weekly activity items from top to bottom sequentially sorted by date (`tarikh`).
   - "LANGSUNG SEKARANG" (Live Now Feature):
     - Calculates event display lifecycle: An activity appears in the top "LANGSUNG SEKARANG" banner starting 1 hour BEFORE its registered time, and stays highlighted until 1.5 hours AFTER its registered start time.
     - Features event tag, title, speaker photo (`img/ustaz/`), date, and location badge.
   - Activity Item Details: Speaker image/avatar, event title, speaker name, formatted date badge (`DD MMM`), time range, note, and status tag (e.g., "DITANGGUHKAN" if `is_batal == true`).

4. Tabung Qurban & Countdown Hari Raya:
   - Target Date: Monday, May 17, 2027 (Hari Raya Qurban / Aidiladha 2027).
   - Real-time live countdown card featuring Days (`HARI`), Hours (`JAM`), Minutes (`MINIT`), and Seconds (`SAAT`).
   - Feature bullet points: "Boleh buat simpanan pada bila-bila masa dalam tempoh 1 tahun", "Tidak terhad kepada berapa jumlah simpanan", "Anggaran harga lembu 1 bahagian: RM900". Livestock graphic background.

5. Image Poster Slider & Announcement Ticker:
   - Sliding Poster Carousel: Rotating poster banners (`img/surau_poster/`) with smooth left-to-right cross-fade slide transitions every 8–10 seconds.
   - Continuous Ticker Footer: Infinite smooth scrolling horizontal ticker at the bottom displaying announcements fetched from Firestore `/announcements` array or fallback notice items.

6. Daily Inspiration & QR Donation Tile:
   - "Hadis Hari Ini" Card: Dark emerald frame with gold Calligraphy art ("الرَّحْمَنُ الرَّحِيمُ"), Malay translation (_"Orang yang penyayang akan disayangi Allah"_), and source reference (_HR. Tirmizi_).
   - DuitNow QR Infaq Card: Clean white tile housing DuitNow QR image (`img/surau_qr.jpeg`) titled _"IMBAS UNTUK MENYUMBANG"_ with Surau Seri Dahlia branding.

---

### 3. PAGE 2: ADMIN LOGIN (`/login`)

Redesign the login page to match the new luxury Islamic dark-emerald theme:

- Center card with blurred glassmorphism backdrop (`backdrop-blur-xl`), gold accent borders (`border-[#D4AF37]/30`), and Surau logo at the top inside a golden ring.
- Title: "Log Masuk" (Subtext: "Akses Pengurusan Surau Seri Dahlia").
- Inputs: Email (`E-mel`) and Password (`Kata Laluan`) with gold vector icons inside fields.
- Primary Action Button: "Log Masuk" in vibrant gold background with dark text and subtle hover elevation.
- Auth Logic: Connects to Firebase Auth (`signInWithEmailAndPassword`). Handles validation errors gracefully with red alert banners.
- Secondary Action: "← Kembali ke Paparan Utama" navigation link.

---

### 4. PAGE 3: ACTIVITY MANAGEMENT FORM (`/admin/activities`)

Redesign the admin portal form to align with the new design system:

- Auth Guard: Protected route; redirects unauthenticated users back to `/login`.
- Sync Status Badge: Header badge showing live Firebase connection state ("Bersama" / "Menyinkron..." / "Offline").
- Activity Entry Form (Create & Edit):
  - Field 1: Tarikh Aktiviti (`date` picker) with automated Day of Week auto-fill (`Hari: Isnin, Selasa, etc.`).
  - Field 2: Masa Option (Radio select: `Subuh (6:00 AM)`, `Maghrib (7:45 PM)`, `Selepas Isyak (8:30 PM)`, or `Lain-lain`).
    - If `Lain-lain` is selected, display custom 12-hour time pickers (`From Hour/Min/AM-PM` and `To Hour/Min/AM-PM`) converting to 24h internal strings (`lain_from`, `lain_to`).
  - Field 3: Tajuk Aktiviti (`text`).
  - Field 4: Penceramah / Peserta (`text`).
  - Field 5: Nota / Catatan (Optional `text`).
  - Action Buttons: "Daftar Aktiviti" (or "Simpan Kemaskini" when editing) and "Batal Edit".
- Real-Time Activity List (`Senarai Aktiviti Terkini`):
  - Displays all registered activities from Firestore ordered by `tarikh`.
  - Action buttons per item:
    - `Tangguh Aktiviti` / `Aktifkan Semula` (Toggles `is_batal` boolean in Firestore without deleting).
    - `Edit` (Populates form at the top for modification).
    - `Padam` (Deletes record with double confirmation prompt).
- Idle Session Logout: Auto-logouts inactive admins after 15 minutes of inactivity.

---

### 5. FIRESTORE DATA STRUCTURE

Ensure Firestore operations target the following collection schema:

- Collection: `activities`
  - `tarikh`: string ("YYYY-MM-DD")
  - `hari`: string ("Rabu", "Khamis", etc.)
  - `masa`: string ("Subuh", "7:45 PM", etc.)
  - `masa_option`: string ("subuh" | "maghrib" | "isyak" | "lain")
  - `lain_from`: string ("06:00", "19:45", etc.)
  - `lain_to`: string ("08:00", "21:45", etc.)
  - `tajuk`: string
  - `penceramah`: string
  - `nota`: string
  - `is_batal`: boolean (default: false)
  - `createdAt`: serverTimestamp()
  - `updatedAt`: serverTimestamp()
  - `expiresAt`: Timestamp (scheduled start time + 2 hours; configure this as the Firestore TTL field for the `activities` collection group)

### Automatic activity cleanup

Each new or edited activity writes an `expiresAt` timestamp two hours after its scheduled start time. In the Firebase console, enable a Firestore TTL policy for collection group `activities` using the `expiresAt` field. Firestore then deletes expired activity documents server-side, without relying on an open browser. TTL cleanup is asynchronous, so deletion may occur after the timestamp rather than exactly at that second.

Deliver a clean, production-ready, fully responsive React component architecture with smooth animations and complete Firebase integration.
I have attached the PRD PDF, original JavaScript source files (script.js, activity_form.js), and design screenshot references. Please analyze the attached images for pixel-perfect layout alignment and extract all precise logic from the PRD and JS files to build the React components.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
