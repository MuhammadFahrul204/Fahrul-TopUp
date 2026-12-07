const NOMOR_WA = "62895326656075";

const games = [
  {
    id: "galaxy", nama: "Mobile Legends", emoji: "🚀", mata: "Diamond", zona: true,
     gambar: "logoml.jpg",
    paket: [
      { jumlah: 86,   harga: 19000 },
      { jumlah: 172,  harga: 38000 },
      { jumlah: 257,  harga: 57000 },
      { jumlah: 344,  harga: 76000 },
      { jumlah: 706,  harga: 152000 },
      { jumlah: 2195, harga: 455000 }
    ]
  },
  {
    id: "naga", nama: "Free Fire", emoji: "🐉", mata: "Diamond", zona: false,
    gambar: "logoff.png",
    paket: [
      { jumlah: 70,   harga: 10000 },
      { jumlah: 100,  harga: 14000 },
      { jumlah: 510,  harga: 71000 },
      { jumlah: 1000, harga: 135000 },
      { jumlah: 2160, harga: 981000 }
    ]
  },
  {
    id: "pixel", nama: "PUBG Mobile", emoji: "🎯", mata: "Uc", zona: false,
     gambar: "PUBG.png",
    paket: [
      { jumlah: 50,   harga: 10000 },
      { jumlah: 120,  harga: 24000 },
      { jumlah: 310,  harga: 60000 },
      { jumlah: 700,  harga: 130000 },
      { jumlah: 1500, harga: 275000 }
    ]
  },
  {
    id: "racer", nama: "Clash of Clans (CoC)", emoji: "🏎️", mata: "Gems", zona: true,
    gambar: "COC.jpg",
    paket: [
      { jumlah: 100,  harga: 12000 },
      { jumlah: 500,  harga: 58000 },
      { jumlah: 1200, harga: 135000 },
      { jumlah: 3000, harga: 330000 }
    ]
  }
];

const metodeBayar = [
  { id: "qris",  nama: "QRIS",         ic: "📱", fee: 750,  label: "Scan QRIS (kode contoh)", nomor: "QRIS-0000-1234-5678" },
  { id: "dana",  nama: "DANA",         ic: "💙", fee: 1000, label: "Transfer ke DANA (contoh)", nomor: "0812-3456-7890" },
  { id: "ovo",   nama: "OVO",          ic: "💜", fee: 1000, label: "Transfer ke OVO (contoh)", nomor: "0812-3456-7890" },
  { id: "gopay", nama: "GoPay",        ic: "💚", fee: 1000, label: "Transfer ke GoPay (contoh)", nomor: "0812-3456-7890" },
  { id: "bank",  nama: "Transfer Bank", ic: "🏦", fee: 2500, label: "Virtual Account (contoh)", nomor: "8077 0812 3456 7890" }
];

const promoList = { FAHRUL10: 10, GAMER5: 5 };

let state = { game: null, paket: null, metode: null, persenPromo: 0 };
let timerId = null;
let orderAktif = null;

const $ = function (id) { return document.getElementById(id); };

function rupiah(n) { return "Rp " + n.toLocaleString("id-ID"); }

function buat(tag, kelas, teks) {
  const e = document.createElement(tag);
  if (kelas) e.className = kelas;
  if (teks !== undefined) e.textContent = teks;
  return e;
}

function ambilOrder() {
  return JSON.parse(localStorage.getItem("fahrulTopupOrders")) || [];
}
function simpanOrder(daftar) {
  localStorage.setItem("fahrulTopupOrders", JSON.stringify(daftar));
}

function tampilkanGame() {
  const grid = $("gameGrid");
  grid.innerHTML = "";
  games.forEach(function (g) {
    const kartu = buat("button", "game-card");
    kartu.type = "button";
    kartu.dataset.id = g.id;
    const ikon = buat("div", "game-icon");
    if (g.gambar) {
      const img = document.createElement("img");
      img.src = g.gambar;
      img.alt = g.nama;
      ikon.appendChild(img);
    } else {
      ikon.textContent = g.emoji;
    }
    kartu.appendChild(ikon);
    kartu.appendChild(buat("h3", "", g.nama));
    kartu.appendChild(buat("p", "", "Top up " + g.mata));
    kartu.addEventListener("click", function () { pilihGame(g.id); });
    grid.appendChild(kartu);
  });
}

