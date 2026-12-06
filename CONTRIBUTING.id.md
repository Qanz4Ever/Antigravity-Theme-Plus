# Panduan Kontribusi Antigravity Theme+

**[English](CONTRIBUTING.md)** | **Bahasa Indonesia**

Terima kasih sudah ikut berkontribusi mengembangkan **Antigravity Theme+**! Sebelum membuka Issue atau Pull Request, harap baca [**Kode Etik Kontributor (Code of Conduct)**](CODE_OF_CONDUCT.id.md) dan ikuti aturan teknis di bawah ini.

---

## Aturan Teknis Utama

1. **Zero External Dependencies:** Theme+ hanya boleh menggunakan **modul bawaan Node.js 18+** serta **Web / Electron API** standar. Jangan menambahkan paket npm eksternal atau folder `node_modules`.
2. **Keamanan & Integritas ASAR Ketat:**
   - Jangan melemahkan atau melewati pemeriksaan Electron ASAR integrity fuse (`EnableEmbeddedAsarIntegrityValidation`) di [`cli/manage-theme-plus.cjs`](cli/manage-theme-plus.cjs).
   - Jangan melemahkan validasi `assertOrigin(event)`, `safeId()`, `safeConvId()`, whitelist MIME, atau batas ukuran payload di [`src/main.js`](src/main.js).
   - Dilarang menyisipkan kode terobfuskasi, eksekusi jarak jauh, telemetri tersembunyi, maupun pencurian token/kredensial.
3. **Host Patch Harus Tangguh:** Setiap perubahan pada [`src/host-perf-patches.cjs`](src/host-perf-patches.cjs) wajib terverifikasi anchor-nya, bersifat idempotent, aman melakukan *graceful skip* bila struktur Antigravity berubah, dan diuji di [`tests/host-perf.test.cjs`](tests/host-perf.test.cjs).
4. **Kompatibilitas UI & Tema:** Perubahan tampilan di [`src/renderer.js`](src/renderer.js) harus bekerja baik di mode Dark & Light, mode cakupan `Full Window` & `Chat Canvas Only`, serta layout split chat (`[data-tiling-pane]`).

---

## Arsitektur Proyek

- [`cli/manage-theme-plus.cjs`](cli/manage-theme-plus.cjs) — Engine patching ASAR non-destruktif, penghitung ulang hash blok SHA-256, pemeriksa fuse, pengelola backup/receipt, dan utilitas diagnostik `doctor`.
- [`src/main.js`](src/main.js) — Handler IPC main-process (`theme-plus:*`), manajemen media lokal & metadata video, sinkronisasi fokus `BaseWindow`, window chrome overlay, serta SQLite/protobuf worker thread.
- [`src/renderer.js`](src/renderer.js) — Panel kontrol Shadow DOM, stage wallpaper & optimasi video adaptif, engine CSS glassmorphism & panel layout, Evergreen Frost & Snow Dust, chip Usage, dan Chat Statistics per-chat.
- [`src/host-perf-patches.cjs`](src/host-perf-patches.cjs) — Patch performa terverifikasi anchor untuk modul Electron bawaan Antigravity.
- [`tests/verify.test.cjs`](tests/verify.test.cjs) — Validasi sintaks skrip (`vm.Script`) dan uji dry-run inspect/repack ASAR.
- [`tests/host-perf.test.cjs`](tests/host-perf.test.cjs) — Uji fungsional & idempotensi untuk host performance patches.

---

## Setup Pengembangan Lokal

1. **Fork & Clone** dari branch `main`:
   ```powershell
   git clone https://github.com/Qanz4Ever/Antigravity-Theme-Plus.git
   cd Antigravity-Theme-Plus
   git checkout -b feat/nama-fitur-anda
   ```
2. **Cek Lingkungan Lokal:**
   ```powershell
   node cli/manage-theme-plus.cjs doctor
   ```
3. **Uji Aman Tanpa Mengubah `app.asar` Aktif:**
   Gunakan mode verifikasi dry-run terlebih dahulu selama pengembangan:
   ```powershell
   node cli/manage-theme-plus.cjs verify
   ```
4. **Uji Langsung di Antigravity Desktop:**
   - Tutup **Antigravity Desktop** sepenuhnya (termasuk ikon di System Tray).
   - Jalankan `node cli/manage-theme-plus.cjs install` (atau [`install.bat`](install.bat)).
   - Untuk mengembalikan `app.asar` asli secara bersih: jalankan `node cli/manage-theme-plus.cjs restore` (atau [`restore.bat`](restore.bat)).

---

## Verifikasi Wajib Sebelum Membuka PR

Seluruh perintah berikut wajib lulus dengan exit code `0` setelah edit terakhir:

```powershell
node tests/verify.test.cjs
node tests/host-perf.test.cjs
node cli/manage-theme-plus.cjs verify
```

Jika Anda menambah kontrol UI baru, channel IPC, atau host patch, sertakan assertion/test baru di [`tests/verify.test.cjs`](tests/verify.test.cjs) atau [`tests/host-perf.test.cjs`](tests/host-perf.test.cjs).

---

## Panduan Commit & Pull Request

- **Format Commit:** Gunakan **Conventional Commits**:
  - `feat: ...` (fitur baru)
  - `fix: ...` (perbaikan bug)
  - `perf: ...` (peningkatan performa)
  - `docs: ...` (dokumentasi)
  - `refactor: ...` (perapihan kode tanpa ubah perilaku)
  - `test: ...` (penambahan/perbaikan test)
  - `chore: ...` (pemeliharaan / rilis)
- **PR Terfokus:** Jaga perubahan tetap minimal dan terfokus pada satu topik. Sertakan screenshot sebelum/sesudah untuk perubahan UI atau layout.
- **Privasi di Issue & PR:** Jangan pernah menyertakan token autentikasi, file `.db` percakapan mentah, atau path sensitif pada log maupun tangkapan layar.
- **Laporan Keamanan:** Laporkan celah keamanan atau patch mencurigakan secara privat melalui email ke [qyumassa@gmail.com](mailto:qyumassa@gmail.com) atau [mfsavana@gmail.com](mailto:mfsavana@gmail.com).

---

## Lisensi

Dengan berkontribusi pada **Antigravity Theme+**, Anda menyetujui bahwa kontribusi Anda dilisensikan di bawah **GNU Affero General Public License v3.0 (AGPL-3.0-or-later)** — lihat [`LICENSE`](LICENSE).
