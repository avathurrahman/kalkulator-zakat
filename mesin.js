/* kalkulator zakat: mal (uang, dagang), emas, fitrah, pertanian, plus infak sunnah dari penghasilan.
 * Jalan di peramban dan Node, tanpa dependensi. Alat hitung, bukan fatwa.
 *
 * Posisi (Al-Amwal, An-Nizham al-Iqtishadi, materi Shariapreneur Modul 1; dibaca 30 Des 2026):
 *  - empat jenis harta zakat: ternak, tanaman dan buah, uang (emas-perak), barang dagangan
 *  - TIDAK ada jenis "penghasilan/profesi": gaji = mal mustafad, wajib haul; setelah tersimpan jadi uang
 *    dan dizakati sebagai uang bila mencapai nishab dan haul
 *  - nishab uang: salah satu dari 85 g emas atau 595 g perak; kadar 2,5%
 *  - tanaman: empat jenis (gandum, jewawut, kurma, kismis), 5 wasaq (= 300 sha'); 10% tadah hujan, 5% pengairan buatan
 *  - infak dari penghasilan: sunnah, bukan zakat, besarnya bebas
 * Konversi (85 g, 595 g, 1 sha' = 2,176 kg) adalah konversi penulis; bukan angka tunggal antar mazhab.
 */
