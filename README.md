# PARLAY CALCULATOR V1

Static website, tanpa dependensi, akun atau backend.

## Jalankan
Buka index.html atau jalankan `python -m http.server 8080` dari folder ini, lalu buka http://localhost:8080.

## Deploy GitHub Pages
1. Buat repository baru (calculator-parley).
2. Upload isi folder ini ke root repository, termasuk index.html, style.css, calculator.js, app.js.
3. Di Settings > Pages, gunakan Deploy from a branch, pilih main dan /(root), lalu Save.
4. Setelah deployment selesai, buka URL GitHub Pages dari Settings > Pages.

## Rumus
Decimal D. Win = D; half win = (D+1)/2; half lose = 0.5; draw/push = 1. Pembayaran = modal × semua faktor. Keuntungan bersih = pembayaran − modal. Probabilitas tersirat awal = 100 / produk odds awal; bukan peluang aktual dan belum memperhitungkan margin bandar atau korelasi.

Format odds dapat berbeda per match. Mengganti format mengonversi nilai yang valid menggunakan presisi floating point JavaScript (rasio fractional memakai aproksimasi rasional). Masukkan angka tanpa pemisah ribuan. Titik atau koma boleh digunakan sebagai desimal. Nominal IDR/KHR ditampilkan dalam satuan bulat; USD dua desimal. Tidak ada konversi kurs. Riwayat disimpan manual hingga 50 catatan lewat localStorage. Tidak ada pilihan kalah penuh, sesuai spesifikasi. Tidak termasuk pajak, komisi, pembulatan khusus bandar, atau aturan settlement nonstandar.

## Uji
Jalankan `node test.js` untuk memeriksa rumus, konversi, settlement dan validasi.
