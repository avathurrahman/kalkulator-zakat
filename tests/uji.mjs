// Uji kalkulator zakat. Jalankan: node tests/uji.mjs
// Posisi: tidak ada menu zakat penghasilan; gaji lewat zakat mal; tanaman 4 jenis; nisab emas atau perak.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const z = require(join(dirname(fileURLToPath(import.meta.url)), "..", "mesin.js"));

let lulus = 0;
function cek(nama, syarat) {
  if (!syarat) { console.error("GAGAL: " + nama); process.exit(1); }
  lulus++; console.log("lulus:", nama);
}

// zakat penghasilan sengaja tidak ada
cek("tidak ada fungsi zakatPenghasilan", z.zakatPenghasilan === undefined);

// nisab uang
let n = z.nisabUang(1500000, 0);
cek("nisab emas 85 gram", n.emas === 127500000 && n.dipakai === 127500000 && n.pakaiPerak === false);
n = z.nisabUang(1500000, 10000);
cek("nisab perak 595 gram dipakai bila lebih rendah", n.perak === 5950000 && n.dipakai === 5950000 && n.pakaiPerak === true);
n = z.nisabUang(1500000, 500000);
cek("nisab emas dipakai bila perak lebih tinggi", n.dipakai === 127500000 && n.pakaiPerak === false);

// zakat mal: kas, emas rupiah, piutang, dagang, dikurangi utang
let r = z.zakatMal({ kas: 50000000, emasRp: 30000000, piutang: 10000000, barangDagang: 40000000, utang: 20000000, hargaEmas: 1000000 });
cek("mal netto 110 juta", r.netto === 110000000);
cek("mal kena zakat", r.kena === true && r.zakat === 2750000);
r = z.zakatMal({ kas: 50000000, hargaEmas: 1500000, haul: false });
cek("mal belum haul", r.kena === false && r.zakat === 0);
r = z.zakatMal({ kas: 10000000, hargaEmas: 1500000 });
cek("mal di bawah nisab emas", r.kena === false);
cek("mal tanpa harga perak: catatan emas saja", r.catatan.some((c) => c.includes("emas saja")));
// dengan harga perak, 10 juta melewati nisab perak 5,95 juta
r = z.zakatMal({ kas: 10000000, hargaEmas: 1500000, hargaPerak: 10000 });
cek("mal kena lewat nisab perak", r.kena === true && r.zakat === 250000);
cek("mal catatan nisab perak", r.catatan.some((c) => c.includes("nisab perak")));
r = z.zakatMal({ kas: 5000000, utang: 8000000, hargaEmas: 1500000 });
cek("mal utang melebihi harta", r.kena === false && r.catatan.some((c) => c.includes("Utang lebih besar")));

// zakat emas
r = z.zakatEmas({ gram: 100, hargaEmas: 1500000 });
cek("emas 100 gram", r.kena === true && r.zakatGram === 2.5 && r.zakatRp === 3750000);
r = z.zakatEmas({ gram: 50, hargaEmas: 1500000 });
cek("emas di bawah nisab + catatan khilaf mazhab", r.kena === false && r.catatan.some((c) => c.includes("77,5")));
r = z.zakatEmas({ gram: 100, hargaEmas: 1500000, perhiasan: true });
cek("catatan perhiasan", r.catatan.some((c) => c.includes("perhiasan")));

// zakat fitrah
r = z.zakatFitrah({ jiwa: 4, hargaBeras: 15000 });
cek("fitrah 4 jiwa = 10 kg", r.totalKg === 10 && r.zakatRp === 150000);
cek("fitrah catatan sha' tidak baku", r.catatan.some((c) => c.includes("sha'")));
cek("fitrah jiwa nol ditolak", z.zakatFitrah({ jiwa: 0, hargaBeras: 15000 }).salah.length > 0);

