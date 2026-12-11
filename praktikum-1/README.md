# LMIS dengan Pemodelan Tree

Tugas Praktikum 1 Teori Graph. Program ini mencari subsequence naik terpanjang dari sebuah deret angka dengan cara membangun tree-nya secara langsung, lalu menelusurinya.

## Fitur
- Input manual (koma atau spasi), preset, deret acak, dan unggah .txt/.csv
- Diagram tree yang bisa digeser dan di-zoom, jalur terpanjang diberi warna
- Pilihan tampilkan satu atau semua solusi
- Statistik: l_max, vertex, edge, leaf, jumlah solusi, waktu pembangunan tree

## Cara menjalankan
Tidak perlu instalasi apa pun. Clone atau unduh ZIP repo ini, lalu buka `index.html` di browser.

## Struktur
    index.html     halaman utama
    src/tree.js    logika tree
    src/ui.js      antarmuka dan visualisasi
    src/style.css  tampilan
    data/          contoh file input

## Aturan tree
Level 0 berisi dummy root. Semua elemen jadi anaknya di level 1. Anak dari a_i adalah setiap a_j dengan j > i dan a_j > a_i.

## Kaitan dengan Teori Graph
| Konsep | Di kode |
|---|---|
| Connected acyclic graph | Setiap simpul baru di `tumbuhkan` punya tepat satu induk, jadi semuanya terhubung dan tidak mungkin ada siklus |
| Dummy root | Objek `root` di `bangunTree` |
| Level vertex | Properti `level` (level induk + 1) |
| Pendant vertex | Simpul non-root tanpa anak, dihitung di `stat.leaf` |
| Teorema 2-1 (path unik) | `ambilPath` cukup naik lewat `induk` |
| Teorema 2-2 (e = v - 1) | `v` dan `e` dihitung saat membangun, lalu dicek di panel statistik |

## Catatan
- Dummy root tidak dihitung sebagai leaf, walaupun derajatnya 1 saat anaknya cuma satu.
- Solusi dibedakan berdasarkan indeks. Pada deret duplikat, urutan nilai yang sama bisa muncul lebih dari sekali.
- N > 18 memunculkan peringatan. Tree di atas 300.000 vertex ditolak, dan di atas 1.500 vertex hanya jalur solusi yang digambar.
- Deret naik dengan N elemen menghasilkan 2^N vertex.