function pilihGame(id) {
  state.game = games.find(function (g) { return g.id === id; });
  state.paket = null;
  state.metode = null;

  document.querySelectorAll(".game-card").forEach(function (k) {
    k.classList.toggle("active", k.dataset.id === id);
  });

  $("topupSection").hidden = false;
  $("selectedGameTitle").textContent = (state.game.gambar ? "" : state.game.emoji + " ") + state.game.nama;
  $("zoneId").hidden = !state.game.zona;
  $("userId").value = "";
  $("zoneId").value = "";
  $("formError").textContent = "";

  tampilkanPaket();
  tampilkanMetode();
  perbaruiRingkasan();

  $("topupSection").scrollIntoView({ behavior: "smooth" });
}

function tampilkanPaket() {
  const grid = $("packageGrid");
  grid.innerHTML = "";
  state.game.paket.forEach(function (p, i) {
    const b = buat("button", "package");
    b.type = "button";
    b.appendChild(buat("b", "", p.jumlah.toLocaleString("id-ID") + " " + state.game.mata));
    b.appendChild(buat("span", "", rupiah(p.harga)));
    b.addEventListener("click", function () {
      state.paket = p;
      grid.querySelectorAll(".package").forEach(function (x, j) { x.classList.toggle("selected", j === i); });
      perbaruiRingkasan();
    });
    grid.appendChild(b);
  });
}

function tampilkanMetode() {
  const grid = $("paymentGrid");
  grid.innerHTML = "";
  metodeBayar.forEach(function (m, i) {
    const b = buat("button", "payment");
    b.type = "button";
    b.appendChild(buat("span", "ic", m.ic));
    b.appendChild(buat("b", "", m.nama));
    b.appendChild(buat("small", "", "Admin " + rupiah(m.fee)));
    b.addEventListener("click", function () {
      state.metode = m;
      grid.querySelectorAll(".payment").forEach(function (x, j) { x.classList.toggle("selected", j === i); });
      perbaruiRingkasan();
    });
    grid.appendChild(b);
  });
}

function hitung() {
  const harga = state.paket ? state.paket.harga : 0;
  const diskon = Math.round(harga * state.persenPromo / 100);
  const admin = state.metode ? state.metode.fee : 0;
  return { harga: harga, diskon: diskon, admin: admin, total: harga - diskon + admin };
}

function akunTeks() {
  const u = $("userId").value.trim();
  const z = $("zoneId").value.trim();
  if (!u) return "-";
  return state.game && state.game.zona && z ? u + " (" + z + ")" : u;
}

function perbaruiRingkasan() {
  const h = hitung();
  $("sumGame").textContent   = state.game ? state.game.nama : "-";
  $("sumAkun").textContent   = akunTeks();
  $("sumPaket").textContent  = state.paket ? state.paket.jumlah.toLocaleString("id-ID") + " " + state.game.mata : "-";
  $("sumMetode").textContent = state.metode ? state.metode.nama : "-";
  $("sumHarga").textContent  = rupiah(h.harga);
  $("sumDiskon").textContent = "- " + rupiah(h.diskon);
  $("sumAdmin").textContent  = rupiah(h.admin);
  $("sumTotal").textContent  = rupiah(h.total);
}

$("userId").addEventListener("input", perbaruiRingkasan);
$("zoneId").addEventListener("input", perbaruiRingkasan);

$("promoBtn").addEventListener("click", function () {
  const kode = $("promoInput").value.trim().toUpperCase();
  const pesan = $("promoMsg");

  if (promoList[kode]) {
    state.persenPromo = promoList[kode];
    pesan.textContent = "Promo " + kode + " aktif: diskon " + promoList[kode] + "%.";
    pesan.style.color = "var(--hijau)";
  } else {
    state.persenPromo = 0;
    pesan.textContent = kode ? "Kode promo tidak valid." : "Masukkan kode promo dulu.";
    pesan.style.color = "var(--merah)";
  }
  perbaruiRingkasan();
});

function validasi() {
  const u = $("userId").value.trim();
  const z = $("zoneId").value.trim();
  const wa = $("waInput").value.replace(/[\s-]/g, "");

  if (!/^\d{5,20}$/.test(u)) return "User ID harus berupa angka (minimal 5 digit).";
  if (state.game.zona && !/^\d{1,8}$/.test(z)) return "Server / Zone ID wajib diisi (angka).";
  if (!state.paket) return "Pilih nominal top up dulu.";
  if (!state.metode) return "Pilih metode pembayaran dulu.";
  if (!/^(08|628)\d{8,12}$/.test(wa)) return "Nomor WhatsApp tidak valid (contoh 0812xxxxxxx).";
  return "";
}

function buatKodeOrder() {
  return "FT-" + Date.now().toString(36).toUpperCase().slice(-6);
}

