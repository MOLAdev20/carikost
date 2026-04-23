# Plan Setup Recomendation Interface

## Tujuan
Menampilkan hasil perbandingan kos yang sudah dipilih user dalam bentuk urutan rekomendasi, dari kos paling direkomendasikan sampai yang paling rendah rekomendasinya.

Implementasi utama berada di frontend:

```text
client/src/App.jsx
```

API yang digunakan sudah tersedia:

```text
POST /compare
```

## Batasan Scope

1. Gunakan data kos yang sudah dipilih melalui mekanisme select card yang ada.
2. Tombol `Bandingkan` hanya bisa dipakai saat minimal 2 kos dipilih.
3. Saat tombol `Bandingkan` diklik, frontend mengirim request ke API `POST /compare`.
4. Hasil dari API ditampilkan dalam modal.
5. Modal menampilkan daftar hasil ranking dari atas ke bawah.
6. Setiap item hasil perbandingan ditampilkan sebagai card dengan border.
7. Ranking nomor 1, 2, dan 3 diberi tanda pin sebagai penanda kos rekomendasi utama.
8. Pertahankan desain, layout, warna, spacing, style card, modal, dan nuansa visual yang sudah ada.
9. Jangan mengubah logika perhitungan ranking di frontend. Ranking sepenuhnya mengikuti urutan data dari API.

## Referensi API

Base URL mengikuti konfigurasi frontend yang sudah ada:

```text
VITE_API_URL atau fallback http://localhost:8080
```

Endpoint:

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| POST | `/compare` | Mengambil urutan rekomendasi berdasarkan beberapa id kos |

Request body:

```json
{
  "ids": [1, 2, 3, 4]
}
```

Response sukses mengikuti pola backend saat ini:

```json
{
  "status": "success",
  "message": "Ranking kost pake metode WP berhasil!",
  "data": [
    {
      "id": 1,
      "kost_name": "Nama Kos",
      "address": "Alamat Kos",
      "price": 5,
      "distance": 4,
      "wide": 3,
      "facility": 5,
      "security": 4,
      "score": 0.42
    }
  ]
}
```

Catatan:

- Frontend cukup mengambil array dari `response.data.data`.
- Jika struktur item hasil API memiliki `Kost` nested atau field lain, sesuaikan mapping data tanpa mengubah tampilan utama.
- Urutan rekomendasi menggunakan urutan array dari API, bukan hasil sort ulang di frontend.

## Alur Pengguna

1. User memilih minimal 2 card kos.
2. Tombol `Bandingkan` muncul dari bawah layar.
3. User klik tombol `Bandingkan`.
4. Frontend mengirim request `POST /compare` dengan `ids` dari card yang dipilih.
5. Modal hasil perbandingan terbuka.
6. Selama request berjalan, modal menampilkan loading state.
7. Jika request sukses, modal menampilkan daftar kos sesuai urutan ranking dari API.
8. Ranking 1, 2, dan 3 diberi tanda pin.
9. Jika request gagal, modal menampilkan pesan error.
10. User dapat menutup modal dan kembali ke daftar kos.

## Arahan UI Modal

Gunakan pola modal yang sudah ada di aplikasi agar konsisten:

1. Modal berada di tengah layar.
2. Gunakan overlay dan efek blur seperti modal tambah/edit.
3. Gunakan animasi smooth yang sudah konsisten dengan modal existing.
4. Judul modal dapat menggunakan `Hasil Perbandingan Kos`.
5. Subteks modal dapat menjelaskan jumlah data yang dibandingkan secara singkat.
6. Isi modal berupa list vertikal dari hasil ranking.
7. Modal harus nyaman dilihat pada desktop dan mobile.
8. Jika data hasil panjang, area isi modal boleh menggunakan scroll internal.

## Arahan Tampilan Card Ranking

Setiap hasil ranking ditampilkan sebagai card kecil di dalam modal.

Isi minimal card ranking:

| Elemen | Keterangan |
| --- | --- |
| Nomor ranking | Nomor urut berdasarkan index data dari API |
| Pin rekomendasi | Hanya muncul untuk ranking 1, 2, dan 3 |
| Nama kos | Menggunakan `kost_name` |
| Alamat kos | Menggunakan `address` |
| Score | Tampilkan jika tersedia dari API |
| Ringkasan kriteria | Harga, jarak, luas, fasilitas, keamanan |

Arahan visual:

