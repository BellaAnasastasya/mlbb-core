# MLBB Core 1.2 — audit parsial, 22 Desember 2026
Target: Original Server 2.2.38. Bukan data resmi Moonton, dan belum diuji di Training.
Upload ke root repo MLBB Core yang sama. Cadangkan repo atau commit sebelumnya.

- Pertahankan schemaVersion 1, semua ID, semua hero dan semua nama legacy agar logic existing tetap kompatibel.
- Nama terbaru UI terdapat pada displayName; contoh athenas-shield tetap ID yang sama, displayName Valkyrie's Shield. Jangan mengubah key atau nama yang dipakai scoring di Lab.
- Untuk menampilkan nama: gunakan item.displayName || item.name saat rendering, bukan untuk pencarian logic. Jika sudah memakai MLBBCore, gunakan MLBBCore.itemLabel(item) dan MLBBCore.findItem(doc, idOrName). Lab dengan loader inline membutuhkan perubahan sendiri. Ini bukan instruksi Find & Replace karena file Lab terbaru belum tersedia.
- stats berisi atribut; effectSummary ringkasan mekanisme; effectParameters angka pasif yang tersedia. Field effect legacy yang sudah terisi dipertahankan, termasuk object antiheal.
- Nilai atribut dan efek yang belum diverifikasi tidak boleh dianggap 0 atau lengkap; cek reviewPatch dan status.
- CC duration dalam detik dan terkait skill. null berarti belum terverifikasi; jangan otomatis menambah skor CC/Purify dari kolom durasi.
- Emblem dan talent punya imageUrls atau kandidat URL dengan imageStatus. Kandidat mungkin tidak berfungsi; belum dites langsung pada PWA. Saat gagal, jangan tampilkan inisial placeholder di belakang gambar. Parameter emblem lama belum diaudit penuh.
- Spell tidak berubah. Enemy-first, hero-specific logic, Winter, jual sepatu dan UI tidak diubah.

Sumber setiap item dan durasi tercantum di JSON; sumber komunitas dapat berbeda dari tooltip resmi. Verifikasi Training sebelum mengubah scoring. Tidak semua dari 104 item atau 134 hero telah diaudit.
