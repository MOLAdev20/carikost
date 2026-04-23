# Plan Setup Form Kost

## Tujuan
Mengubah form tambah data kost agar mengikuti kriteria input yang sudah ditentukan, serta menambahkan fitur edit dan hapus data kost menggunakan API yang sudah tersedia.

Implementasi utama berada di sisi frontend React:

```text
client/src/App.jsx
client/src/Object.js
```

API Go di folder `api/` sudah menyediakan endpoint yang dibutuhkan, sehingga pekerjaan ini difokuskan pada penyesuaian UI, state, validasi frontend, dan integrasi request dari frontend.

## Batasan Scope

1. Ubah field pada modal `Tambah Kost` sesuai daftar kriteria baru.
2. Ganti input angka untuk kriteria penilaian menjadi select option bernilai `1` sampai `5`.
3. Tambahkan fitur edit data kost dari tombol edit pada card.
4. Tambahkan fitur hapus data kost dari tombol hapus pada card dengan konfirmasi.
5. Pertahankan desain, style, nuansa, layout, warna, spacing, modal, card, shadow, animasi, dan responsivitas yang sudah ada.
6. Jangan melakukan redesign halaman atau mengubah struktur visual besar yang tidak diminta.
7. Jangan mengubah kontrak API backend kecuali ditemukan bug blocking yang membuat frontend tidak bisa berjalan.

## Referensi Kondisi Saat Ini

Frontend saat ini sudah memiliki:

- Halaman utama `Carikost`.
- Tombol `Tambah Kost`.
- Modal tambah data.
- Card daftar kost.
- Fetch data dari `GET /`.
- Submit tambah data ke `POST /`.

Backend saat ini sudah memiliki:

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| GET | `/` | Mengambil semua data kost |
| GET | `/:id` | Mengambil detail kost berdasarkan id |
| POST | `/` | Menambahkan data kost |
| PUT | `/:id` | Mengubah data kost berdasarkan id |
| DELETE | `/:id` | Menghapus data kost berdasarkan id |

Base URL mengikuti konfigurasi yang sudah ada di frontend:

```text
VITE_API_URL atau fallback http://localhost:8080
```

## Kontrak Data Kost

Payload create dan update tetap menggunakan field berikut:

```json
{
  "kost_name": "Nama Kos",
  "address": "Alamat Kos",
  "price": 1,
  "distance": 1,
  "wide": 1,
  "facility": 1,
  "security": 1
}
```

Catatan penting:

- `kost_name` dan `address` dikirim sebagai string.
- `price`, `distance`, `wide`, `facility`, dan `security` dikirim sebagai number.
- Nilai select harus dikonversi dari string UI menjadi number sebelum request API.

## Kriteria Field Form

Field form final yang harus digunakan pada modal tambah dan modal edit:

| Field | Label | Tipe Input | Required |
| --- | --- | --- | --- |
| `kost_name` | Nama Kos | text | Ya |
| `address` | Alamat Kos | textarea | Ya |
| `price` | Harga Sewa | select | Ya |
| `distance` | Jarak ke Kampus/Tempat Kerja | select | Ya |
| `wide` | Luas Kamar | select | Ya |
| `security` | Tingkat Keamanan | select | Ya |
| `facility` | Kelengkapan Fasilitas | select | Ya |

### Opsi Harga Sewa

| Label | Value |
| --- | --- |
| Sangat Mahal (> Rp 1.500.000) | 1 |
| Mahal (Rp 1.200.000 - Rp 1.500.000) | 2 |
| Cukup (Rp 900.000 - Rp 1.200.000) | 3 |
| Murah (Rp 600.000 - Rp 900.000) | 4 |
| Sangat Murah (< Rp 600.000) | 5 |

### Opsi Jarak ke Kampus/Tempat Kerja

| Label | Value |
| --- | --- |
| Sangat Jauh (> 5 Km) | 1 |
| Jauh (3 - 5 Km) | 2 |
| Cukup (1 - 3 Km) | 3 |
| Dekat (500 M - 1 Km) | 4 |
| Sangat Dekat (< 500 M) | 5 |

### Opsi Luas Kamar

| Label | Value |
| --- | --- |
| Sangat Sempit (< 6 m2) | 1 |
| Sempit (< 6 m2 - 9 m2) | 2 |
| Standar (9 m2 - 12 m2) | 3 |
| Luas (12 m2 - 16 m2) | 4 |
| Sangat Luas (> 16 m2) | 5 |

