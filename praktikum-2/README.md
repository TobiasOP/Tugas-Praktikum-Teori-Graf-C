# The Knight's Tour 8x8

Tugas Praktikum 2 Teori Graph. Papan catur dimodelkan sebagai graf tak berarah G = (V, E) dengan 64 vertex dan 168 edge.

## Fitur
- Open Tour (Hamiltonian path) dan Closed Tour (Hamiltonian cycle)
- Kotak awal lewat klik, notasi (c3), baris,kolom (3,3), atau Random Start
- Garis lintasan, titik awal, panah akhir, garis putus-putus penutup, nomor langkah
- Verifikasi otomatis sebelum hasil digambar

## Cara menjalankan
Buka `index.html` di browser. Tidak perlu instalasi.

## Struktur
    src/graph.js   graf, pencarian, verifikasi
    src/ui.js      input dan gambar papan
    src/style.css  tampilan

## Algoritma
1. Warnsdorff: pilih tetangga dengan sisa langkah paling sedikit.
2. Seri: pilih yang paling jauh dari pusat papan.
3. Jalan buntu: backtrack.
4. Closed Tour: cabang dipotong kalau semua tetangga kotak awal sudah terpakai.
5. Lewat 5000 simpul pencarian: ulangi dengan tie-break acak (maksimal 500 percobaan).