1. Card memiliki border agar setiap hasil mudah dipisahkan.
2. Ranking 1 sampai 3 diberi tanda pin di area header card.
3. Ranking 1 dapat diberi emphasis paling kuat, ranking 2 dan 3 emphasis lebih ringan.
4. Ranking di luar 3 besar tetap tampil normal tanpa pin.
5. Jangan membuat style baru yang terlalu berbeda dari card utama.

## State Frontend Yang Perlu Disiapkan

Tambahkan state khusus untuk alur perbandingan:

| State | Fungsi |
| --- | --- |
| `isCompareModalOpen` | Status modal hasil perbandingan |
| `isComparing` | Status loading request compare |
| `compareError` | Pesan error modal compare |
| `compareResults` | Data hasil ranking dari API |

State existing yang digunakan:

| State | Fungsi |
| --- | --- |
| `selectedKostIds` | Id kos yang dipilih user |

## Arahan Integrasi Tombol Bandingkan

Tombol `Bandingkan` yang sudah muncul saat minimal 2 data dipilih harus diberi handler baru:

1. Validasi ulang `selectedKostIds.length >= 2` sebelum request.
2. Buka modal hasil perbandingan.
3. Set loading state.
4. Kirim request `POST /compare`.
5. Payload request hanya berisi id yang dipilih:

```json
{
  "ids": [1, 2, 3]
}
```

6. Simpan hasil `response.data.data` ke `compareResults`.
7. Matikan loading state.
8. Jika gagal, tampilkan error di modal.

## Arahan Loading, Empty, dan Error State

Loading state:

- Saat request compare berjalan, modal tetap terbuka.
- Tampilkan teks sederhana seperti `Memuat hasil perbandingan...`.

Empty state:

- Jika API sukses tetapi `data` kosong, tampilkan pesan bahwa hasil perbandingan belum tersedia.

Error state:

- Jika API gagal, tampilkan pesan error di dalam modal.
- Jangan menutup modal otomatis saat error.
- User tetap bisa menutup modal dan memilih ulang data.

## Checklist Implementasi

1. Tambahkan state compare di `client/src/App.jsx`.
2. Tambahkan function `openCompareModal` atau `handleCompare`.
3. Hubungkan tombol `Bandingkan` ke function compare.
4. Kirim request `POST /compare` dengan body `{ "ids": selectedKostIds }`.
5. Simpan hasil ranking ke state `compareResults`.
6. Tambahkan modal hasil perbandingan.
7. Tambahkan loading state di modal.
8. Tambahkan error state di modal.
9. Render hasil ranking sebagai card bordered vertikal.
10. Tambahkan tanda pin untuk ranking 1, 2, dan 3.
11. Tampilkan score jika tersedia.
12. Gunakan helper label kriteria yang sudah ada agar nilai `price`, `distance`, `wide`, `facility`, dan `security` tetap terbaca deskriptif.
13. Pastikan tombol `Bandingkan` tetap hanya muncul saat minimal 2 card dipilih.
14. Pastikan modal tambah/edit dan modal compare tidak saling bentrok.
15. Jalankan build frontend dan tes manual alur pilih data, klik bandingkan, loading, sukses, error, dan tutup modal.

## Acceptance Criteria

1. User bisa memilih minimal 2 card kos.
2. Tombol `Bandingkan` muncul ketika minimal 2 card dipilih.
3. Klik `Bandingkan` mengirim request `POST /compare` dengan payload `ids`.
4. Modal hasil perbandingan terbuka setelah tombol diklik.
5. Modal menampilkan loading saat request berjalan.
6. Modal menampilkan hasil ranking sesuai urutan dari API.
7. Setiap hasil ranking tampil dalam card dengan border.
8. Ranking nomor 1, 2, dan 3 memiliki tanda pin.
9. Ranking nomor 4 dan seterusnya tetap tampil tanpa pin.
10. Jika API gagal, modal menampilkan error dan tidak crash.
11. Tampilan tetap konsisten dengan desain aplikasi yang sudah ada.
12. Tidak ada error JavaScript di console pada alur utama.

## Catatan Untuk Implementor

Jangan menghitung ulang ranking di frontend. Frontend hanya bertanggung jawab mengirim id terpilih, menerima hasil dari API, dan menampilkan urutan rekomendasi secara jelas. Jika response API berubah bentuk, cukup adaptasi mapping data di frontend tanpa mengubah alur UI.