### Opsi Tingkat Keamanan

| Label | Value |
| --- | --- |
| ⭐️ Kurang | 1 |
| ⭐️⭐️ Biasa/Standar | 2 |
| ⭐️⭐️⭐️ Cukup | 3 |
| ⭐️⭐️⭐️⭐️ Aman | 4 |
| ⭐️⭐️⭐️⭐️⭐️ Sangat Aman | 5 |

### Opsi Kelengkapan Fasilitas

| Label | Value |
| --- | --- |
| ⭐️ Sangat Minim | 1 |
| ⭐️⭐️ Minim | 2 |
| ⭐️⭐️⭐️ Biasa/Standar | 3 |
| ⭐️⭐️⭐️⭐️ Lengkap | 4 |
| ⭐️⭐️⭐️⭐️⭐️ Sangat Lengkap | 5 |

## Arahan Implementasi Form

1. Jadikan konfigurasi field sebagai sumber utama form, idealnya tetap di `client/src/Object.js` agar `App.jsx` tidak penuh data statis.
2. Tambahkan dukungan field bertipe `select` pada renderer form yang sudah ada.
3. Gunakan form yang sama untuk mode tambah dan edit agar tidak ada duplikasi struktur input.
4. Modal tetap memakai layout, class Tailwind, ukuran, overlay blur, animasi, dan tombol yang sudah ada.
5. Label pada UI harus mengikuti kriteria baru, khususnya perubahan `Nama Kost` menjadi `Nama Kos` dan `Alamat` menjadi `Alamat Kos`.
6. Placeholder boleh disesuaikan seperlunya, tetapi jangan mengubah nuansa visual.
7. Validasi frontend cukup memastikan semua field wajib terisi dan nilai select berada pada rentang `1` sampai `5`.

## Arahan Fitur Tambah Data

Alur tambah data tetap mengikuti mekanisme yang sudah ada:

1. User klik tombol `Tambah Kost`.
2. Modal terbuka dalam mode tambah.
3. Form kosong menggunakan initial state.
4. User mengisi semua field.
5. Submit menjalankan `POST /` dengan payload final.
6. Jika sukses, tutup modal, reset form, dan refresh daftar kost.
7. Jika gagal, tampilkan error di area modal seperti pola saat ini.

## Arahan Fitur Edit Data

Tambahkan tombol `Edit` pada setiap card data kost tanpa mengubah desain card secara besar. Tombol dapat ditempatkan di area action card yang rapi dan konsisten dengan style tombol yang sudah ada.

Alur edit:

1. User klik tombol `Edit` pada card.
2. Frontend membuka modal dalam mode edit.
3. Frontend mengambil data detail dari API `GET /:id` atau menggunakan data card jika seluruh field yang dibutuhkan sudah tersedia.
4. Form diisi otomatis berdasarkan data kost yang sedang diedit.
5. Judul modal berubah menjadi konteks edit, misalnya `Edit Kost`.
6. User mengubah field yang diperlukan.
7. Submit menjalankan `PUT /:id`.
8. Jika sukses, tutup modal, reset state edit, dan refresh daftar kost.
9. Jika gagal, tampilkan error di modal.

Catatan:

- Karena field create dan edit sama, gunakan satu modal dan satu renderer form dengan state mode, misalnya `create` atau `edit`.
- Pastikan `id` data yang diedit disimpan di state agar request `PUT /:id` tepat sasaran.
- Saat modal edit ditutup, state edit harus dibersihkan supaya tidak terbawa ke mode tambah.

## Arahan Fitur Hapus Data

Tambahkan tombol `Hapus` pada setiap card data kost dengan konfirmasi sebelum request dijalankan.

Alur hapus:

1. User klik tombol `Hapus` pada card.
2. Tampilkan konfirmasi sederhana sebelum menghapus.
3. Jika user batal, tidak ada request API.
4. Jika user setuju, jalankan `DELETE /:id`.
5. Jika sukses, refresh daftar kost atau hapus item dari state lokal.
6. Jika gagal, tampilkan pesan error pada halaman atau area yang konsisten dengan pola error saat ini.

Catatan:

- Konfirmasi dapat memakai dialog browser standar agar scope tetap kecil.
- Tombol hapus harus memiliki state loading atau minimal mencegah klik berulang saat proses delete berjalan.
- Jangan menghapus data dari UI sebelum API sukses kecuali sengaja memakai optimistic update dengan rollback.

