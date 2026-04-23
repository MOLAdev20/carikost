# Plan Setup View Kost

## Tujuan
Membuat tampilan React untuk input data kost dan menampilkan data kost yang sudah tersimpan dari API `api/` ke dalam halaman aplikasi Carikost.

View utama ditempatkan di:

```text
client/src/App.jsx
```

Teknologi utama:

- React JS
- Tailwind CSS
- Axios untuk integrasi API

## Scope Pekerjaan

1. Membuat halaman utama aplikasi `Carikost`.
2. Menampilkan topbar dengan nama aplikasi.
3. Menampilkan daftar data kost dari API dalam layout grid.
4. Membuat card untuk setiap data kost dengan tampilan modern, clean, dan shadow.
5. Membuat tombol `Tambah Kost` untuk membuka modal form.
6. Membuat modal popup `Tambah Kost` dengan background blur dan animasi smooth.
7. Mengirim data form ke API menggunakan endpoint tambah data kost.
8. Memuat ulang atau memperbarui daftar kost setelah data baru berhasil ditambahkan.
9. Menangani state loading, error, form input, buka/tutup modal, dan submit form.

## Referensi API

Base URL lokal:

```text
http://localhost:8080
```

Endpoint yang digunakan:

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| GET | `/` | Mengambil semua data kost |
| POST | `/` | Menambahkan data kost baru |

Response `GET /` menggunakan struktur:

```json
{
  "status": "success",
  "message": "success fetch all kosts data",
  "data": []
}
```

Payload `POST /`:

```json
{
  "kost_name": "Kost Melati",
  "address": "Jl. Mawar No. 10",
  "price": 1200000,
  "distance": 500,
  "wide": 12,
  "facility": 4,
  "security": 5
}
```

Field data kost yang ditampilkan:

| Field | Label UI | Tipe |
| --- | --- | --- |
| `kost_name` | Nama Kost | text |
| `address` | Alamat | text |
| `price` | Harga | number |
| `distance` | Jarak | number |
| `wide` | Luas | number |
| `facility` | Fasilitas | number |
| `security` | Keamanan | number |

## Desain UI

### Tema Visual

- Warna dominan putih.
- Warna aksen biru.
- Gaya modern, minimalist, dan clean.
- Background halaman menggunakan warna biru sangat muda atau putih kebiruan.
- Card menggunakan background putih, border halus, rounded corner, dan shadow.

Contoh arahan warna Tailwind:

- Background utama: `bg-slate-50` atau `bg-blue-50`
- Topbar: `bg-white border-b border-slate-200`
- Aksen utama: `blue-600`
- Text utama: `slate-900`
- Text sekunder: `slate-500` atau `slate-600`

### Struktur Layout

1. Topbar

   Isi:

   - Nama aplikasi: `Carikost`
   - Tombol utama: `Tambah Kost`

2. Konten utama

   Isi:

   - Judul section, contoh: `Data Kost`
   - Deskripsi pendek, contoh: `Kelola data kost dan kriterianya.`
   - Grid card data kost.

3. Grid data kost

   Layout:

   - Desktop: 4 kolom (`grid-cols-4`)
   - Tablet: 2 kolom (`md:grid-cols-2`)
   - Mobile: 1 kolom (`grid-cols-1`)

   Catatan: ketentuan `grid 1*4` diterapkan sebagai 1 baris berisi 4 card pada ukuran desktop.

4. Card data kost

   Isi tiap card:

   - Nama kost
   - Alamat
   - Harga
   - Jarak
   - Luas
   - Fasilitas
   - Keamanan

## Modal Tambah Kost

Modal dibuka melalui tombol:

```text
Tambah Kost
```

Ketentuan modal:

- Popup berada di tengah layar.
- Background halaman diberi overlay dan efek blur.
- Animasi masuk/keluar smooth menggunakan class Tailwind transition.
- Modal memiliki judul `Tambah Kost`.
- Modal memiliki tombol close.
- Form submit menjalankan request `POST /`.

Field form:

| Name | Label | Input |
| --- | --- | --- |
| `kost_name` | Nama Kost | text |
| `address` | Alamat | text atau textarea |
| `price` | Harga | number |
| `distance` | Jarak | number |
| `wide` | Luas | number |
| `facility` | Fasilitas | number |
| `security` | Keamanan | number |

Validasi minimum di frontend:

- Semua field wajib diisi.
- Field angka harus bernilai lebih dari 0.
- Tombol submit disabled ketika proses submit sedang berjalan.

## State React Yang Dibutuhkan

Di `client/src/App.jsx`, gunakan state berikut:

