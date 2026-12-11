// Modul antarmuka: input, statistik, dan gambar tree (SVG).
const $ = id => document.getElementById(id);
const BATAS_GAMBAR = 1500;
let hasil = null, geser = { x: 0, y: 0, z: 1 };

function proses() {
  $("pesan").textContent = "";
  try {
    const a = bacaDeret($("deret").value);
    if (perkiraanVertex(a) === Infinity)
      throw new Error(`Tree akan lebih dari ${BATAS_VERTEX} vertex. Kurangi jumlah elemen.`);
    const mulai = performance.now();
    hasil = bangunTree(a);
    const waktu = performance.now() - mulai;
    if (a.length > 18) $("pesan").textContent = "Peringatan: N > 18, ukuran tree bisa tumbuh eksponensial.";
    if (!a.length) $("pesan").textContent = "Deret kosong, tree hanya berisi dummy root.";
    const s = hasil.stat;
    $("statistik").innerHTML = [["l_max", s.lmax], ["Vertex (v)", s.v], ["Edge (e)", s.e],
      ["Cek e = v - 1", s.e === s.v - 1 ? "Benar" : "Salah"], ["Pendant vertex (leaf)", s.leaf],
      ["Solusi optimal", hasil.solusi.length], ["Waktu", waktu.toFixed(3) + " ms"]]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    tampilkan();
  } catch (err) {
    hasil = null;
    $("pesan").textContent = err.message;
    $("statistik").innerHTML = $("solusi").innerHTML = $("kanvas").innerHTML = "";
  }
}

function tampilkan() {
  if (!hasil) return;
  const dipakai = $("semua").checked ? hasil.solusi : hasil.solusi.slice(0, 1);
  $("solusi").innerHTML = dipakai.slice(0, 100)
    .map(p => `<li>${p.map(s => s.nilai).join(" → ")} <small>(indeks ${p.map(s => s.indeks + 1).join(", ")})</small></li>`).join("");
  if (dipakai.length > 100)
    $("solusi").innerHTML += `<small>Hanya 100 dari ${dipakai.length} solusi yang didaftar.</small>`;
  gambar(dipakai);
}

function gambar(solusi) {
  const sorot = new Set(solusi.flat());
  // Tree terlalu besar: yang digambar hanya jalur solusi.
  const penuh = hasil.stat.v <= BATAS_GAMBAR;
  const semuaSorot = penuh ? null : new Set(solusi.slice(0, 100).flat());
  const info = "Tree terlalu besar untuk digambar utuh, hanya jalur solusi yang ditampilkan.";
  // Ditambahkan, bukan ditimpa, supaya peringatan N > 18 tetap terlihat.
  if (!penuh && !$("pesan").textContent.includes(info)) $("pesan").textContent += " " + info;
  let kolom = 0, garis = "", bulat = "";
  // Leaf mengisi kolom berurutan, induk diletakkan di tengah anak-anaknya.
  function letak(s) {
    const anak = s.anak.filter(c => penuh || semuaSorot.has(c));
    const xs = anak.map(letak);
    const x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : kolom++ * 46;
    const y = s.level * 80;
    anak.forEach((c, i) => {
      const garisSorot = sorot.has(c) ? "sorot" : "";
      garis += `<line class="${garisSorot}" x1="${x}" y1="${y}" x2="${xs[i]}" y2="${y + 80}"/>`;
    });
    const kelas = s.level === 0 ? "root" : sorot.has(s) ? "sorot" : "";
    bulat += `<g class="${kelas}"><circle cx="${x}" cy="${y}" r="18"/><text x="${x}" y="${y}">${s.nilai ?? "∅"}</text></g>`;
    return x;
  }
  const xRoot = letak(hasil.root);
  $("kanvas").innerHTML = `<g id="isi">${garis}${bulat}</g>`;
  geser = { x: $("kanvas").clientWidth / 2 - xRoot, y: 40, z: 1 };
  perbarui();
}

function perbarui() {
  $("isi")?.setAttribute("transform", `translate(${geser.x} ${geser.y}) scale(${geser.z})`);
}

function zoom(faktor, px = $("kanvas").clientWidth / 2, py = $("kanvas").clientHeight / 2) {
  const z = Math.min(4, Math.max(0.05, geser.z * faktor));
  const r = z / geser.z;
  geser = { x: px - (px - geser.x) * r, y: py - (py - geser.y) * r, z };
  perbarui();
}

$("kanvas").addEventListener("wheel", e => {
  e.preventDefault();
  zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.offsetX, e.offsetY);
}, { passive: false });
$("kanvas").addEventListener("pointerdown", e => $("kanvas").setPointerCapture(e.pointerId));
$("kanvas").addEventListener("pointermove", e => {
  if (!e.buttons) return;
  geser.x += e.movementX;
  geser.y += e.movementY;
  perbarui();
});

$("proses").onclick = proses;
$("deret").onkeydown = e => { if (e.key === "Enter") proses(); };
$("semua").onchange = tampilkan;
$("besar").onclick = () => zoom(1.3);
$("kecil").onclick = () => zoom(1 / 1.3);
document.querySelectorAll("[data-deret]").forEach(b =>
  b.onclick = () => { $("deret").value = b.dataset.deret; proses(); });

$("acak").onclick = () => {
  const n = Number($("n").value), min = Number($("min").value), max = Number($("max").value);
  const lo = Math.ceil(min), hi = Math.floor(max);
  const kosong = ["n", "min", "max"].some(id => $(id).value === "");
  if (kosong || !Number.isInteger(n) || n < 0 || n > 100 || lo > hi) {
    $("pesan").textContent = "Isi N (0 sampai 100), min, dan max. Rentang min-max harus memuat bilangan bulat.";
    return;
  }
  $("deret").value = Array.from({ length: n }, () => lo + Math.floor(Math.random() * (hi - lo + 1))).join(", ");
  proses();
};

$("file").onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  // Input satu baris membuang karakter newline, jadi ubah dulu ke spasi supaya angka tidak menempel.
  $("deret").value = (await f.text()).trim().replace(/\s+/g, " ");
  e.target.value = "";
  proses();
};

proses();
