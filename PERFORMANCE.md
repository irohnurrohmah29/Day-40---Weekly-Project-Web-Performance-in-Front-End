# Laporan Optimasi Web Performance — Rumah Sakit MedikaCare

## 1. Informasi Lingkungan & Kondisi Awal

- **URL / Route yang diaudit:** `http://localhost:4173/` (Halaman Utama / Direktori Pasien & Tenaga Medis)
- **Perintah Build & Start:** `npm run build && npm run preview`
- **Aksi Pengguna:** Memuat halaman awal (_initial page load_) tanpa interaksi tambahan.
- **Commit Awal (Before):** `[715f78d ]`
- **Commit Akhir (After):** `[2bda283]`
- **Repository GitHub:** https://github.com/irohnurrohmah29/Day-40---Weekly-Project-Web-Performance-in-Front-End
- **Versi Browser:** Google Chrome 159.0.0.0 (Windows 10 x64)
- **Profil Perangkat & Pengaturan Audit:** Lighthouse 13.6.0 | Mode: Navigation | Device: Mobile (Emulasi Moto G Power, 412×823) | Throttling: Simulated Throttling (Slow 4G, 4x CPU slowdown) | Kategori: Performance, Accessibility, SEO.

---

## 2. Analisis Masalah & Perbaikan Kode

### Temuan Masalah (Bukti Audit Awal)

Berdasarkan hasil audit Lighthouse awal (khususnya bagian _Diagnostics / Opportunities_ pada `unused-javascript`, `bootup-time`, dan `lcp-breakdown-insight`):

1. **Unused JavaScript pada Bundle Utama:** File bundle utama `index-DLCoAvEZ.js` berukuran transfer **88,9 KiB** dengan **37,2 KiB (42,2%)** kode JavaScript yang tidak langsung digunakan saat halaman beranda (`/`) dimuat, karena seluruh halaman aplikasi (`Login`, `Register`, dan `UserDetail`) di-_import_ secara statis di awal.
2. **Main-Thread & Element Render Delay:** Proses _parsing_ dan evaluasi seluruh komponen halaman dalam satu _bundle_ tunggal menyebabkan _Element Render Delay_ pada elemen LCP (`<h2 class="text-2xl md:text-3xl font-bold text-gray-800">Direktori Pasien & Tenaga Medis</h2>`) mencapai **152–217 ms**, serta sempat memicu lonjakan TBT hingga **97 ms** pada salah satu percobaan awal.

### Perbaikan Kode yang Diterapkan

- **File yang diubah:** `src/App.jsx`
- **Link Commit / Diff:** `https://github.com[ISI_HASH_COMMIT_AKHIR]`
- **Penjelasan Teknis:**
  Menerapkan **Route-Based Code Splitting** menggunakan `React.lazy()` dan `<Suspense>` pada rute-rute yang tidak langsung diakses saat _initial page load_ (`/login`, `/register`, dan `/user/:id`), sementara komponen rute utama (`Home`) tetap di-_import_ secara langsung agar langsung dirender tanpa jeda tambahan. Dengan pemecahan _chunk_ ini, browser hanya mengunduh dan mengeksekusi kode yang dibutuhkan oleh halaman beranda terlebih dahulu.

---

## 3. Perbandingan Hasil Audit (Before vs After)

### Tabel Hasil Pengukuran (3x Run per Kondisi)

| Metrik           |     Before 1      |     Before 2      |     Before 3      |     **Median Awal**     |      After 1      |      After 2      |      After 3      |    **Median Akhir**     |  **Selisih (Delta)**   |
| :--------------- | :---------------: | :---------------: | :---------------: | :---------------------: | :---------------: | :---------------: | :---------------: | :---------------------: | :--------------------: |
| **LCP** (ms / s) | 754,98 ms (0,8 s) | 754,94 ms (0,8 s) | 758,21 ms (0,8 s) | **`754,98 ms (0,8 s)`** | 758,87 ms (0,8 s) | 755,80 ms (0,8 s) | 756,03 ms (0,8 s) | **`756,03 ms (0,8 s)`** | **`+1,05 ms (0,0 s)`** |
| **CLS** (skor)   |         0         |         0         |         0         |         **`0`**         |         0         |         0         |         0         |         **`0`**         |        **`0`**         |
| **TBT** (ms)     |       0 ms        |       97 ms       |       9 ms        |       **`9 ms`**        |     18,57 ms      |       0 ms        |       23 ms       |     **`18,57 ms`**      |     **`+9,57 ms`**     |

