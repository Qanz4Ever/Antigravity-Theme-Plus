# Kode Etik Kontributor (Code of Conduct)

**[English](CODE_OF_CONDUCT.md)** | **Bahasa Indonesia**

---

## Komitmen Kami

Kami sebagai anggota, kontributor, dan pengelola proyek berkomitmen untuk menjadikan partisipasi di komunitas **Antigravity Theme+** sebagai pengalaman yang bebas dari pelecehan bagi semua orang, tanpa memandang usia, ukuran tubuh, disabilitas yang tampak maupun tidak tampak, etnis, karakteristik biologis, identitas dan ekspresi gender, tingkat pengalaman, pendidikan, status sosial ekonomi, kewarganegaraan, penampilan, ras, kasta, warna kulit, agama, maupun identitas dan orientasi seksual.

Kami berkomitmen untuk bertindak dan berinteraksi dengan cara yang membangun komunitas yang terbuka, ramah, beragam, inklusif, dan sehat.

## Standar Perilaku Kami

Contoh perilaku yang mendukung terciptanya lingkungan komunitas yang positif meliputi:

- Menunjukkan empati dan kebaikan terhadap sesama
- Menghargai perbedaan pendapat, sudut pandang, dan pengalaman
- Memberikan dan menerima masukan yang membangun dengan lapang dada
- Bertanggung jawab dan meminta maaf kepada pihak yang terdampak atas kesalahan kita, serta belajar dari pengalaman tersebut
- Mengutamakan kepentingan bersama komunitas, bukan semata-mata ego pribadi

Contoh perilaku yang tidak dapat diterima meliputi:

- Penggunaan bahasa atau konten bernuansa seksual, serta perhatian atau ajakan seksual dalam bentuk apa pun
- Trolling, komentar menghina/merendahkan, serta serangan pribadi atau politis
- Pelecehan secara publik maupun pribadi
- Mempublikasikan informasi pribadi orang lain (seperti alamat fisik atau email) tanpa izin eksplisit
- Perilaku lain yang secara wajar dianggap tidak pantas dalam lingkungan kerja kolaboratif profesional

## Tanggung Jawab Khusus Proyek Mod (Keamanan, Privasi & Atribusi)

Karena **Antigravity Theme+** memodifikasi arsip aplikasi desktop Electron (`app.asar`) serta membaca metadata workspace lokal, seluruh kontributor dan anggota komunitas juga wajib menjaga aturan khusus berikut:

1. **Dilarang Menyisipkan Patch Berbahaya atau Backdoor:** Jangan mengirimkan atau menyebarkan kode terobfuskasi, telemetri tersembunyi, pencurian kredensial/token, payload eksekusi jarak jauh, maupun modifikasi `app.asar` yang tidak aman. Seluruh pemeriksaan keamanan dan integritas di `cli/manage-theme-plus.cjs` serta `src/main.js` (termasuk validasi origin lokal dan sanitasi path) tidak boleh dilewati atau dilemahkan.
2. **Menjaga Privasi Pengguna & Token Lokal:** Jangan meminta pengguna membagikan database lokal mentah, kredensial akun, token CSRF, atau transkrip percakapan sensitif di Issue atau Pull Request publik. Sensor data pribadi pada tangkapan layar maupun log.
3. **Kejujuran Afiliasi (Non-Official):** **Antigravity Theme+** adalah mod komunitas independen dan tidak resmi. Kontributor dilarang mengklaim Theme+ maupun build pihak ketiga sebagai rilis resmi Google atau tim Antigravity.
4. **Integritas Lisensi & Atribusi:** Patuhi lisensi **GNU Affero General Public License v3.0 (AGPL-3.0-or-later)** ([`LICENSE`](LICENSE)). Pertahankan pemberitahuan hak cipta asli dan sediakan kode sumber secara terbuka jika mendistribusikan versi modifikasi.

## Tanggung Jawab Penegakan Aturan

Pengelola proyek bertanggung jawab untuk menjelaskan serta menegakkan standar perilaku yang dapat diterima dan akan mengambil langkah korektif yang adil serta proporsional terhadap perilaku yang dianggap tidak pantas, mengancam, menyinggung, atau merugikan.

Pengelola proyek berhak dan bertanggung jawab untuk menghapus, menyunting, atau menolak komentar, commit, kode, suntingan wiki, issue, maupun kontribusi lain yang tidak sejalan dengan Kode Etik ini, serta menyampaikan alasan keputusan moderasi apabila diperlukan.

## Ruang Lingkup

Kode Etik ini berlaku di seluruh ruang komunitas proyek (GitHub Issues, Pull Requests, Discussions, kanal rilis, dan kolaborasi fork), serta berlaku ketika seseorang secara resmi mewakili proyek atau komunitas di ruang publik.

## Pelaporan Pelanggaran

Kejadian perilaku kasar, melecehkan, tidak dapat diterima — maupun temuan keamanan terkait kontribusi kode — dapat dilaporkan kepada pengelola proyek melalui email:

- **Maintainer Utama GitHub:** [qyumassa@gmail.com](mailto:qyumassa@gmail.com)
- **Kontak Proyek:** [mfsavana@gmail.com](mailto:mfsavana@gmail.com)

Setiap laporan akan ditinjau dan ditindaklanjuti secara cepat, adil, dan rahasia. Pengelola proyek wajib menjaga privasi serta keamanan pelapor insiden.

## Pedoman Penindakan

Pengelola proyek mengikuti Pedoman Dampak Komunitas berikut dalam menentukan konsekuensi atas pelanggaran Kode Etik:

### 1. Koreksi
**Dampak Komunitas:** Penggunaan bahasa yang tidak pantas atau perilaku lain yang dianggap tidak profesional maupun tidak diinginkan di komunitas.
**Konsekuensi:** Peringatan tertulis secara pribadi dari pengelola proyek yang menjelaskan pelanggaran serta alasan ketidaksesuaiannya. Permintaan maaf terbuka dapat diminta bila perlu.

### 2. Peringatan
**Dampak Komunitas:** Pelanggaran melalui satu insiden atau rangkaian tindakan berulang.
**Konsekuensi:** Peringatan resmi disertai konsekuensi bila berlanjut. Dilarang berinteraksi dengan pihak terkait maupun penegak Kode Etik dalam jangka waktu tertentu. Pelanggaran atas ketentuan ini dapat berujung pemblokiran sementara atau permanen.

### 3. Pemblokiran Sementara
**Dampak Komunitas:** Pelanggaran serius terhadap standar komunitas, termasuk perilaku tidak pantas yang terus berulang.
**Konsekuensi:** Pemblokiran sementara dari seluruh interaksi dan komunikasi publik di komunitas selama periode tertentu. Pelanggaran selama masa ini dapat berujung pemblokiran permanen.

### 4. Pemblokiran Permanen
**Dampak Komunitas:** Menunjukkan pola pelanggaran standar komunitas yang berkelanjutan, pelecehan terhadap individu, penyerangan/perendahan kelompok tertentu, atau dengan sengaja menyebarkan kode mod berbahaya/backdoor.
**Konsekuensi:** Pemblokiran permanen dari seluruh interaksi publik di dalam komunitas.

## Atribusi

Kode Etik ini diadaptasi dari [Contributor Covenant](https://www.contributor-covenant.org) versi 2.1, yang tersedia di [https://www.contributor-covenant.org/version/2/1/code_of_conduct.html](https://www.contributor-covenant.org/version/2/1/code_of_conduct.html).