(function (akar) {
  "use strict";

  var SHA_BAWAAN = 2.176;   // kg, konversi penulis; berat sha' bergantung jenis hasil
  var SHA_PER_NISAB = 300;  // 5 wasaq x 60 sha'

  function angka(x, bawaan) {
    if (x === "" || x === null || x === undefined) return bawaan === undefined ? 0 : bawaan;
    var s = String(x).trim().replace(/[^\d.,-]/g, "");
    if (/^-?\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, "");
    else s = s.replace(",", ".");
    var n = Number(s);
    return isNaN(n) ? (bawaan === undefined ? 0 : bawaan) : n;
  }

  // Untuk kolom yang memang desimal (berat sha', kg per jiwa, persen): "2,176" dan "2.176" sama-sama 2,176.
  // angka() di atas menganggap pola 1-3 digit + pemisah + 3 digit sebagai ribuan (benar untuk rupiah), jadi
  // kolom desimal wajib memakai ini; kalau tidak "2,176" terbaca 2176 dan nisab melonjak.
  function desimal(x, bawaan) {
    if (x === "" || x === null || x === undefined) return bawaan;
    if (typeof x === "number") return isNaN(x) ? bawaan : x;
    var s = String(x).trim().replace(/[^\d.,-]/g, "").replace(",", ".");
    var n = Number(s);
    return isNaN(n) ? bawaan : n;
  }

  function bulat(n) { return Math.round(n); }

  // Nisab uang: salah satu dari 85 g emas atau 595 g perak. Bila harga perak diisi, dipakai yang lebih rendah.
  function nisabUang(hargaEmas, hargaPerak) {
    var emas = 85 * hargaEmas;
    var perak = hargaPerak > 0 ? 595 * hargaPerak : 0;
    return { emas: emas, perak: perak, dipakai: perak > 0 ? Math.min(emas, perak) : emas, pakaiPerak: perak > 0 && perak < emas };
  }

  function zakatMal(m) {
    var kas = angka(m.kas), emasRp = angka(m.emasRp), piutang = angka(m.piutang);
    var dagang = angka(m.barangDagang), utang = angka(m.utang);
    var harga = angka(m.hargaEmas), hargaPerak = angka(m.hargaPerak);
    var haul = m.haul !== false;
    var salah = [], catatan = [];
    if (harga <= 0) salah.push("Isi harga emas per gram untuk menghitung nisab.");
    if ([kas, emasRp, piutang, dagang, utang, hargaPerak].some(function (x) { return x < 0; })) salah.push("Angka tidak boleh negatif.");
    if (salah.length) return { salah: salah, catatan: catatan };
    var bruto = kas + emasRp + piutang + dagang;
    var netto = bruto - utang;
    var n = nisabUang(harga, hargaPerak);
    var nisab = n.dipakai;
    if (netto < 0) catatan.push("Utang lebih besar dari harta zakat. Tidak ada yang dizakati tahun ini.");
    if (n.pakaiPerak) catatan.push("Dipakai nisab perak (595 gram = " + bulat(n.perak).toLocaleString("id-ID") + " rupiah) karena lebih rendah dari nisab emas; zakat wajib bila mencapai salah satunya. Banyak lembaga memakai nisab emas saja, itu khilaf.");
    else if (hargaPerak <= 0) catatan.push("Nisab dihitung dari emas saja. Isi harga perak per gram bila Anda mengikuti 'salah satu dari nisab emas atau perak'.");
    if (netto < nisab) catatan.push("Belum mencapai nisab (" + bulat(nisab).toLocaleString("id-ID") + " rupiah).");
    if (!haul) catatan.push("Belum satu tahun (haul). Harta yang belum haul belum wajib dizakati.");
    var kena = netto >= nisab && haul;
    return {
      salah: salah, catatan: catatan, kena: kena, bruto: bulat(bruto), netto: bulat(netto), nisab: bulat(nisab),
      nisabEmas: bulat(n.emas), nisabPerak: bulat(n.perak),
      zakat: kena ? bulat(netto * 0.025) : 0
    };
  }

  function zakatEmas(m) {
    var gram = desimal(m.gram, 0), harga = angka(m.hargaEmas);
    var haul = m.haul !== false;
    var salah = [], catatan = [];
    if (gram < 0 || harga < 0) salah.push("Angka tidak boleh negatif.");
    if (harga <= 0) salah.push("Isi harga emas per gram.");
    if (salah.length) return { salah: salah, catatan: catatan };
    var nisabGram = 85;
    if (gram < nisabGram) catatan.push("Belum mencapai nisab 85 gram. Angka 85 gram adalah konversi 20 dinar; sebagian mazhab memakai 77,5 gram (Syafi'i, Maliki, Hanbali) atau 107,75 gram (Hanafi).");
    if (!haul) catatan.push("Belum satu tahun (haul).");
    if (m.perhiasan) catatan.push("Emas perhiasan yang dipakai sehari-hari: tidak wajib zakat menurut pendapat yang dipakai di kitab (Hanafi berbeda); yang disimpan atau diperdagangkan wajib. Ini khilaf, tanyakan ke ahli.");
    var kena = gram >= nisabGram && haul;
    return {
      salah: salah, catatan: catatan, kena: kena, nisabGram: nisabGram,
      zakatGram: kena ? Math.round(gram * 0.025 * 100) / 100 : 0,
      zakatRp: kena ? bulat(gram * harga * 0.025) : 0
    };
  }

  function zakatFitrah(m) {
    var jiwa = angka(m.jiwa), hargaBeras = angka(m.hargaBeras), kg = desimal(m.kgPerJiwa, 2.5);
    var salah = [], catatan = [];
    if (jiwa <= 0) salah.push("Isi jumlah jiwa.");
    if (hargaBeras < 0 || kg <= 0) salah.push("Angka tidak valid.");
    if (salah.length) return { salah: salah, catatan: catatan };
    var totalKg = Math.round(jiwa * kg * 100) / 100;
    catatan.push("Satu sha' dihitung " + kg + " kg per jiwa. Berat satu sha' bergantung jenis makanan pokoknya; ikuti ketetapan lembaga setempat bila berbeda.");
    return {
      salah: salah, catatan: catatan, totalKg: totalKg, kgPerJiwa: kg,
      zakatRp: bulat(totalKg * hargaBeras)
    };
  }

  // jenis: gandum | jewawut | kurma | kismis | lain
  function zakatPertanian(m) {
    var kg = angka(m.hasilKg), sha = desimal(m.shaKg, SHA_BAWAAN);
    var berbiaya = m.berbiaya === true || m.berbiaya === "ya";
    var jenis = ["gandum", "jewawut", "kurma", "kismis"].indexOf(m.jenis) >= 0 ? m.jenis : "lain";
    var salah = [], catatan = [];
    if (kg < 0) salah.push("Hasil tidak boleh negatif.");
    if (sha <= 0) salah.push("Berat satu sha' harus lebih dari nol.");
    if (salah.length) return { salah: salah, catatan: catatan };
    var nisabKg = Math.round(SHA_PER_NISAB * sha * 10) / 10;
    if (jenis === "lain") {
      catatan.push("Menurut pendapat yang dipakai di kitab, zakat tanaman hanya pada empat jenis: gandum, jewawut, kurma, dan kismis. Beras, jagung, sayur, dan buah lain tidak termasuk. Sebagian mazhab memperluas ke makanan pokok yang bisa disimpan; itu khilaf, tanyakan ke ahli.");
      return { salah: salah, catatan: catatan, kena: false, jenis: jenis, nisabKg: nisabKg, zakatKg: 0 };
    }
    if (kg < nisabKg) catatan.push("Belum mencapai nisab " + nisabKg + " kg (5 wasaq = 300 sha' x " + sha + " kg). Konversi sha' ke kilogram bukan baku dan bergantung jenis hasil.");
    var kadar = berbiaya ? 0.05 : 0.10;
    catatan.push("Kadar " + (berbiaya ? "5" : "10") + " persen: " + (berbiaya ? "pengairan memakai biaya" : "tanpa biaya pengairan (hujan)") + ". Dikeluarkan saat panen, tanpa menunggu haul.");
    return {
      salah: salah, catatan: catatan, kena: kg >= nisabKg, jenis: jenis, nisabKg: nisabKg,
      zakatKg: kg >= nisabKg ? Math.round(kg * kadar * 100) / 100 : 0
    };
  }

  // Infak sunnah dari penghasilan. Bukan zakat; besarnya pilihan sendiri.
  function infakPenghasilan(m) {
    var gaji = angka(m.penghasilan), persen = desimal(m.persen, NaN);
    var salah = [], catatan = [];
    if (gaji <= 0) salah.push("Isi penghasilan per bulan.");
    if (!(persen > 0)) salah.push("Pilih atau isi persen infak.");
    else if (persen > 100) salah.push("Persen tidak boleh lebih dari 100.");
    if (salah.length) return { salah: salah, catatan: catatan };
    catatan.push("Ini infak sunnah, bukan zakat. Besarnya bebas dan tidak menggugurkan atau menggantikan zakat mal bila hartanya sudah wajib zakat.");
    return {
      salah: salah, catatan: catatan,
      infakBulan: bulat(gaji * persen / 100),
      infakTahun: bulat(gaji * persen / 100 * 12),
      persen: persen
    };
  }

  var api = { zakatMal: zakatMal, zakatEmas: zakatEmas, zakatFitrah: zakatFitrah,
              zakatPertanian: zakatPertanian, infakPenghasilan: infakPenghasilan,
              nisabUang: nisabUang, SHA_BAWAAN: SHA_BAWAAN };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  akar.mesinZakat = api;
})(typeof window !== "undefined" ? window : globalThis);