```jsx
const [kosts, setKosts] = useState([])
const [isModalOpen, setIsModalOpen] = useState(false)
const [isLoading, setIsLoading] = useState(false)
const [isSubmitting, setIsSubmitting] = useState(false)
const [error, setError] = useState("")
const [formData, setFormData] = useState({
  kost_name: "",
  address: "",
  price: "",
  distance: "",
  wide: "",
  facility: "",
  security: "",
})
```

Catatan perbaikan dari kondisi awal `App.jsx`:

- State `data` sebaiknya diganti menjadi `kosts` agar lebih jelas.
- `setData(err)` pada request `GET` harus diperbaiki menjadi mengambil `res.data.data`.
- Komponen harus mengembalikan JSX yang valid, bukan `return()` kosong.

## Alur Data

### Load Data Kost

1. Saat komponen pertama kali render, jalankan `fetchKosts()` dari `useEffect`.
2. `fetchKosts()` menjalankan `Axios.get("http://localhost:8080/")`.
3. Ambil array dari `response.data.data`.
4. Simpan ke state `kosts`.
5. Jika gagal, tampilkan pesan error sederhana di halaman.

### Tambah Data Kost

1. User klik tombol `Tambah Kost`.
2. Modal terbuka.
3. User mengisi form.
4. User klik submit.
5. Jalankan `Axios.post("http://localhost:8080/", payload)`.
6. Jika sukses:
   - Tambahkan data baru ke state `kosts`, atau panggil ulang `fetchKosts()`.
   - Reset form.
   - Tutup modal.
7. Jika gagal, tampilkan pesan error di modal.

## Rencana Implementasi `client/src/App.jsx`

1. Import dependency:

```jsx
import { useEffect, useState } from "react"
import Axios from "axios"
```

2. Tambahkan konstanta API:

```jsx
const API_URL = "http://localhost:8080"
```

3. Buat state utama untuk data, modal, loading, submit, error, dan form.
4. Buat function `fetchKosts()` untuk mengambil data dari API.
5. Buat function `handleInputChange()` untuk update form.
6. Buat function `handleSubmit()` untuk validasi sederhana dan POST data.
7. Buat function `openModal()` dan `closeModal()`.
8. Render topbar.
9. Render section konten dan grid card data kost.
10. Render empty state jika data kosong.
11. Render loading state ketika data sedang diambil.
12. Render modal secara conditional ketika `isModalOpen === true`.

## Struktur JSX Yang Disarankan

```text
<main>
  <header>Topbar + tombol Tambah Kost</header>

  <section>
    <div>Judul dan deskripsi</div>
    <div>Grid card data kost</div>
  </section>

  {isModalOpen && (
    <div>Overlay blur</div>
    <div>Modal form Tambah Kost</div>
  )}
</main>
```

## Detail Styling Tailwind

Topbar:

```text
sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur
```

Container:

```text
mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8
```

Grid:

```text
grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4
```

Card:

```text
rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md
```

Button utama:

```text
rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700
```

Overlay modal:

```text
fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm
```

Modal box:

```text
fixed left-1/2 top-1/2 z-50 w-[92%] max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white p-6 shadow-2xl transition
```

## Error dan Empty State

Loading state:

```text
Memuat data kost...
```

Error state:

```text
Gagal memuat data kost. Pastikan API berjalan di http://localhost:8080.
```

Empty state:

```text
Belum ada data kost. Klik tombol Tambah Kost untuk menambahkan data pertama.
```

## Kriteria Selesai

Implementasi dianggap selesai jika:

1. `client/src/App.jsx` menampilkan halaman Carikost dengan topbar.
2. Tombol `Tambah Kost` membuka modal popup.
3. Modal memiliki background blur dan animasi smooth.
4. Form modal berisi semua field data kost.
5. Submit form berhasil mengirim data ke API `POST http://localhost:8080/`.
6. Data dari API `GET http://localhost:8080/` tampil sebagai card dalam grid 4 kolom pada desktop.
7. UI menggunakan warna putih dan biru dengan style modern, minimalist, clean.
8. Loading, error, dan empty state tersedia.
9. Tidak ada error runtime React di browser console.

## Catatan Teknis

- Pastikan API Go berjalan pada port `8080`.
- Pastikan client Vite berjalan pada port `5173`, karena CORS API mengizinkan origin `http://localhost:5173`.
- Jika ingin lebih fleksibel, `API_URL` bisa dipindahkan ke env client, misalnya `VITE_API_URL=http://localhost:8080`.
- Response API membungkus data di properti `data`, sehingga frontend harus membaca `response.data.data`.
