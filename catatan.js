/* ==========================================================
   ISI BUKUMU. Cukup edit file ini, simpan, lalu refresh web.

   Satu { ... }, = satu halaman. Tambah sebanyak yang kamu mau.
   Di dalam "isi" (diapit tanda backtick ` `):
     # teks      judul kecil
     - teks      daftar poin
     [ ] teks    ceklis belum selesai
     [x] teks    ceklis sudah selesai
     > teks      kutipan
     teks biasa  paragraf
   ========================================================== */

const NAMA_BUKU = "Noteline";

const CATATAN = [
  {
    judul: "Halo, ini bukuku",
    tanggal: "25 Desember 2026",
    isi: `
Selamat datang di halaman pertama.
Klik tombol di bawah atau geser untuk membalik halaman.

> Pelan-pelan saja, yang penting ditulis.
`
  },
  {
    judul: "Rencana hari ini",
    tanggal: "26 Desember 2026",
    isi: `
# Yang mau dikerjakan
[x] Buat web catatan
[ ] Ganti isi catatan.js dengan tulisanku
[ ] Istirahat yang cukup
`
  },
  {
    judul: "Ide-ide",
    tanggal: "",
    isi: `
# Coba nanti
- Ganti warna di style.css
- Ganti gambar di folder gambar
- Tambah halaman baru
`
  },
];