_(Catatan: Selain Core Web Vitals di atas, ukuran transfer bundle JS utama turun dari **88,9 KiB** menjadi **85,3 KiB**, dan jumlah unused JavaScript pada bundle utama berkurang sebesar **~3,5 KiB**)._

### Dampak, Variasi Angka & Tradeoff

- **Dampak & Variasi:** Ukuran _bundle_ awal berkurang dan kode rute sekunder kini terpisah ke _chunk_ terpisah saat proses _build_ Vite. Selisih milidetik kecil pada median LCP (`+1,05 ms`, tetap konsisten di **0,8 s** dengan skor Performance **100**) dan variasi TBT antar-run (`0 ms` hingga `23 ms`) merupakan fluktuasi normal pada simulasi throttling CPU/jaringan lokal di perangkat Windows, serta adanya injeksi _content script_ ekstensi browser (`chrome-extension://...`) saat pengukuran berjalan.
- **Tradeoff:** Saat pengguna berpindah ke rute sekunder (`/user/:id`, `/login`, atau `/register`) untuk pertama kalinya, aplikasi akan menampilkan _fallback_ `"Memuat halaman..."` sesaat selama _chunk_ rute tersebut diunduh. Namun, karena ukuran _chunk_ tiap halaman sangat kecil (< 5 KB), transisi berlangsung nyaris instan dan pengalaman pengguna tetap mulus.

---

## 4. Pemeriksaan Fungsional, Aksesibilitas & SEO Pasca-Perbaikan

- **Alur Pengguna (Functional Check):** Seluruh fitur utama berjalan normal. Halaman beranda memuat daftar dokter/pasien dan layanan rumah sakit dari API tanpa error di Console, serta tombol **"Lihat Detail & Rekam Medis"** berhasil memuat halaman `/user/:id` melalui `<Suspense>` dengan lancar.
- **Pemeriksaan Aksesibilitas (Accessibility):** Skor Lighthouse Accessibility tetap stabil di **92**. Navigasi _keyboard_ menggunakan tombol `Tab` berjalan berurutan dari bagian `Navbar` hingga `Footer`, seluruh gambar memiliki atribut `alt`, dan struktur _heading_ berurutan dengan benar. _(Catatan diagnostik: Lighthouse masih mencatat peluang peningkatan kontras warna pada beberapa badge `text-teal-600` di atas `bg-teal-50` sebagai catatan perbaikan lanjutan)._
- **Pemeriksaan SEO:** Skor Lighthouse SEO tetap stabil di **83**. Tag `<title>Rumah Sakit MedikaCare</title>`, atribut `<html lang="id">`, struktur tautan _crawlable_, dan atribut `alt` pada gambar tetap terjaga tanpa regresi setelah perubahan kode. _(Catatan diagnostik: Lighthouse mencatat peluang penambahan tag `<meta name="description">` dan file `robots.txt` untuk iterasi berikutnya)._

---

## 5. Lampiran Bukti Audit & Langkah Reproduksi

### Lokasi Bukti Audit

Seluruh laporan mentah hasil audit Lighthouse (format JSON) disimpan di dalam repository pada folder `/docs/lighthouse-reports/`:

1. **Before Run 1:** `./docs/lighthouse-reports/before-1.json`
2. **Before Run 2:** `./docs/lighthouse-reports/before-2.json`
3. **Before Run 3:** `./docs/lighthouse-reports/before-3.json`
4. **After Run 1:** `./docs/lighthouse-reports/after-1.json`
5. **After Run 2:** `./docs/lighthouse-reports/after-2.json`
6. **After Run 3:** `./docs/lighthouse-reports/after-3.json`

### Langkah Reproduksi

1. Clone repository ini:
   ```bash
   git clone https://github.com/irohnurrohmah29/Day-40---Weekly-Project-Web-Performance-in-Front-End.git
   ```
2. Untuk menguji kondisi awal (_Before_), checkout ke commit awal:
   ```bash
   git checkout [ISI_HASH_COMMIT_AWAL]
   npm install
   npm run build && npm run preview
   ```
3. Buka `http://localhost:4173/` menggunakan Google Chrome (disarankan mode Incognito tanpa ekstensi aktif), buka DevTools (`F12`) -> tab **Lighthouse**, pilih Mode: **Navigation**, Device: **Mobile**, centang kategori **Performance, Accessibility, SEO**, lalu jalankan **Analyze page load** sebanyak 3 kali.
4. Untuk memverifikasi kondisi akhir (_After_), kembali ke branch `main` / commit akhir:
   ```bash
   git checkout main
   npm run build && npm run preview
   ```
   Ulangi langkah audit Lighthouse sebanyak 3 kali dan bandingkan nilai median LCP, CLS, dan TBT dengan tabel di atas.
