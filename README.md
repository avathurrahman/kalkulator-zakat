# Kalkulator Zakat

Lima hitungan zakat dalam satu berkas: penghasilan, mal dan perdagangan, emas, fitrah, pertanian.
Jalan di peramban tanpa server, angka tidak dikirim ke mana pun.

## Aturan yang dipakai

- Kadar 2,5 persen untuk zakat mal, dagang, emas, penghasilan. Nisab emas 85 gram (harga emas diisi sendiri)
- Zakat mal: kas, emas, piutang, barang dagangan, dikurangi utang jatuh tempo. Wajib bila mencapai nisab dan sudah haul
- Zakat penghasilan: nisab bulanan 85 gram emas dibagi 12. Pilihan bruto atau bersih (setelah kebutuhan pokok)
- Zakat fitrah: 2,5 kg makanan pokok per jiwa
- Zakat pertanian: nisab 653 kg, kadar 5 persen (berbiaya pengairan) atau 10 persen (tanpa biaya), saat panen
- Emas perhiasan: khilaf, diberi catatan bila ditandai

Alat hitung, bukan fatwa.

## Pakai

- Peramban: buka `index.html` atau https://avathur.id/kalkulator-zakat/
- Uji: `node tests/uji.mjs` (20 uji)

## Berkas

```
mesin.js        fungsi hitung, jalan di peramban dan Node
index.html      formulir sederhana
tests/uji.mjs   20 uji
```

## Lisensi

MIT. Dibuat oleh [Avathur Rahman](https://avathur.id/).