$("buyBtn").addEventListener("click", function () {
  const err = validasi();
  $("formError").textContent = err;
  if (err) return;

  const h = hitung();
  const order = {
    kode: buatKodeOrder(),
    game: state.game.nama,
    akun: akunTeks(),
    nominal: state.paket.jumlah.toLocaleString("id-ID") + " " + state.game.mata,
    metode: state.metode.nama,
    label: state.metode.label,
    nomor: state.metode.nomor,
    total: h.total,
    status: "Menunggu Pembayaran",
    waktu: Date.now()
  };

  const daftar = ambilOrder();
  daftar.unshift(order);
  simpanOrder(daftar);

  bukaInvoice(order);
  tampilkanDaftarOrder();
});

function bukaInvoice(order) {
  orderAktif = order;
  $("invCode").textContent = order.kode;

  const list = $("invList");
  list.innerHTML = "";
  [
    ["Game", order.game],
    ["Akun", order.akun],
    ["Nominal", order.nominal],
    ["Pembayaran", order.metode],
    ["Total bayar", rupiah(order.total)]
  ].forEach(function (baris) {
    const li = buat("li");
    li.appendChild(buat("span", "", baris[0]));
    li.appendChild(buat("b", "", baris[1]));
    list.appendChild(li);
  });

  $("invPayLabel").textContent = order.label;
  $("invPayNumber").textContent = order.nomor;
  $("invStatus").textContent = "";
  $("paidBtn").hidden = order.status !== "Menunggu Pembayaran";
  $("modalBg").hidden = false;

  mulaiTimer(order);
}

function mulaiTimer(order) {
  clearInterval(timerId);
  const batas = order.waktu + 15 * 60 * 1000;

  function tick() {
    const sisa = Math.max(0, batas - Date.now());
    const m = String(Math.floor(sisa / 60000)).padStart(2, "0");
    const d = String(Math.floor((sisa % 60000) / 1000)).padStart(2, "0");
    $("invTimer").textContent = m + ":" + d;
    if (sisa === 0) clearInterval(timerId);
  }
  tick();
  timerId = setInterval(tick, 1000);
}

function tutupInvoice() {
  clearInterval(timerId);
  $("modalBg").hidden = true;
}

$("paidBtn").addEventListener("click", function () {
  const daftar = ambilOrder();
  const o = daftar.find(function (x) { return x.kode === orderAktif.kode; });
  if (o) o.status = "Berhasil";
  simpanOrder(daftar);

  orderAktif.status = "Berhasil";
  $("paidBtn").hidden = true;
  clearInterval(timerId);
  $("invStatus").textContent = "Pembayaran terkonfirmasi (simulasi). Top up berhasil diproses!";
  tampilkanDaftarOrder();
});

$("closeModal").addEventListener("click", tutupInvoice);
$("modalBg").addEventListener("click", function (e) {
  if (e.target === $("modalBg")) tutupInvoice();
});

function tampilkanDaftarOrder() {
  const kunci = $("cekInput").value.trim().toUpperCase();
  let daftar = ambilOrder();
  if (kunci) {
    daftar = daftar.filter(function (o) { return o.kode === kunci; });
  } else {
    daftar = daftar.slice(0, 5);
  }

  const box = $("orderList");
  box.innerHTML = "";

  if (daftar.length === 0) {
    box.appendChild(buat("p", "empty", kunci ? "Pesanan tidak ditemukan." : "Belum ada pesanan di browser ini."));
    return;
  }

  daftar.forEach(function (o) {
    const item = buat("div", "order-item");
    const atas = buat("div", "top");
    atas.appendChild(buat("b", "", o.kode));
    atas.appendChild(buat("span", "status " + (o.status === "Berhasil" ? "ok" : "wait"), o.status));
    item.appendChild(atas);
    item.appendChild(buat("div", "", o.game + " - " + o.nominal));
    item.appendChild(buat("small", "", "ID " + o.akun + " | " + rupiah(o.total) + " | " + new Date(o.waktu).toLocaleString("id-ID")));
    box.appendChild(item);
  });
}

$("cekBtn").addEventListener("click", tampilkanDaftarOrder);

$("menuToggle").addEventListener("click", function () {
  $("navMenu").classList.toggle("show");
});
$("navMenu").addEventListener("click", function (e) {
  if (e.target.tagName === "A") $("navMenu").classList.remove("show");
});

$("waLink").href = "https://wa.me/" + NOMOR_WA + "?text=" +
  encodeURIComponent("Halo admin Fahrul Topup, saya butuh bantuan.");

tampilkanGame();
tampilkanDaftarOrder();