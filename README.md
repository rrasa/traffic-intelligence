# Traffic Intelligence

Simulasi persimpangan empat arah untuk membandingkan lampu tetap dan adaptif. Dibuat dengan React, TypeScript, Canvas, dan Recharts.

![Simulasi Traffic Intelligence](preview.jpg)

## Jalankan di komputer

Gunakan Node.js 22.12+ dan npm.

```sh
git clone https://github.com/rrasa/traffic-intelligence.git
cd traffic-intelligence
npm ci
npm run dev
```

Buka alamat lokal yang dicetak Vite. Untuk menguji versi produksi gunakan `npm run build` lalu `npm run preview`.

## Percobaan

1. Atur kepadatan Timur dan Barat ke 90%, Utara dan Selatan ke 20%.
2. Tekan tombol panah melingkar untuk mengulang dengan pengaturan tersebut. Pilih 5× dan tunggu sampai waktu simulasi mencapai dua menit.
3. Jeda simulasi. Bandingkan total waktu tunggu, jumlah mobil yang melewati garis stop, dan panjang antrean. Ganti mode untuk melihat grafik masing-masing.

## Cara kerja

- Kedua simulasi menerima kendaraan yang sama dari generator acak dengan seed tetap. Slider 100% berarti rata-rata 0,9 mobil per detik dari arah itu.
- Setiap arah memakai antrean FIFO. Mobil bergerak lurus dan menjaga jarak. Antrean menghitung mobil yang sedang berhenti, termasuk yang masih di luar gambar.
- Utara dan Selatan mendapat giliran bersama, bergantian dengan Timur dan Barat. Lampu tetap hijau selama 15 detik. Mode adaptif memakai 2 + 2 × panjang antrean terpanjang pada pasangan arah berikutnya, dibatasi 5–29 detik hijau. Keduanya menyediakan 3 detik kuning untuk mengosongkan simpang.
- Total tunggu menjumlahkan waktu berhenti semua mobil. Sepuluh mobil berhenti satu detik menghasilkan sepuluh detik tunggu.
- Grafik menyimpan 60 detik terakhir. Pilihan mode hanya mengganti tampilan, sehingga hasil kedua simulasi tetap bisa dibandingkan.

Model edukatif ini menyederhanakan kecepatan dan kedatangan kendaraan. Belokan, penyeberang, dan data lalu lintas lapangan berada di luar cakupan simulasi.
