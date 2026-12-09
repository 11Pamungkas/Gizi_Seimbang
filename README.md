# Gizi Seimbang

Aplikasi mobile dan web untuk menghitung kebutuhan gizi harian, menyusun program diet, dan memantau perkembangannya. Dibuat dengan [Expo](https://expo.dev) (React Native) dan TypeScript, sehingga satu kode berjalan di Android, iOS (lewat Expo Go), dan browser. Proyek ini dibuat dengan [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

> Bukan pengganti saran dokter atau ahli gizi. Semua hasil adalah perkiraan umum untuk orang dewasa sehat.

## Deskripsi

Banyak orang ingin mencapai berat badan ideal tetapi tidak tahu berapa kalori, karbohidrat, dan protein yang sebenarnya dibutuhkan setiap hari. Gizi Seimbang menghitung target itu dengan rumus yang jelas, lalu membantu pengguna menjalankan dan memantau programnya dengan bahan makanan dan contoh menu yang dekat dengan keseharian di Indonesia.

Seluruh data tersimpan di perangkat pengguna. Tidak ada server, akun, maupun database online.

## Fitur

- **Kebutuhan**: hitung target kalori, karbohidrat, protein, dan berat badan ideal dari usia, tinggi, berat, aktivitas, dan tujuan. Disertai saran makanan Indonesia dengan foto.
- **Catat makanan**: pilih makanan dari daftar makanan Indonesia, tambah porsi, dan lihat total kalori, karbohidrat, protein, dan lemak.
- **Program diet**: buat program dengan target berat dan lama program. Ada skrining keamanan, target kalori dan makro, saran makan, dan olahraga pendukung.
- **Check-in harian**: centang lima kegiatan harian (sarapan, makan siang, makan malam, air minum, olahraga). Lihat kepatuhan, streak, kalender 14 hari, dan evaluasi otomatis.
- **Berat badan**: catat berat badan, lihat progres menuju target, dan riwayat perubahannya.
- **Edukasi dan Pencegahan Penyakit**: lima topik berbentuk slide (diabetes, hipertensi dan jantung, obesitas, asam urat dan ginjal, serta Isi Piringku).
- **Pengingat harian**: notifikasi lokal pukul 07.00, 19.00, dan 21.00 (hanya Android dan iOS).
- **Mode tampilan**: Terang, Gelap, atau Otomatis mengikuti pengaturan perangkat.
- **Responsif**: satu kolom di ponsel, dua kolom di laptop.

## Cara menggunakan aplikasi

### 1. Buka aplikasi

Saat pertama dibuka, aplikasi menampilkan logo Gizi Seimbang, lalu lima langkah panduan singkat. Tekan **Lanjut** untuk berpindah langkah, **Lewati** untuk menutup panduan, atau **Jangan tampilkan lagi** di langkah terakhir. Panduan bisa dibuka lagi kapan saja lewat menu (**Cara menggunakan aplikasi**).

### 2. Berpindah halaman

Tekan tombol menu hijau berbentuk kotak di pojok kanan atas. Panel menu berisi lima halaman, pilihan tampilan (Terang, Gelap, Otomatis), dan tombol panduan. Titik merah muncul jika check-in hari ini belum selesai.

### 3. Hitung kebutuhan gizi (halaman Kebutuhan)

1. Pilih jenis kelamin.
2. Isi usia (18 sampai 80 tahun), tinggi (120 sampai 220 cm), dan berat (30 sampai 250 kg).
3. Pilih aktivitas harian dan tujuan: turunkan, jaga, atau naikkan berat badan.
4. Tekan **Hitung kebutuhan**. Hasilnya berupa energi harian, karbohidrat, protein, lemak, porsi per makan, dan berat badan ideal.
5. Di bawah hasil ada saran makanan (sentuh kartu atau arahkan kursor untuk melihat cara masak) dan contoh menu sehari.

### 4. Catat makanan (halaman Catat makanan)

Pilih makanan yang Anda makan, atur porsinya, dan lihat total kalori serta zat gizinya. Gunakan tombol reset untuk mengosongkan catatan.

### 5. Buat program diet (halaman Program diet)

1. Isi nama panggilan (boleh kosong), profil, aktivitas, dan tujuan.
2. Isi target berat badan dan lama program. Lama program disarankan otomatis (sekitar 0,5 kg per minggu, maksimal 1 kg per minggu).
3. Jawab pertanyaan kesehatan: sedang hamil atau menyusui, dan kondisi kesehatan yang Anda miliki.
4. Tekan **Buat program diet**. Aplikasi menjalankan skrining keamanan. Program tidak dibuat untuk usia di bawah 18 tahun, ibu hamil atau menyusui, dan BMI kurus dengan tujuan menurunkan berat badan.
5. Jika lolos, Anda mendapat BMR, TDEE, BMI, target kalori, target makro, saran makan, dan olahraga pendukung. Tekan **Ubah program** untuk mengubahnya.

### 6. Check-in setiap hari (halaman Check-in harian)

- Centang kegiatan yang sudah Anda jalankan hari ini. Status hari itu berubah otomatis: selesai, sebagian, terlewat, atau jeda.
- **Tandai semua selesai** mencentang kelima kegiatan sekaligus. **Ambil jeda hari ini** dipakai saat sakit atau bepergian, dan hari jeda tidak dihitung ke kepatuhan.
- Hari yang lewat tanpa check-in otomatis ditandai terlewat saat aplikasi dibuka.
- Lihat kepatuhan, streak, kalender 14 hari, dan evaluasi mingguan yang berisi saran yang mendukung.
- Tekan **Aktifkan pengingat harian** (Android dan iOS) untuk mendapat notifikasi pukul 07.00, 19.00, dan 21.00.

### 7. Catat berat badan (halaman Berat badan)

Isi berat badan (boleh desimal) lalu tekan **Simpan berat**. Disarankan menimbang seminggu sekali di waktu yang sama. Halaman ini menampilkan selisih dari berat awal, progres menuju target, dan riwayat.

### 8. Ganti tampilan

Buka menu, lalu pilih **Terang**, **Gelap**, atau **Otomatis** di bagian **Tampilan**. Pilihan tersimpan.

## Memulai (untuk pengembang)

Prasyarat: Node.js dan npm, serta aplikasi [Expo Go](https://expo.dev/go) di ponsel untuk mencoba di Android atau iOS.

1. Pasang paket

   ```bash
   npm install
   ```

2. Pastikan versi paket cocok dengan Expo SDK

   ```bash
   npx expo install --check
   ```

3. Jalankan aplikasi

   ```bash
   npx expo start
   ```

   Tambahkan `-c` (`npx expo start -c`) untuk membersihkan cache. Lakukan ini jika layar hitam atau muncul error Metro.

Pada keluaran terminal, tersedia pilihan untuk membuka aplikasi di:

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [emulator Android](https://docs.expo.dev/workflow/android-studio-emulator/)
- [simulator iOS](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), sandbox terbatas untuk mencoba pengembangan aplikasi dengan Expo
- Browser: tekan `w` di terminal untuk membuka versi web

Anda bisa mulai mengembangkan dengan mengedit berkas di dalam folder **src/app**. Proyek ini memakai [file-based routing](https://docs.expo.dev/router/introduction): setiap berkas di `src/app` menjadi satu halaman.

Catatan: pengingat harian berupa notifikasi lokal. Jika tidak berfungsi di Expo Go, gunakan development build.

> **Peringatan:** proyek bawaan Expo menyediakan perintah `npm run reset-project` yang memindahkan kode awal dan membuat folder kosong. **Jangan dijalankan pada proyek ini**, karena dapat memindahkan kode aplikasi Gizi Seimbang.

## Teknologi

| Komponen | Teknologi |
|---|---|
| Kerangka kerja | Expo SDK 57 (React Native) |
| Bahasa | TypeScript |
| Navigasi | Expo Router |
| Penyimpanan | AsyncStorage (localStorage di web) |
| Gambar dan ikon | expo-image, react-native-svg |
| Notifikasi | expo-notifications |
| Area aman | react-native-safe-area-context |

## Struktur proyek

```
src/
  app/          halaman: index (Kebutuhan), kalkulator (Catat makanan),
                program, checkin, berat, dan _layout
  components/   komponen bersama (menu hamburger, splash, kartu makanan,
                slide edukasi, tombol beranimasi, dan lainnya)
  lib/          logika dan data:
                gizi.ts, diet.ts, checkin.ts, program.ts, makanan.ts,
                storage.ts, notifikasi.ts, warna.ts, tema*.ts
assets/         logo dan foto makanan
index.js        titik masuk aplikasi (memuat penerjemah tema lebih dulu)
```

## Rumus yang dipakai

| Besaran | Rumus atau aturan |
|---|---|
| BMR (Mifflin-St Jeor) | Pria: 10 × berat + 6,25 × tinggi − 5 × usia + 5. Wanita: dikurangi 161 sebagai pengganti ditambah 5. |
| TDEE | BMR × faktor aktivitas (1,2; 1,375; 1,55; 1,725) |
| Berat ideal | IMT 22 × tinggi (m) kuadrat. Rentang sehat IMT 18,5 sampai 22,9 |
| Target kalori | TDEE dikurangi 400 sampai 500 (turun), tetap (jaga), atau ditambah 300 sampai 400 (naik) |
| Batas bawah kalori | Tidak di bawah BMR, minimal 1.200 kkal (wanita) atau 1.500 kkal (pria) |
| Makro | Karbohidrat 55 persen kalori; protein 20 persen (program diet) atau 1,0 sampai 1,4 g per kg (halaman Kebutuhan) |
| Kalori terbakar | MET × berat (kg) × durasi (jam) |

Rentang gizi mengikuti rujukan umum. Cocokkan dengan pedoman resmi (misalnya Angka Kecukupan Gizi Indonesia) untuk keperluan serius.

## Data dan privasi

Data disimpan di perangkat memakai AsyncStorage dengan kunci `profil`, `program`, `checkins`, `berat`, `notif_ids`, `panduan_sembunyi`, dan `tema`.

- Data tidak dikirim ke server mana pun, sehingga privasi terjaga.
- Data di setiap perangkat berdiri sendiri (ponsel dan laptop tidak tersinkron).
- Data hilang jika Expo Go dihapus, cache browser dibersihkan, atau data aplikasi dibersihkan. Tidak ada cadangan otomatis.

## Keterbatasan

- Hasil adalah perkiraan umum dan bukan diagnosis.
- Nilai gizi makanan berupa perkiraan per porsi dan perlu diverifikasi terhadap Tabel Komposisi Pangan Indonesia (TKPI) resmi.
- Belum ada pengujian otomatis.
- Pengingat harian belum diuji menyeluruh di semua perangkat.

## Langkah pengembangan lanjutan

- Pasang ESLint dengan `npx expo lint`, atau ikuti panduan [Using ESLint and Prettier](https://docs.expo.dev/guides/using-eslint/).
- Untuk pengujian unit, ikuti panduan [Unit Testing with Jest](https://docs.expo.dev/develop/unit-testing/).
- Pelajari pengaturan TypeScript pada template ini di panduan [Using TypeScript](https://docs.expo.dev/guides/typescript/).

## Pelajari lebih lanjut

Untuk mempelajari pengembangan proyek dengan Expo, lihat sumber berikut:

- [Dokumentasi Expo](https://docs.expo.dev/): fundamental sampai topik lanjutan, lewat [panduan](https://docs.expo.dev/guides).
- [Tutorial Learn Expo](https://docs.expo.dev/tutorial/introduction/): tutorial langkah demi langkah untuk membuat proyek yang berjalan di Android, iOS, dan web.

## Komunitas

Bergabunglah dengan komunitas pengembang aplikasi universal.

- [Expo di GitHub](https://github.com/expo/expo): lihat platform open source Expo dan berkontribusi.
- [Komunitas Discord](https://chat.expo.dev): berdiskusi dan bertanya kepada pengguna Expo.

## Lisensi

Lihat berkas `LICENSE`.
