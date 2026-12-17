# MLBB Core V1.0
Snapshot target Original Server 2.2.38 / Season 43 (16 Desember 2026). Schema 1.

## Upload
1. Buat repository GitHub public bernama `mlbb-core`, branch `main`.
2. Ekstrak ZIP dan upload semua file di root repo, bukan folder tambahan.
3. URL database: `https://raw.githubusercontent.com/USERNAME/mlbb-core/main/database-hero.json` (ganti USERNAME). File lain memakai base URL yang sama.
4. Jangan hapus database lokal Lab lama sebelum migrasi dan pengujian berhasil.

## Isi dan cakupan
- database-hero.json: 134 profil hasil evaluasi data inline dan koreksi runtime Gord Lab V14.2. `heroes` merupakan map keyed by nama. Catatan patch terbaru yang tersedia diwarisi dari Lab; bukan audit independen seluruh skill. Skor 0–3 adalah heuristik, bukan statistik game. CC duration null berarti belum diketahui. URL ikon adalah kandidat, belum diuji ulang. Tier dan proMeta lama dikeluarkan karena belum diaudit.
- database-item.json: 104 entri katalog, termasuk komponen, blessing dan item khusus. Harga dari listing 16 Desember; CDR parsial dari listing dan 16 item Lab. Statistik lengkap, pasif, recipe dan perubahan patch item belum lengkap. Null berarti belum diketahui, bukan nol.
- database-emblem.json: 7 set, 26 talent, atribut level maksimum dan parameter efek parsial.
- database-spell.json: 12 spell, cooldown dasar, ringkasan efek; formula lengkap belum tersedia.
- database-loader.js: loader browser tanpa dependensi; network first, timeout 8 detik, fallback cache lokal tervalidasi atau snapshot yang disediakan Lab. Cache hanya tersimpan bila localStorage tersedia. Tidak menjamin fresh seketika jika CDN masih cache. Validasi struktural, bukan audit kebenaran nilai.

## Contoh integrasi (bukan Find & Replace Lab yang sudah ada)
Salin database-loader.js ke masing-masing repo Lab, atau host di GitHub Pages. Jangan gunakan raw.githubusercontent.com sebagai script src karena MIME dapat ditolak browser. Muat dengan `<script src="./database-loader.js"></script>`.

```js
const base = 'https://raw.githubusercontent.com/USERNAME/mlbb-core/main/';
const {data, source, savedAt} = await MLBBCore.load(base);
const matchup = {threat:'Ancaman khusus Lab', response:'Respons khusus Lab', ally:'Sinergi khusus Lab'};
const akai = MLBBCore.mergeHero(data.hero.heroes.Akai, matchup);
console.log(data.hero.patch, source, savedAt, akai);
```

Jalankan await di fungsi async atau modul. Inisialisasi UI/algoritma setelah load berhasil. Catch error bila instalasi pertama offline dan belum punya snapshot. Fallback opsional `MLBBCore.load(base,{fallback: {hero:...,item:...,emblem:...,spell:...}})` harus mengikuti schema. Loader tidak menimpa patch/CC dari matchup lokal. Bobot CC lama, traits, dan item why disimpan terpisah dalam file migrasi Gord (di luar ZIP core). Adapter Gord perlu memulihkan field legacy yang dibutuhkan engine berdasarkan audit, bukan menganggap loader drop-in. Lab lain memerlukan adapter sendiri. Jangan hardcode jumlah hero.

## Update patch
Edit file yang relevan, pertahankan schemaVersion 1 untuk perubahan kompatibel, update patch/updatedAt pada file terkait. Patch tiap katalog boleh berbeda; tampilkan versi masing-masing bila dibutuhkan. Commit perubahan terkait bersamaan; fetch empat file bukan transaksi atomik GitHub, jadi bila memerlukan snapshot konsisten lintas katalog gunakan URL commit hash atau release dan ubah pointer release secara terkontrol. Hindari override lokal terhadap data mekanisme global. Jangan ubah null menjadi 0. Untuk perubahan schema buat versi baru dan migrasikan loader.

## Sumber
- Gord Lab V14.2 milik pengguna: hero dan data item awal.
- https://mlbbhub.com/items — katalog dan harga (listing 16 Desember 2026).
- https://mlbbhub.com/emblems — set dan talent.
- https://mlbbhub.com/spells — spell dan cooldown.
- URL gambar warisan GitHub Ceplin03/MLBBHub dan kandidat CDN Dori; ketersediaan belum diuji ulang.

## Pengujian
JSON dan schema lolos validasi; JavaScript lolos node --check. Loader diuji dengan fetch dan localStorage mock (online, offline, merge). Belum diuji di browser/PWA nyata atau GitHub repo pengguna. Tidak ada Lab yang diubah dalam paket ini.

V1.1: unggah database-item.json dan database-hero.json yang diperbarui jika belum memiliki perubahan sendiri. Jangan timpa edit sendiri tanpa merge. Data bersumber dari MLBBHub, bukan audit in-game.
