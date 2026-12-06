# Kebijakan Keamanan (Security Policy)

**[English](SECURITY.md)** | **Bahasa Indonesia**

---

## Versi yang Didukung

Perbaikan keamanan dan pembaruan kompatibilitas Antigravity diberikan secara aktif untuk cabang rilis terbaru:

| Versi | Didukung | Catatan |
| :--- | :--- | :--- |
| `1.2.x` (`v1.2.0`+) | Ya | Dukungan aktif, perbaikan keamanan & penyelarasan Antigravity 2.38.0 |
| `1.0.x` | Tidak | Silakan perbarui ke `1.2.x` |

---

## Melaporkan Kerentanan Keamanan

**Harap jangan melaporkan celah keamanan melalui GitHub Issues, Pull Requests, atau Discussions yang bersifat publik.**

Jika Anda menemukan celah keamanan pada **Antigravity Theme+** (misalnya: bypass validasi origin IPC, path traversal pada pengelolaan media/cache, patching `app.asar` yang tidak aman, injeksi HTML/XSS pada Shadow DOM/panel statistik, atau eksekusi perintah/file sewenang-wenang), laporkan secara privat ke pengelola proyek:

- **Maintainer Utama GitHub:** [qyumassa@gmail.com](mailto:qyumassa@gmail.com)
- **Kontak Proyek:** [mfsavana@gmail.com](mailto:mfsavana@gmail.com)
- **GitHub Private Vulnerability Reporting:** Anda juga dapat memakai tombol **Security → Advisories → Report a vulnerability** pada repositori ini jika tersedia.

### Informasi yang Perlu Disertakan
1. **Versi terdampak** dari Antigravity Theme+ dan Antigravity Desktop (output `node cli/manage-theme-plus.cjs doctor`, dengan menyensor path pribadi bila perlu).
2. **Sistem Operasi** dan arsitektur perangkat.
3. **Langkah reproduksi yang jelas** atau Proof of Concept (PoC) minimal.
4. **Dampak kerentanan** serta file / channel IPC yang terkait.

### Komitmen Penanganan
- **Konfirmasi Awal:** Dalam waktu maksimal **48 jam** setelah laporan diterima.
- **Evaluasi & Perbaikan:** Kerentanan yang terkonfirmasi akan diprioritaskan untuk diperbaiki dan diverifikasi SHA-256 sebelum dipublikasikan.
- **Pengungkapan Terkoordinasi:** Harap beri waktu hingga perbaikan dirilis sebelum mempublikasikan detail teknisnya. Dengan izin Anda, kami dengan senang hati mencantumkan kredit penemu pada catatan rilis.

---

## Arsitektur & Batasan Keamanan

**Antigravity Theme+** berjalan sepenuhnya secara lokal tanpa dependensi npm pihak ketiga dan menerapkan batasan keamanan berikut:

1. **Integritas ASAR & Patching Aman ([`cli/manage-theme-plus.cjs`](cli/manage-theme-plus.cjs)):**
   - Memeriksa Electron fuse `EnableEmbeddedAsarIntegrityValidation` sebelum melakukan patch.
   - Memvalidasi sintaks seluruh skrip injeksi memakai `vm.Script` dan menghitung ulang hash blok SHA-256 untuk setiap entri ASAR.
   - Menyimpan arsip asli di `app.asar.theme-plus.backup`, mencatat checksum receipt di `app.asar.theme-plus.json`, serta melakukan penulisan atomik dengan *auto-rollback*.
2. **Pengamanan IPC Main-Process ([`src/main.js`](src/main.js)):**
   - Seluruh handler `theme-plus:*` menjalankan `assertOrigin(event)` untuk membatasi pemanggil hanya dari main-frame lokal `127.0.0.1` / `localhost` (menolak subframe/iframe maupun `<webview>`).
   - ID media dan ID percakapan disanitasi via `safeId()` serta `safeConvId()` untuk mencegah *path traversal*.
   - Impor media dibatasi pada whitelist ekstensi/MIME (`PNG`, `JPG`, `JPEG`, `WebP`, `GIF`, `SVG`, `AVIF`, `MP4`, `WebM`) dengan batas maksimum `150 MB`.
3. **Data Lokal & Bebas Telemetri:**
   - Wallpaper, cache video teroptimasi (`media-cache`), `preferences.json`, dan `chat-quota-ledger.json` hanya disimpan secara lokal di `%APPDATA%\Antigravity\theme-plus\` (atau folder `userData` sistem).
   - Chat Statistics hanya membaca file `.db` SQLite lokal dalam mode `readOnly: true` di dalam worker thread tanpa mengirim data apa pun ke server luar.

---

## Di Luar Cakupan

- Kerentanan yang berasal dari **Antigravity Desktop** atau **Electron** upstream itu sendiri (harap laporkan langsung ke Google / vendor resmi).
- Masalah pada build pihak ketiga yang dimodifikasi atau didistribusikan ulang di luar kode sumber resmi repositori ini.
- Masalah akibat pengguna menonaktifkan pemeriksaan integritas Electron atau memodifikasi file secara manual di luar alur CLI/UI resmi.
