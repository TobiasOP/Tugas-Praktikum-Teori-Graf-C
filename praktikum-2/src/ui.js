// Modul antarmuka: input kotak awal dan gambar papan (SVG).
const $ = id => document.getElementById(id);
let awal = 0, tour = null;

const nama = v => "abcdefgh"[v % 8] + (Math.floor(v / 8) + 1);
// Titik tengah kotak. Baris 1 ada di bawah.
const tengah = v => [(v % 8) * 60 + 30, (7 - Math.floor(v / 8)) * 60 + 30];

// Menerima notasi catur (c3) atau "baris,kolom" (3,3).
function bacaKotak(teks) {
  const s = teks.trim().toLowerCase();
  let m = s.match(/^([a-h])([1-8])$/);
  if (m) return (m[2] - 1) * 8 + "abcdefgh".indexOf(m[1]);
  m = s.match(/^([1-8])\s*[, ]\s*([1-8])$/);
  return m ? (m[1] - 1) * 8 + (m[2] - 1) : null;
}

function gambar() {
  let svg = "";
  for (let v = 0; v < 64; v++) {
    const [x, y] = tengah(v);
    const gelap = (v % 8 + Math.floor(v / 8)) % 2 === 0;
    svg += `<rect data-v="${v}" class="${gelap ? "gelap" : "terang"}" x="${x - 30}" y="${y - 30}" width="60" height="60"/>`;
  }
  if (tour) {
    svg += `<polyline points="${tour.map(v => tengah(v).join(",")).join(" ")}" marker-end="url(#panah)"/>`;
    if ($("mode").value === "closed") {
      const [x1, y1] = tengah(tour[63]), [x2, y2] = tengah(tour[0]);
      svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }
    if ($("nomor").checked) tour.forEach((v, i) => {
      const [x, y] = tengah(v);
      svg += `<text x="${x - 26}" y="${y - 17}">${i + 1}</text>`;
    });
  }
  const [x, y] = tengah(awal);
  svg += `<circle cx="${x}" cy="${y}" r="9"/>`;
  $("isi").innerHTML = svg;
}

function pilih(v) {
  awal = v;
  tour = null;
  $("kotak").value = nama(v);
  $("hasil").textContent = `Kotak awal ${nama(v)}. Klik "Cari tour".`;
  gambar();
}

function jalankan() {
  const v = bacaKotak($("kotak").value);
  if (v === null) {
    tour = null; // jangan sisakan tour lama yang bisa beda mode
    gambar();
    $("hasil").textContent = "Isi dengan a1 sampai h8, atau baris,kolom (1-8).";
    return;
  }
  awal = v;
  const closed = $("mode").value === "closed";
  const mulai = performance.now();
  const r = cariTour(v, closed);
  const waktu = (performance.now() - mulai).toFixed(1);
  const cek = r ? verifikasi(r.path, closed) : [];
  const lolos = r && cek.every(c => c[1]);
  tour = lolos ? r.path : null;
  $("hasil").innerHTML = lolos
    ? `<p>Selesai dalam ${waktu} ms, ${r.mundur} backtrack, ${r.coba} percobaan.<br>|V| = 64, |E| = ${jumlahEdge}</p>
       <ul>${cek.map(c => `<li>✔ ${c[0]}</li>`).join("")}</ul><p>${tour.map(nama).join(" ")}</p>`
    : "Tour yang valid belum ditemukan, coba jalankan lagi.";
  gambar();
}

$("papan").onclick = e => {
  // Klik bisa mengenai garis, jadi hitung kotak dari posisi kursor.
  const r = $("papan").getBoundingClientRect();
  const x = Math.min(7, Math.floor((e.clientX - r.left) / r.width * 8));
  const y = Math.min(7, Math.floor((e.clientY - r.top) / r.height * 8));
  pilih((7 - y) * 8 + x);
};
$("cari").onclick = jalankan;
$("acak").onclick = () => { pilih(Math.floor(Math.random() * 64)); jalankan(); };
$("mode").onchange = jalankan;
$("nomor").onchange = gambar;
jalankan();
