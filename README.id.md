<div align="center">

# Antigravity Theme+

**Full-Window Custom Wallpaper, Glassmorphism Frost, Inset Panel Layout, & Realtime Usage Widget untuk Antigravity Desktop**

[![License: AGPL v3](https://img.shields.io/badge/License-AGPLv3-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero-0ea5e9)](#keamanan--arsitektur)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20Linux%20%7C%20macOS*-64748b)](#dukungan-platform)

**[English](README.md)** | **Bahasa Indonesia**

</div>

---

**Antigravity Theme+** adalah mod kustomisasi tampilan *zero-dependency* untuk **Antigravity Desktop** (Electron). Mod ini menghadirkan dukungan wallpaper gambar maupun video loop secara menyeluruh ke seluruh area aplikasi, efek *Glassmorphism Frost* dengan kontrol granular, perataan panel *inset* yang presisi, serta widget pemantau kuota model secara *realtime*.

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Daftar Preset](#daftar-preset)
- [Instalasi Cepat (Windows)](#instalasi-cepat-windows)
- [Perintah CLI & NPM Scripts](#perintah-cli--npm-scripts)
- [Shortcut & Slash Command](#shortcut--slash-command)
- [Struktur Project](#struktur-project)
- [Keamanan & Arsitektur](#keamanan--arsitektur)
- [Troubleshooting & FAQ](#troubleshooting--faq)
- [Laporan Bug, Request Fitur, & Kontribusi](#laporan-bug-request-fitur--kontribusi)
- [Lisensi (GNU AGPLv3)](#lisensi-gnu-affero-general-public-license-v3)

---

## Fitur Utama

### 1. Theme+ & Glassmorphism Engine
- **7 Preset Tema Siap Pakai** + **Custom Accent Color** (color picker dengan opsi reset *Auto*).
- **Glassmorphism Frost:** Efek blur & transparansi kaca terpisah untuk panel utama dan **Chat Bar (Composer)** (`Apply Glassmorphism on Chat Bar`, slider *Opacity*, dan slider *Blur*).
- **Evergreen Frost & Snow Dust (2 Mode):** Pilih antara **Original (Antigravity)** (kristal es di sudut chat bar yang otomatis tetap tersedia meskipun event musiman berakhir) dan **Custom (Theme+)** (kilau frosted lembut + butiran salju jatuh di dalam Chat Bar), dapat diaktifkan/nonaktifkan kapan saja.
- **Typing Animation:** Animasi ketik ulang non-destruktif pada conversation yang dipilih di sidebar (dapat diaktifkan/nonaktifkan).
- **Synchronized UI:** Panel pengaturan Theme+ dan popup Usage secara otomatis menyelaraskan warna, radius, kontras border, dan efek glass sesuai preset aktif.

### 2. Full-Window Custom Wallpaper (Image & Video)
- **Format yang Didukung:** `PNG`, `JPG`, `JPEG`, `WebP`, `GIF`, `SVG`, `AVIF`, serta **Video Loop** (`MP4`, `WebM` — *Experimental*).
  > **Catatan Wallpaper Video (Experimental):** Fitur wallpaper video masih bersifat **experimental** dan dapat membuat penggunaan CPU lebih tinggi dari biasanya dibandingkan gambar statis (terutama saat konversi H.264 pertama kali atau pada GPU lama yang belum mendukung decoding hardware AV1/VP9).
- **2 Mode Area Cakupan:**
  - `Full Window (All Areas)` *(Default)* — Wallpaper tampil menyeluruh di belakang Title Bar, Sidebar, Chat Canvas, hingga Editor/Terminal Pane.
  - `Chat Canvas Only` — Wallpaper hanya diterapkan pada area chat utama.
- **Kontrol Visual Lengkap:** Slider *Opacity*, *BG Blur*, *Brightness*, *Saturation*, pilihan *Image Fit* (`Cover`, `Contain`, `Stretch`, `Original Size`), 9 posisi penempatan, *Randomize on Startup*, dan *Auto-Rotate* (`Off`, `5m`, `15m`, `30m`, `1h`).
- **Impor Mudah:** Mendukung file picker native, drag-and-drop langsung ke panel Theme+, atau menaruh file di folder media.

### 3. Inset Layout & Panel Boundaries
- **Floating Glass Title Bar:** Opsi upperbar melayang bergaya kaca dengan sinkronisasi otomatis warna dan tinggi kontrol jendela Windows (Minimize, Maximize/Restore, Close).
- **Presisi Antar-Panel:** Menyamakan tepi, gap, dan sudut membulat (*Corner Radius*) antara Sidebar kiri, Chat Canvas, dan Side Panel kanan — tetap sejajar saat sidebar atau side panel dibuka maupun ditutup.
- **Kontrol Border:** Opsi toggle *Inset Panel Borders*, tingkat kontras (*Subtle*, *Balanced*, *Crisp*), *Panel Gap* (`0–10px`), dan *Corner Radius* (`0–14px`).
- **Pembersihan UI Bawaan:** Menghilangkan artefak kotak hitam di belakang tombol *Pin/Delete* conversation, fade gradient berlebih, serta double-border pada code block dan chat composer.

### 4. Realtime Usage & Chat Statistics
- **Chip Usage di Title Bar (Weekly | 5h):** Menampilkan persentase 2 bagian (`W | 5h`) di pojok kanan atas sebelah tombol **Theme+** dengan indikator warna sesuai kondisi kuota (Biru `75–100%` → Hijau `50–74%` → Kuning `21–49%` → Merah `0–20%`).
- **Tombol Chat Statistics (di samping `⋮`):** Membuka panel analitik untuk percakapan aktif yang menampilkan token Input/Output/Cached/Thinking, jumlah Request & Turn, **grafik tren naik-turun per Turn / per Request (+ delta %)**, penggunaan Context Window request terakhir, serta akumulasi kuota `5h` & `Weekly` yang terpakai selama chat tersebut.
- **Hover Peek Instan:** Arahkan kursor ke chip Usage (~170ms) untuk mengintip detail kuota tanpa harus klik, atau klik untuk membuka/pin popup.
- **Filter Tampilan Chip:** Pilih untuk menampilkan `Both (Gemini & Claude)`, `Gemini Only`, atau `Claude / GPT Only` di tab **Usage**.
- **Auto-Refresh:** Interval `10s (Realtime)`, `15s`, `30s`, `60s`, atau `Manual Only`, ditambah refresh otomatis saat popup dibuka maupun setelah agent selesai berjalan.

### 5. Pembaruan di v1.2
- **Penyelarasan Penuh Antigravity 2.38.0:** Kompatibel dengan split chat `[data-tiling-pane]` (Panel Boundaries, glass card, dan statistik independen di tiap layar split), posisi tombol kontrol jendela (`Minimize`, `Maximize/Restore`, `Close`) di upperbar, highlight conversation terpilih (`[data-selected="true"]`), pill shortcut saat menahan `Ctrl`, deteksi judul breadcrumb, serta popup `/` (skills) & `@` yang tidak lagi terpotong di atas chat bar.
- **Evergreen Frost & Snow Dust (2 Mode):** Toggle aktif/nonaktif kapan saja + pilihan mode **Original (Antigravity)** (otomatis tetap tersedia walaupun event musiman selesai) dan **Custom (Theme+)**.
- **Chip Usage 2 Bagian (`Weekly | 5h`) + Indikator Warna Dinamis:** Tampilan 2 persentase kuota dengan ikon Lucide jendela, sinkronisasi `forceRefresh`, serta indikator warna sesuai sisa kuota (Biru → Hijau → Kuning → Merah).
- **Chat Statistics Per-Chat:** Tombol analitik di samping `⋮` untuk memantau token Input/Output/Cached/Thinking, Request & Turn, grafik tren naik-turun per Turn/Request (+ delta %), serta Limit & Context Used khusus per percakapan.
- **Optimasi Performa & Wallpaper Video (Experimental):** Pemisahan `MutationObserver` dari full CSS rewrite, SQLite worker thread + cache mtime/size, patch performa host Electron (`src/host-perf-patches.cjs`), auto-pause video saat jendela tidak fokus/minimize, serta konversi adaptif otomatis video berat ke H.264 60 FPS sesuai dukungan hardware *(Experimental — penggunaan CPU bisa lebih tinggi dibanding wallpaper gambar)*.

---

## Daftar Preset

| Preset | Gaya | Mode | Deskripsi |
| :--- | :--- | :--- | :--- |
| **Glassmorphism Frost** | `Glass` | Dark | Efek kaca modern dengan aksen biru lembut |
| **Glassmorphism Light** | `Glass` | Light | Varian terang dengan efek frost bersih |
| **Studio Dark** | `Classic` | Dark | Tampilan gelap minimalis yang netral & fokus |
| **Studio Light** | `Classic` | Light | Tampilan terang bersih untuk penggunaan siang hari |
| **Midnight Obsidian** | `Dark` | Dark | Hitam pekat kontras tinggi dengan aksen cyan |
| **Twilight Indigo** | `Dark` | Dark | Nuansa indigo malam yang nyaman di mata |
| **Velvet Mocha** | `Dark` | Dark | Warna gelap hangat dengan aksen lavender lembut |

---

## Instalasi Cepat (Windows)

### Prasyarat
- **Node.js 18+** terpasang dan tersedia di `PATH` ([nodejs.org](https://nodejs.org/)).
- **Antigravity Desktop** sudah terpasang di sistem Anda.

### Pilihan 1: Install via URL (Paling Praktis — One-Liner)
Jalankan di **PowerShell** (Windows):
```powershell
irm https://raw.githubusercontent.com/Qanz4Ever/Antigravity-Theme-Plus/main/scripts/install.ps1 | iex
```

Untuk restore ke Antigravity original via URL:
```powershell
$env:AGY_TP_ACTION = 'restore'; irm https://raw.githubusercontent.com/Qanz4Ever/Antigravity-Theme-Plus/main/scripts/install.ps1 | iex
```

<details>
<summary>Installer via URL untuk Linux / macOS (unsigned)</summary>

```bash
curl -fsSL https://raw.githubusercontent.com/Qanz4Ever/Antigravity-Theme-Plus/main/scripts/install.sh | bash
```

Restore via URL:
```bash
curl -fsSL https://raw.githubusercontent.com/Qanz4Ever/Antigravity-Theme-Plus/main/scripts/install.sh | AGY_TP_ACTION=restore bash
```

</details>

### Pilihan 2: Control Manager (Direkomendasikan untuk Offline / Lokal)
Jalankan **[`ThemePlus-Manager.bat`](ThemePlus-Manager.bat)** untuk mengakses menu lengkap dalam satu jendela:
- Install / Update Theme+ (otomatis cek proses & dry-run verify sebelum patching)
- Restore Original Antigravity (Standard atau Clean Restore)
- Dry-Run Verify & Integrity Check
- System Doctor & Deteksi Path
- Buka Folder Wallpaper langsung di Windows Explorer
- Reset Pengaturan ke Default (wallpaper tetap aman)
- Jalankan Self-Test & Launch Antigravity

### Pilihan 3: One-Click Install / Restore
- **Install / Update:** Jalankan **[`install.bat`](install.bat)** — skrip akan mendeteksi jika `Antigravity.exe` masih berjalan (menawarkan tutup otomatis agar `app.asar` tidak terkunci), memverifikasi integritas arsip, menerapkan patch, dan menawarkan untuk langsung membuka Antigravity.
- **Restore Original:** Jalankan **[`restore.bat`](restore.bat)** untuk memilih *Standard Restore*, *Clean Restore* (sekalian menghapus file `.theme-plus.backup` & receipt), atau *Restore + Reset Preferences*.

> **Tips Instalasi Kustom / Portable:** Anda dapat *drag & drop* folder instalasi Antigravity atau file `app.asar` ke atas `install.bat`, `restore.bat`, atau `ThemePlus-Manager.bat` (atau memilih opsi `[9] Set Custom Antigravity Path` di Manager).

---

## Perintah CLI & NPM Scripts

CLI lintas platform tersedia di [`cli/manage-theme-plus.cjs`](cli/manage-theme-plus.cjs) (atau via `npm run <script>`):

| Perintah CLI | NPM Script | Fungsi |
| :--- | :--- | :--- |
| `node cli/manage-theme-plus.cjs install [path]` | `npm run install-mod` | Pasang atau perbarui Theme+ ke `app.asar` |
| `node cli/manage-theme-plus.cjs restore [path]` | `npm run restore` | Kembalikan `app.asar` asli dari backup terverifikasi |
| `node cli/manage-theme-plus.cjs restore --clean` | `npm run restore:clean` | Restore + hapus file backup & receipt |
| `node cli/manage-theme-plus.cjs status [path]` | `npm run status` | Cek status instalasi & kompatibilitas versi |
| `node cli/manage-theme-plus.cjs verify [path]` | `npm run verify` | Dry-run rebuild ASAR & validasi hash SHA-256 tanpa menulis file |
| `node cli/manage-theme-plus.cjs doctor [path]` | `npm run doctor` | Diagnosa lengkap (Node, Fuse, proses aktif, media, dry-run) |
| `node cli/manage-theme-plus.cjs paths [--json\|--exe\|--data]` | `npm run paths` | Tampilkan path terdeteksi (`app.asar`, `.exe`, data folder) |
| `node cli/manage-theme-plus.cjs reset-prefs` | `npm run reset-prefs` | Backup lalu reset `preferences.json` ke default |
| `node tests/verify.test.cjs` | `npm test` | Jalankan suite uji sintaks & dry-run ASAR repack |

---

## Shortcut & Slash Command

Di dalam aplikasi Antigravity, gunakan pintasan keyboard atau ketik langsung di kolom chat:

| Aksi | Shortcut | Slash Command | Tombol UI |
| :--- | :--- | :--- | :--- |
| Buka / Tutup Panel **Theme+** | `Ctrl+Alt+W` *(macOS: `⌥⌘W`)* | `/theme+`, `/themeplus`, `/wallpaper`, `/bg` | Tombol **Theme+** di kanan atas |
| Buka / Tutup Popup **Usage** | `Ctrl+Alt+U` *(macOS: `⌥⌘U`)* | `/usage` | Chip **Usage** di kanan atas |
| Buka / Tutup **Chat Statistics** | `Ctrl+Alt+S` *(macOS: `⌥⌘S`)* | `/stats` | Ikon grafik di samping `⋮` |
| Kontrol Cepat Wallpaper | — | `/bg on`, `/bg off`, `/bg random` | Tab **Wallpaper** |
| Tutup Panel / Popup Aktif | `Esc` | — | Tombol **Close** / klik luar |

---

## Struktur Project

```text
Antigravity-Theme-Plus/
├── README.md                 # Dokumentasi (English - Default)
├── README.id.md              # Dokumentasi (Bahasa Indonesia)
├── ThemePlus-Manager.bat     # Menu interaktif all-in-one (Windows)
├── install.bat               # Smart installer & updater (Windows)
├── restore.bat               # Smart restorer dengan pilihan mode (Windows)
├── cli/
│   └── manage-theme-plus.cjs # Engine CLI, backup/receipt, fuse & SHA-256 verifier
├── scripts/
│   ├── install.ps1           # Web installer / restorer PowerShell via URL
│   └── install.sh            # Web installer Linux / macOS via URL
├── src/
│   ├── host-perf-patches.cjs # Patch performa opsional untuk ASAR Electron Antigravity
│   ├── main.js               # Main-process IPC, media store, SQLite worker, & chrome sync
│   └── renderer.js           # Theme+, wallpaper stage, layout engine, Stats & Usage UI
├── tests/
│   ├── host-perf.test.cjs    # Uji patch performa ASAR host
│   └── verify.test.cjs       # Uji sintaks JS & dry-run ASAR integrity repack
├── package.json              # Metadata paket & npm scripts
├── LICENSE                   # Teks resmi GNU Affero General Public License v3.0
├── CODE_OF_CONDUCT.md        # Kode Etik Komunitas (English)
├── CODE_OF_CONDUCT.id.md     # Kode Etik Komunitas (Bahasa Indonesia)
├── CONTRIBUTING.md           # Panduan Kontribusi (English)
├── CONTRIBUTING.id.md        # Panduan Kontribusi (Bahasa Indonesia)
├── SECURITY.md               # Kebijakan Keamanan (English)
├── SECURITY.id.md            # Kebijakan Keamanan (Bahasa Indonesia)
├── .gitignore
└── .gitattributes
```

---

## Keamanan & Arsitektur

- **Zero External Dependencies:** Dibangun sepenuhnya memakai Node.js standard library dan Web/Electron API tanpa paket pihak ketiga.
- **Verifikasi Pra-Patch Ketat:**
  1. Memeriksa Electron ASAR integrity fuse (`EnableEmbeddedAsarIntegrityValidation`) sebelum menyentuh arsip.
  2. Memvalidasi seluruh skrip injeksi dengan parser `vm.Script`.
  3. Menghitung ulang hash SHA-256 setiap blok file di header ASAR baru.
  4. Menggunakan penulisan file sementara dan *atomic rename* dengan *auto-rollback* jika terjadi kegagalan I/O.
- **Backup Otomatis:** File asli selalu diamankan di `app.asar.theme-plus.backup` beserta checksum receipt di `app.asar.theme-plus.json`.
- **Penyimpanan Data Terisolasi:** Wallpaper dan `preferences.json` disimpan di folder user data Antigravity (`%APPDATA%\Antigravity\theme-plus\`), sehingga tidak hilang ketika Antigravity melakukan update atau saat Anda melakukan install/restore ulang mod.
- **Validasi IPC Ketat:** Handler IPC di [`src/main.js`](src/main.js) memvalidasi origin frame lokal, ukuran file maksimal (`150 MB`), ekstensi MIME, dan sanitasi nama file terhadap path traversal. Untuk pelaporan kerentanan, lihat [**Kebijakan Keamanan**](SECURITY.id.md).

### Dukungan Platform
- **Windows:** Didukung penuh (termasuk auto-detect lokasi instalasi, smart `.bat` runners, dan sinkronisasi Windows Title Bar Overlay).
- **Linux:** Didukung penuh melalui CLI (`node cli/manage-theme-plus.cjs install`).
- **macOS (`*`):** Hanya didukung untuk build yang tidak ditandatangani (*unsigned*); bundle macOS yang memiliki *code signature* resmi akan diblokir secara otomatis agar integritas tanda tangan aplikasi tidak rusak.

---

## Troubleshooting & FAQ

- **Installer gagal dengan error `EBUSY` / file locked?**
  Pastikan Antigravity sudah benar-benar tertutup termasuk ikon di *System Tray*. Gunakan opsi `[1] Close Antigravity automatically` pada [`install.bat`](install.bat) atau [`ThemePlus-Manager.bat`](ThemePlus-Manager.bat).
- **Mod hilang setelah Antigravity update otomatis?**
  Update aplikasi mengganti `app.asar` dengan versi baru. Cukup jalankan [`install.bat`](install.bat) kembali — installer otomatis membuat backup versi terbaru dan mempertahankan seluruh wallpaper serta setting Anda.
- **Ingin menghapus mod secara bersih?**
  Jalankan [`restore.bat`](restore.bat) lalu pilih opsi `[2] Clean Restore` (atau `node cli/manage-theme-plus.cjs restore --clean`).
- **Ingin mereset tampilan ke awal tanpa menghapus koleksi wallpaper?**
  Jalankan `node cli/manage-theme-plus.cjs reset-prefs` atau pilih opsi `[7] Reset Theme+ Settings` di `ThemePlus-Manager.bat`.

---

## Laporan Bug, Request Fitur, & Kontribusi

### Melaporkan Bug & Request Fitur
Menemukan bug, masalah kompatibilitas versi Antigravity, atau punya ide fitur baru? Silakan **buka Issue baru** di repositori atau hubungi langsung via email:
- **Email:** [mfsavana@gmail.com](mailto:mfsavana@gmail.com)

Agar lebih mudah diproses dan dilacak, gunakan awalan **tag** pada judul Issue atau subjek email sesuai kategori:

| Tag | Kapan Digunakan | Contoh Judul |
| :--- | :--- | :--- |
| `[BUG]` | Bug tampilan, crash, error CLI, atau fitur tidak berjalan | `[BUG] Panel kanan bergeser saat mode light` |
| `[FEATURE]` | Usulan fitur atau preset baru | `[FEATURE] Tambah preset tema Nord` |
| `[ENHANCEMENT]` | Penyempurnaan UX, performa, atau kontrol yang sudah ada | `[ENHANCEMENT] Tambah shortcut pause video` |
| `[DOCS]` | Perbaikan atau penambahan dokumentasi | `[DOCS] Tambah panduan install Linux` |
| `[QUESTION]` | Pertanyaan penggunaan atau konfigurasi | `[QUESTION] Cara pindah lokasi folder media` |

> **Tips Laporan `[BUG]`:** Sertakan versi Antigravity (bisa dicek lewat `node cli/manage-theme-plus.cjs doctor`), sistem operasi, langkah reproduksi singkat, dan screenshot bila terkait tampilan.

### Kontribusi (Pull Request Dipersilakan)
Kontribusi sangat terbuka dan disambut baik! Sebelum berpartisipasi, harap membaca [**Kode Etik Kontributor (Code of Conduct)**](CODE_OF_CONDUCT.id.md) dan [**Panduan Kontribusi**](CONTRIBUTING.id.md). Jika ingin ikut memperbaiki bug, menambah preset, atau mengembangkan fitur baru:
1. **Fork** repositori ini dan buat branch baru dari `main` (misalnya `feat/nama-fitur` atau `fix/nama-bug`).
2. Pastikan perubahan berjalan bersih dengan menjalankan:
   ```powershell
   node tests/verify.test.cjs
   node tests/host-perf.test.cjs
   node cli/manage-theme-plus.cjs verify
   ```
3. Buka **Pull Request** mengikuti template repositori dengan deskripsi perubahan serta hasil pengujiannya *(tetap mengikuti lisensi GNU AGPLv3)*.

---

## Lisensi (GNU Affero General Public License v3)

`Copyright (C) 2026 MFSAVANA (Qanz4Ever) & Contributors`

Proyek ini dilisensikan di bawah **GNU Affero General Public License Version 3 (AGPL-3.0-or-later)** — lihat file lengkap di [`LICENSE`](LICENSE).

Secara ringkas sesuai ketentuan **GNU AGPLv3**:
- **Hak Cipta & Atribusi Tetap Terjaga:** Siapa pun yang menggunakan, memodifikasi, mendistribusikan ulang, atau membuat *fork* dari proyek ini **wajib mempertahankan pemberitahuan hak cipta asli** dan lisensi AGPLv3 pada kode sumber serta karya turunannya.
- **Strong Copyleft + Network Provision:** Setiap modifikasi, *fork*, atau karya turunan yang didistribusikan (maupun dijalankan sebagai layanan jaringan bagi pengguna lain) **wajib tetap dirilis di bawah lisensi GNU AGPLv3** dengan kode sumber lengkap yang tersedia terbuka.
- **Tidak Ada Garansi:** Perangkat lunak ini disediakan *"as is"* tanpa garansi apa pun sebagaimana diatur dalam Pasal 15 & 16 GNU AGPLv3.