// zakat pertanian: hanya empat jenis
r = z.zakatPertanian({ hasilKg: 1000, jenis: "gandum", berbiaya: true });
cek("gandum berbiaya 5%", r.kena === true && r.zakatKg === 50);
r = z.zakatPertanian({ hasilKg: 1000, jenis: "kurma", berbiaya: false });
cek("kurma tanpa biaya 10%", r.zakatKg === 100);
r = z.zakatPertanian({ hasilKg: 500, jenis: "kismis", berbiaya: true });
cek("di bawah nisab", r.kena === false && r.zakatKg === 0);
r = z.zakatPertanian({ hasilKg: 5000, jenis: "lain", berbiaya: true });
cek("jenis lain (beras dll): tidak dihitung", r.kena === false && r.zakatKg === 0);
cek("jenis lain: catatan empat jenis dan khilaf", r.catatan.some((c) => c.includes("empat jenis")) && r.catatan.some((c) => c.includes("khilaf")));
r = z.zakatPertanian({ hasilKg: 1000, jenis: "gandum", shaKg: 2.5 });
cek("nisab ikut berat sha' (300 x 2,5 = 750)", r.nisabKg === 750);
r = z.zakatPertanian({ hasilKg: 1000, jenis: "gandum" });
cek("nisab bawaan 300 x 2,176 = 652,8", r.nisabKg === 652.8);
cek("sha' nol ditolak", z.zakatPertanian({ hasilKg: 1000, jenis: "gandum", shaKg: 0 }).salah.length > 0 || z.zakatPertanian({ hasilKg: 1000, jenis: "gandum", shaKg: "0" }).nisabKg === 652.8);
cek("jenis tak dikenal dianggap lain", z.zakatPertanian({ hasilKg: 5000, jenis: "padi" }).kena === false);

// infak sunnah dari penghasilan
r = z.infakPenghasilan({ penghasilan: 10000000, persen: 2.5 });
cek("infak 2,5% dari 10 juta = 250.000/bulan", r.infakBulan === 250000 && r.infakTahun === 3000000);
cek("infak ditegaskan bukan zakat", r.catatan.some((c) => c.includes("bukan zakat")));
cek("infak tanpa penghasilan ditolak", z.infakPenghasilan({ penghasilan: 0, persen: 5 }).salah.length > 0);
cek("infak tanpa persen ditolak", z.infakPenghasilan({ penghasilan: 10000000, persen: "" }).salah.length > 0);
cek("infak persen lebih 100 ditolak", z.infakPenghasilan({ penghasilan: 10000000, persen: 150 }).salah.length > 0);
cek("infak angka bertitik", z.infakPenghasilan({ penghasilan: "10.000.000", persen: "1" }).infakBulan === 100000);

// masukan salah
cek("harga emas nol ditolak", z.zakatMal({ kas: 10000000, hargaEmas: 0 }).salah.length > 0);
cek("angka bertitik di mal", z.zakatMal({ kas: "200.000.000", hargaEmas: "1.500.000" }).zakat === 5000000);

// --- isian TEKS desimal seperti diketik pengguna (bug 30 Des: "2,176" terbaca 2176) ---
r = z.zakatPertanian({ hasilKg: "1000", jenis: "gandum", shaKg: "2,176", berbiaya: "ya" });
cek("sha' teks 2,176 = 2,176 kg (bukan 2176)", r.nisabKg === 652.8 && r.zakatKg === 50);
r = z.zakatPertanian({ hasilKg: "1000", jenis: "gandum", shaKg: "2.176", berbiaya: "ya" });
cek("sha' teks 2.176 = 2,176 kg juga", r.nisabKg === 652.8 && r.zakatKg === 50);
r = z.zakatPertanian({ hasilKg: "1.000", jenis: "gandum", shaKg: "2,176", berbiaya: "ya" });
cek("hasil panen 1.000 kg tetap ribuan", r.zakatKg === 50);
r = z.zakatFitrah({ jiwa: "4", hargaBeras: "15.000", kgPerJiwa: "2,5" });
cek("fitrah kg per jiwa teks 2,5", r.totalKg === 10 && r.zakatRp === 150000);
r = z.zakatFitrah({ jiwa: "4", hargaBeras: "15.000", kgPerJiwa: "2.5" });
cek("fitrah kg per jiwa teks 2.5", r.totalKg === 10);
r = z.infakPenghasilan({ penghasilan: "10.000.000", persen: "2,5" });
cek("infak persen teks 2,5", r.infakBulan === 250000);
r = z.infakPenghasilan({ penghasilan: "10.000.000", persen: "2.5" });
cek("infak persen teks 2.5", r.infakBulan === 250000);
r = z.zakatEmas({ gram: "100,5", hargaEmas: "1.500.000" });
cek("emas gram teks 100,5", r.kena === true && r.zakatGram === 2.51);

console.log("\n" + lulus + " uji lulus");
