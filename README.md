# SiKeMaSnt — Sistem Informasi Perizinan Santri

Frontend aplikasi perizinan santri menggunakan Bootstrap 5.3, Font Awesome, SweetAlert2, dan localStorage.

## Menjalankan aplikasi

1. Ekstrak folder project.
2. Buka folder project di VS Code.
3. Jalankan `index.html` melalui Live Server.
4. Klik Login untuk masuk ke halaman aplikasi.

## Akun awal

- Admin: username `admin`, password `bismillah123`.
- Santri: username dibuat oleh Admin pada form Data Santri. Password awal setiap santri `santri12345`.

## Susunan JavaScript

Semua file JavaScript berada di `assets/js/`.

### `core.js` — fungsi inti bersama
Dipakai semua halaman aplikasi. Mengelola localStorage, sesi login, pemeriksaan akses halaman, logout, notifikasi SweetAlert2, format tanggal, badge status, dan modal detail pengajuan.

### `pages/` — logika khusus per halaman

| File | Digunakan oleh | Fungsi |
|---|---|---|
| `login.js` | `authentication/login.html` | Login Admin/Santri dan tampilkan password |
| `dashboard-santri.js` | `dashboarduser.html` | Ringkasan akun dan izin milik Santri |
| `ajukan-izin.js` | `ajukanizin.html` | Form izin keluar/pulang dan penyimpanan pengajuan |
| `riwayat-santri.js` | `riwayatIzin.html` | Riwayat izin Santri |
| `dashboard-admin.js` | `dashboardadmin.html` | Ringkasan Admin dan reset riwayat izin |
| `data-santri.js` | `datasantri.html` | Tambah, ubah, hapus, cari, dan filter data Santri |
| `persetujuan-izin.js` | `pengajuanadmin.html` | Persetujuan atau penolakan pengajuan |
| `monitoring.js` | `monitoring.html` | Catat keberangkatan dan kepulangan |
| `riwayat-admin.js` | `riwayatadmin.html` | Riwayat seluruh izin |
| `laporan.js` | `laporan.html` | Rekap, filter periode, ekspor CSV |
| `profil.js` | `profiladmin.html`, `profiluser.html` | Data profil dan ganti password |

Setiap file memiliki komentar judul di bagian paling atas yang menjelaskan fungsi file tersebut.

## Logo

Area logo sengaja dikosongkan agar logo resmi SiKeMaSnt dapat dipasang sendiri. Belum ada referensi file gambar pada halaman.

## Form Izin Keluar

Form Izin Keluar menampilkan nama santri secara otomatis. Field NIS tidak ditampilkan pada formulir, sedangkan NIS tetap tersimpan sebagai data sistem untuk kebutuhan pemeriksaan dan riwayat. Data wali hanya digunakan pada form Izin Pulang. Status pengajuan ditentukan otomatis oleh sistem, dimulai dari `Menunggu`.

## Penyimpanan dan batasan

Data disimpan di `localStorage` browser. Data hanya tersedia pada browser/perangkat yang sama dan dapat terhapus ketika penyimpanan browser dihapus. Ini adalah prototipe frontend, bukan backend server atau sistem autentikasi untuk produksi.
