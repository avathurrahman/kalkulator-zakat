// Uji kalkulator zakat. Jalankan: node tests/uji.mjs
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

// nisab emas = 85 gram
cek("nisab 85 gram", z.nisabEmas(1500000) === 127500000);

// zakat penghasilan: 10 juta bulanan, emas 1,5 juta/gram -> nisab bulanan 10,625 juta
let r = z.zakatPenghasilan({ penghasilan: 10000000, hargaEmas: 1500000 });
cek("penghasilan di bawah nisab", r.kena === false && r.zakatBulan === 0);
r = z.zakatPenghasilan({ penghasilan: 15000000, hargaEmas: 1500000 });
cek("penghasilan kena zakat", r.kena === true && r.zakatBulan === 375000);
cek("zakat tahunan penghasilan", r.zakatTahun === 4500000);
r = z.zakatPenghasilan({ penghasilan: 15000000, hargaEmas: 1500000, cara: "bersih", kebutuhan: 5000000 });
cek("penghasilan cara bersih", r.dasar === 10000000 && r.kena === false);
cek("catatan cara bersih", r.catatan.some((c) => c.includes("bruto")));

// zakat mal: kas, emas rupiah, piutang, dagang, dikurangi utang
r = z.zakatMal({ kas: 50000000, emasRp: 30000000, piutang: 10000000, barangDagang: 40000000, utang: 20000000, hargaEmas: 1000000 });
cek("mal netto 110 juta", r.netto === 110000000);
cek("mal kena zakat", r.kena === true && r.zakat === 2750000);
r = z.zakatMal({ kas: 50000000, hargaEmas: 1500000, haul: false });
cek("mal belum haul", r.kena === false && r.zakat === 0);
r = z.zakatMal({ kas: 10000000, hargaEmas: 1500000 });
cek("mal di bawah nisab", r.kena === false);

// zakat emas
r = z.zakatEmas({ gram: 100, hargaEmas: 1500000 });
cek("emas 100 gram", r.kena === true && r.zakatGram === 2.5 && r.zakatRp === 3750000);
r = z.zakatEmas({ gram: 50, hargaEmas: 1500000 });
cek("emas di bawah nisab", r.kena === false);
r = z.zakatEmas({ gram: 100, hargaEmas: 1500000, perhiasan: true });
cek("catatan perhiasan", r.catatan.some((c) => c.includes("perhiasan")));

// zakat fitrah
r = z.zakatFitrah({ jiwa: 4, hargaBeras: 15000 });
cek("fitrah 4 jiwa = 10 kg", r.totalKg === 10 && r.zakatRp === 150000);
cek("fitrah jiwa nol ditolak", z.zakatFitrah({ jiwa: 0, hargaBeras: 15000 }).salah.length > 0);

// zakat pertanian
r = z.zakatPertanian({ hasilKg: 1000, berbiaya: true });
cek("pertanian berbiaya 5%", r.zakatKg === 50);
r = z.zakatPertanian({ hasilKg: 1000, berbiaya: false });
cek("pertanian tanpa biaya 10%", r.zakatKg === 100);
r = z.zakatPertanian({ hasilKg: 500, berbiaya: true });
cek("pertanian di bawah nisab", r.kena === false && r.zakatKg === 0);

// masukan salah
cek("harga emas nol ditolak", z.zakatMal({ kas: 10000000, hargaEmas: 0 }).salah.length > 0);
cek("angka bertitik", z.zakatPenghasilan({ penghasilan: "15.000.000", hargaEmas: "1.500.000" }).zakatBulan === 375000);

console.log("\n" + lulus + " uji lulus");
