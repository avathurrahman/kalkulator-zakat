/* kalkulator zakat: penghasilan, mal (dagang), emas, fitrah, pertanian.
 * Jalan di peramban dan Node, tanpa dependensi. Bukan fatwa; alat hitung.
 * Aturan: kadar 2,5% untuk mal/emas/penghasilan, nisab emas 85 gram; fitrah 1 sha'
 * (2,5 kg) per jiwa; pertanian 5% (berbiaya pengairan) atau 10% (tanpa biaya), nisab 653 kg. */
(function (akar) {
  "use strict";

  function angka(x, bawaan) {
    if (x === "" || x === null || x === undefined) return bawaan === undefined ? 0 : bawaan;
    var s = String(x).trim().replace(/[^\d.,-]/g, "");
    if (/^-?\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, "");
    else s = s.replace(",", ".");
    var n = Number(s);
    return isNaN(n) ? (bawaan === undefined ? 0 : bawaan) : n;
  }

  function bulat(n) { return Math.round(n); }

  // Nisab uang mengikuti harga emas: 85 gram x harga per gram.
  function nisabEmas(hargaEmas) { return 85 * hargaEmas; }

  function zakatPenghasilan(m) {
    var gaji = angka(m.penghasilan);
    var harga = angka(m.hargaEmas);
    var cara = m.cara === "bersih" ? "bersih" : "bruto";
    var salah = [], catatan = [];
    if (gaji < 0) salah.push("Penghasilan tidak boleh negatif.");
    if (harga <= 0) salah.push("Isi harga emas per gram untuk menghitung nisab.");
    var nisabTahun = nisabEmas(harga);
    var nisabBulan = nisabTahun / 12;
    if (salah.length) return { salah: salah, catatan: catatan };
    var dasar = gaji;
    if (cara === "bersih") {
      var kebutuhan = angka(m.kebutuhan);
      dasar = Math.max(0, gaji - kebutuhan);
      catatan.push("Cara bersih: kebutuhan pokok dikurangkan lebih dulu. Ini pendapat sebagian ulama; sebagian lain memakai bruto.");
    }
    var kena = dasar >= nisabBulan;
    if (!kena) catatan.push("Belum mencapai nisab bulanan (" + bulat(nisabBulan).toLocaleString("id-ID") + " rupiah setara 7,08 gram emas).");
    return {
      salah: salah, catatan: catatan, kena: kena, dasar: dasar,
      nisabBulan: bulat(nisabBulan), nisabTahun: bulat(nisabTahun),
      zakatBulan: kena ? bulat(dasar * 0.025) : 0,
      zakatTahun: kena ? bulat(dasar * 0.025 * 12) : 0
    };
  }

  function zakatMal(m) {
    var kas = angka(m.kas), emasRp = angka(m.emasRp), piutang = angka(m.piutang);
    var dagang = angka(m.barangDagang), utang = angka(m.utang), harga = angka(m.hargaEmas);
    var haul = m.haul !== false;
    var salah = [], catatan = [];
    if (harga <= 0) salah.push("Isi harga emas per gram untuk menghitung nisab.");
    if ([kas, emasRp, piutang, dagang, utang].some(function (x) { return x < 0; })) salah.push("Angka tidak boleh negatif.");
    if (salah.length) return { salah: salah, catatan: catatan };
    var bruto = kas + emasRp + piutang + dagang;
    var netto = bruto - utang;
    var nisab = nisabEmas(harga);
    if (netto < 0) catatan.push("Utang lebih besar dari harta zakat. Tidak ada yang dizakati tahun ini.");
    if (netto < nisab) catatan.push("Belum mencapai nisab (" + bulat(nisab).toLocaleString("id-ID") + " rupiah).");
    if (!haul) catatan.push("Belum satu tahun (haul). Harta yang belum haul belum wajib dizakati.");
    var kena = netto >= nisab && haul;
    return {
      salah: salah, catatan: catatan, kena: kena, bruto: bulat(bruto), netto: bulat(netto), nisab: bulat(nisab),
      zakat: kena ? bulat(netto * 0.025) : 0
    };
  }

  function zakatEmas(m) {
    var gram = angka(m.gram), harga = angka(m.hargaEmas);
    var haul = m.haul !== false;
    var salah = [], catatan = [];
    if (gram < 0 || harga < 0) salah.push("Angka tidak boleh negatif.");
    if (harga <= 0) salah.push("Isi harga emas per gram.");
    if (salah.length) return { salah: salah, catatan: catatan };
    var nisabGram = 85;
    if (gram < nisabGram) catatan.push("Belum mencapai nisab 85 gram.");
    if (!haul) catatan.push("Belum satu tahun (haul).");
    if (m.perhiasan) catatan.push("Emas perhiasan yang dipakai sehari-hari: ada pendapat tidak wajib zakat selama wajar. Ini khilaf; tanyakan ke ahli sebelum dipakai.");
    var kena = gram >= nisabGram && haul;
    return {
      salah: salah, catatan: catatan, kena: kena, nisabGram: nisabGram,
      zakatGram: kena ? Math.round(gram * 0.025 * 100) / 100 : 0,
      zakatRp: kena ? bulat(gram * harga * 0.025) : 0
    };
  }

  function zakatFitrah(m) {
    var jiwa = angka(m.jiwa), hargaBeras = angka(m.hargaBeras), kg = angka(m.kgPerJiwa, 2.5);
    var salah = [], catatan = [];
    if (jiwa <= 0) salah.push("Isi jumlah jiwa.");
    if (hargaBeras < 0 || kg <= 0) salah.push("Angka tidak valid.");
    if (salah.length) return { salah: salah, catatan: catatan };
    var totalKg = Math.round(jiwa * kg * 100) / 100;
    return {
      salah: salah, catatan: catatan, totalKg: totalKg, kgPerJiwa: kg,
      zakatRp: bulat(totalKg * hargaBeras)
    };
  }

  function zakatPertanian(m) {
    var kg = angka(m.hasilKg), berbiaya = m.berbiaya === true || m.berbiaya === "ya";
    var salah = [], catatan = [];
    if (kg < 0) salah.push("Hasil tidak boleh negatif.");
    if (salah.length) return { salah: salah, catatan: catatan };
    var nisabKg = 653;
    if (kg < nisabKg) catatan.push("Belum mencapai nisab 653 kg.");
    var kadar = berbiaya ? 0.05 : 0.10;
    catatan.push("Kadar " + (berbiaya ? "5" : "10") + " persen: " + (berbiaya ? "memakai biaya pengairan" : "tanpa biaya pengairan") + ". Dikeluarkan saat panen, tanpa menunggu haul.");
    return {
      salah: salah, catatan: catatan, kena: kg >= nisabKg, nisabKg: nisabKg,
      zakatKg: kg >= nisabKg ? Math.round(kg * kadar * 100) / 100 : 0
    };
  }

  var api = { zakatPenghasilan: zakatPenghasilan, zakatMal: zakatMal, zakatEmas: zakatEmas,
              zakatFitrah: zakatFitrah, zakatPertanian: zakatPertanian, nisabEmas: nisabEmas };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  akar.mesinZakat = api;
})(typeof window !== "undefined" ? window : globalThis);
