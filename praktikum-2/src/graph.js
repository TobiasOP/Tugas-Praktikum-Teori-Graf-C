// Modul logika: graf G = (V, E), pencarian tour, dan verifikasi.
// Vertex bernomor 0..63. kolom = v % 8, baris = v / 8 (0 berarti baris 1).
const LANGKAH = [[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];

// Adjacency list: adj[v] berisi semua kotak yang bisa dicapai satu langkah kuda dari v.
const adj = Array.from({ length: 64 }, (_, v) =>
  LANGKAH.map(([dx, dy]) => [(v % 8) + dx, Math.floor(v / 8) + dy])
    .filter(([x, y]) => x >= 0 && x < 8 && y >= 0 && y < 8)
    .map(([x, y]) => y * 8 + x));
const jumlahEdge = adj.reduce((s, n) => s + n.length, 0) / 2; // 168

const jarakPusat = v => (v % 8 - 3.5) ** 2 + (Math.floor(v / 8) - 3.5) ** 2;

// Warnsdorff + backtracking. closed = true berarti cari Hamiltonian cycle.
function cariTour(awal, closed) {
  const dipakai = new Array(64).fill(false);
  const path = [awal];
  let simpul = 0, mundur = 0, batas = 0, acak = false;
  const derajat = v => adj[v].filter(u => !dipakai[u]).length;

  function dfs(v) {
    if (path.length === 64) return !closed || adj[v].includes(awal);
    if (++simpul > batas) return false;
    // Closed tour: minimal satu tetangga kotak awal harus masih kosong untuk jalan pulang.
    if (closed && derajat(awal) === 0) return false;
    // Urutan kandidat: derajat terkecil, lalu paling jauh dari pusat.
    // Pada percobaan ulang, seri dipecah secara acak.
    const kandidat = adj[v].filter(u => !dipakai[u])
      .map(u => ({ u, d: derajat(u), t: acak ? Math.random() : -jarakPusat(u) }))
      .sort((a, b) => a.d - b.d || a.t - b.t);
    for (const { u } of kandidat) {
      dipakai[u] = true;
      path.push(u);
      if (dfs(u)) return true;
      dipakai[u] = false; // backtrack
      path.pop();
      mundur++;
      if (simpul > batas) return false;
    }
    return false;
  }

  // Kalau satu percobaan terlalu lama, ulangi dari awal dengan tie-break lain.
  for (let coba = 1; coba <= 500; coba++) {
    dipakai.fill(false);
    dipakai[awal] = true;
    path.length = 1;
    batas = simpul + 5000;
    acak = coba > 1;
    if (dfs(awal)) return { path, mundur, coba };
  }
  return null;
}

// Empat pemeriksaan wajib sebelum hasil ditampilkan.
function verifikasi(path, closed) {
  const cek = [
    ["Jumlah kunjungan tepat 64", path.length === 64],
    ["Tidak ada kotak ganda", new Set(path).size === path.length],
    ["Semua perpindahan langkah kuda", path.slice(1).every((v, i) => adj[path[i]].includes(v))],
  ];
  if (closed) cek.push(["Kotak ke-64 menyerang kotak ke-1", adj[path[path.length - 1]].includes(path[0])]);
  return cek;
}

if (typeof module !== "undefined") module.exports = { adj, jumlahEdge, cariTour, verifikasi };
