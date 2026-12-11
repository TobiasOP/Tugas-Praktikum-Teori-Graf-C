// Modul logika: membangun dan menelusuri tree. Tidak menyentuh tampilan sama sekali.
const BATAS_VERTEX = 300000;

// Ubah teks (pemisah koma, spasi, titik koma, atau baris baru) jadi array angka.
function bacaDeret(teks) {
  return teks.split(/[\s,;]+/).filter(Boolean).map(t => {
    const x = Number(t);
    if (!Number.isFinite(x)) throw new Error(`"${t}" bukan angka.`);
    return x;
  });
}

// Hitung dulu berapa vertex yang akan terbentuk, supaya browser tidak hang.
// Ini cuma pengaman. Jawaban LMIS tetap dicari lewat tree.
function perkiraanVertex(a) {
  const ukuran = new Array(a.length).fill(1);
  let total = 1; // dummy root
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = i + 1; j < a.length; j++) if (a[j] > a[i]) ukuran[i] += ukuran[j];
    total += ukuran[i];
    if (total > BATAS_VERTEX) return Infinity;
  }
  return total;
}

function bangunTree(a) {
  // Dummy root: level 0, indeks -1, tidak punya nilai.
  const root = { indeks: -1, nilai: null, level: 0, induk: null, anak: [] };
  const stat = { v: 1, e: 0, leaf: 0, lmax: 0 };
  const terdalam = []; // semua vertex yang ada di level lmax

  function tumbuhkan(simpul) {
    // Calon anak ada di sebelah kanan induk. Untuk root, mulai dari indeks 0.
    for (let j = simpul.indeks + 1; j < a.length; j++) {
      // Root menerima semua elemen. Selain itu harus naik ketat (a_j > a_i).
      if (simpul !== root && a[j] <= simpul.nilai) continue;
      const anak = { indeks: j, nilai: a[j], level: simpul.level + 1, induk: simpul, anak: [] };
      simpul.anak.push(anak);
      stat.v++;
      stat.e++; // tiap anak baru menambah tepat satu edge
      tumbuhkan(anak);
    }
    if (simpul === root) return;
    if (simpul.anak.length === 0) stat.leaf++; // pendant vertex
    if (simpul.level > stat.lmax) {
      stat.lmax = simpul.level;
      terdalam.length = 0;
    }
    if (simpul.level === stat.lmax) terdalam.push(simpul);
  }

  tumbuhkan(root);
  return { root, stat, solusi: terdalam.map(ambilPath) };
}

// Teorema 2-1: path antara root dan sebuah vertex itu unik,
// jadi cukup naik lewat induk sampai ketemu dummy root.
function ambilPath(simpul) {
  const path = [];
  for (let s = simpul; s.induk; s = s.induk) path.unshift(s);
  return path;
}

if (typeof module !== "undefined") module.exports = { bacaDeret, perkiraanVertex, bangunTree };