## Arahan Tampilan Card

Card tetap menampilkan informasi kost seperti sekarang, namun nilai kriteria sekarang adalah nilai skala `1` sampai `5`, bukan angka harga asli, meter, atau luas asli.

Arahan tampilan:

1. Tampilkan nama kos dan alamat seperti sebelumnya.
2. Untuk field kriteria, tampilkan label deskriptif berdasarkan value agar user mudah membaca data.
3. Contoh: jika `price = 5`, tampilkan `Sangat Murah (< Rp 600.000)`, bukan hanya angka `5`.
4. Tambahkan action `Edit` dan `Hapus` pada card dengan style yang tetap selaras.
5. Jangan mengubah grid, warna utama, shadow, rounded, atau background halaman.

## State Frontend Yang Perlu Disiapkan

Gunakan state yang jelas untuk membedakan create, edit, dan delete:

| State | Fungsi |
| --- | --- |
| `kosts` | Data list kost dari API |
| `formData` | Isi form aktif |
| `isModalOpen` | Status modal form |
| `formMode` | Mode modal: tambah atau edit |
| `selectedKostId` | Id kost yang sedang diedit |
| `isLoading` | Status load list |
| `isSubmitting` | Status submit create/update |
| `deletingId` | Id data yang sedang dihapus |
| `error` | Error halaman/list |
| `submitError` | Error modal/form |

Nama state boleh mengikuti style implementasi yang ada, tetapi tanggung jawabnya harus tetap jelas.

## Validasi dan Error Handling

Validasi minimum:

1. `kost_name` wajib diisi.
2. `address` wajib diisi.
3. Semua select wajib dipilih.
4. Nilai select harus valid antara `1` sampai `5`.

Error handling minimum:

1. Error load data ditampilkan di halaman.
2. Error create/update ditampilkan di modal.
3. Error delete ditampilkan di halaman atau alert sederhana.
4. Tombol submit disabled ketika request sedang berjalan.
5. Tombol hapus untuk item terkait disabled ketika request delete sedang berjalan.

## Checklist Implementasi

1. Update konfigurasi field dan opsi select di `client/src/Object.js`.
2. Update renderer form di `client/src/App.jsx` agar mendukung `text`, `textarea`, dan `select`.
3. Ubah validasi agar sesuai field required dan select skala `1-5`.
4. Ubah submit create agar payload select dikirim sebagai number.
5. Tambahkan mode modal untuk create dan edit.
6. Tambahkan handler buka modal edit dan isi form dari data API/card.
7. Tambahkan submit update menggunakan `PUT /:id`.
8. Tambahkan tombol edit dan hapus pada card.
9. Tambahkan handler delete menggunakan `DELETE /:id` dengan konfirmasi.
10. Update tampilan nilai card agar memakai label opsi, bukan format angka lama.
11. Pastikan semua perubahan tidak merusak desain, layout, dan responsivitas yang sudah ada.
12. Jalankan pengecekan manual create, edit, delete, empty state, loading state, dan error state.

## Acceptance Criteria

1. Tombol `Tambah Kost` membuka modal dengan field sesuai kriteria baru.
2. Semua select menampilkan opsi label dan value sesuai ketentuan.
3. Submit tambah data berhasil mengirim payload ke `POST /`.
4. Setiap card memiliki tombol `Edit`.
5. Klik `Edit` membuka modal edit dengan value form yang sudah terisi dari data kost terkait.
6. Submit edit berhasil mengirim payload ke `PUT /:id`.
7. Setiap card memiliki tombol `Hapus`.
8. Klik `Hapus` meminta konfirmasi sebelum menjalankan `DELETE /:id`.
9. Setelah create, edit, atau delete sukses, daftar kost di halaman ikut ter-update.
10. Desain halaman, card, modal, warna, spacing, dan layout tetap konsisten seperti kondisi sebelumnya.
11. Tidak ada field lama bertipe number untuk `price`, `distance`, `wide`, `facility`, atau `security` pada form.
12. Tidak ada error JavaScript di console saat alur utama dijalankan.

## Catatan Untuk Implementor

Fokus utama pekerjaan ini adalah perubahan behavior dan integrasi form, bukan redesign. Jika ada kebutuhan membuat helper atau konfigurasi tambahan, buat seperlunya hanya untuk menghindari duplikasi antara create, edit, render select, dan display label pada card.
