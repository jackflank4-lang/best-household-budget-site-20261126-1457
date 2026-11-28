[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/jackflank4-lang/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/jackflank4-lang/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# DompetKeluarga — Budget Rumah Tangga

Situs budget rumah tangga Indonesia yang berjalan sepenuhnya di browser, tanpa jaringan:
kalkulator budget, pelacak pengeluaran, target tabungan, dan tips hemat dengan harga pasar nyata.

## Halaman

- **Beranda** — ringkasan keluarga contoh (Keluarga Budi, Jakarta): pemasukan, belanja,
  tabungan, grafik alokasi dan tren 6 bulan, aturan 50/30/20.
- **Kalkulator Budget** — isi pemasukan dan rencana belanja, lihat sisa dan persentase
  tabungan dihitung langsung.
- **Pelacak Pengeluaran** — catat belanja, filter per kategori, hapus item, total berjalan.
- **Target Tabungan** — target dana, sudah terkumpul, setoran bulanan, perkiraan bulan tercapai.
- **Tips Hemat** — cara menekan belanja dengan harga pangan nyata sebagai patokan.

## Angka acuan (dibaca 28 Nov 2026)

- UMP DKI Jakarta 2025 Rp5.396.761 (Kepgub No. 829/2024); UMP 2026 Rp5.729.876.
- Harga pangan Jawa Timur 20 Nov 2026 (Buletin Harga Pangan, siskaperbapo.jatimprov.go.id):
  beras premium Rp15.080/kg, telur ayam ras Rp23.345/kg, ayam ras Rp35.274/kg,
  Minyakita Rp15.943/liter (HET Rp15.700/liter), gula Rp17.637/kg.

## Menjalankan

```sh
node serve.ts        # http://localhost:8080
```

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` menyalin `app/` dan `screenshots/` ke output dan menulis `dossier.json`
dengan `vendor/makefun-frontend.ts` (salinan kit, tidak diubah). Lisensi: MIT (SPDX).
