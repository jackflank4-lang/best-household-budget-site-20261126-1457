// DompetKeluarga — data contoh dan angka acuan. Semua angka dibaca di sesi ini, 28 Nov 2026.
window.DK = window.DK || {};
DK.FIGURES = {
  umpJakarta2025: 5396761,
  umpJakarta2026: 5729876,
  // Harga pangan rata-rata Jawa Timur, Buletin Harga Pangan 20 Nov 2026
  // (siskaperbapo.jatimprov.go.id, via Dinas Kominfo Prov. Jatim).
  prices: [
    { item: 'Beras premium', price: 15080, unit: 'kg' },
    { item: 'Beras medium', price: 13011, unit: 'kg' },
    { item: 'Gula kristal putih', price: 17637, unit: 'kg' },
    { item: 'Minyak goreng curah', price: 20398, unit: 'kg' },
    { item: 'Minyakita', price: 15943, unit: 'liter' },
    { item: 'Daging ayam ras', price: 35274, unit: 'kg' },
    { item: 'Daging sapi', price: 135928, unit: 'kg' },
    { item: 'Telur ayam ras', price: 23345, unit: 'kg' },
    { item: 'Tepung terigu', price: 11712, unit: 'kg' },
    { item: 'Bawang merah', price: 29053, unit: 'kg' },
    { item: 'Bawang putih', price: 28010, unit: 'kg' },
    { item: 'Cabe merah besar', price: 35368, unit: 'kg' },
  ],
  sources: [
    'UMP DKI Jakarta 2025 Rp5.396.761 — Keputusan Gubernur DKI Jakarta No. 829 Tahun 2024 (Permenaker No. 16/2024). UMP 2026 Rp5.729.876 (+6,17%).',
    'Harga pangan Jawa Timur 20 November 2026 — Buletin Harga Pangan, Dinas Kominfo Prov. Jatim (siskaperbapo.jatimprov.go.id). Harga berbeda menurut daerah.',
    'Aturan 50/30/20: 50% kebutuhan, 30% keinginan, 20% tabungan — panduan umum perencana keuangan, bukan aturan resmi pemerintah.',
  ],
};

// Rumah tangga contoh: Keluarga Budi, Jakarta, 2 anak.
// Pemasukan: ayah Rp5.396.761 (UMP DKI Jakarta 2025) + ibu Rp4.100.000 = Rp9.496.761.
DK.HOUSEHOLD = {
  name: 'Keluarga Budi',
  city: 'Jakarta',
  members: 4,
  income: [
    { label: 'Gaji ayah (UMP DKI Jakarta 2025)', amount: 5396761 },
    { label: 'Gaji ibu', amount: 4100000 },
  ],
  budget: [
    { category: 'Pangan', amount: 2600000, color: '#166534' },
    { category: 'Sewa rumah', amount: 1500000, color: '#0f766e' },
    { category: 'Transportasi', amount: 900000, color: '#b45309' },
    { category: 'Pendidikan', amount: 800000, color: '#7c3aed' },
    { category: 'Kesehatan', amount: 300000, color: '#be185d' },
    { category: 'Hiburan', amount: 500000, color: '#0369a1' },
    { category: 'Lain-lain', amount: 400000, color: '#57534e' },
  ],
  savings: 1200000,
  history: [
    { month: 'Jun 2026', spent: 6800000 },
    { month: 'Jul 2026', spent: 7150000 },
    { month: 'Agu 2026', spent: 6950000 },
    { month: 'Sep 2026', spent: 7300000 },
    { month: 'Okt 2026', spent: 7050000 },
    { month: 'Nov 2026', spent: 7000000 },
  ],
  expenses: [
    { date: '2026-11-02', name: 'Beras premium 10 kg', category: 'Pangan', amount: 150800 },
    { date: '2026-11-03', name: 'Telur ayam 2 kg', category: 'Pangan', amount: 46690 },
    { date: '2026-11-05', name: 'Minyakita 2 liter', category: 'Pangan', amount: 31886 },
    { date: '2026-11-07', name: 'Ayam ras 2 kg', category: 'Pangan', amount: 70548 },
    { date: '2026-11-09', name: 'Bensin motor', category: 'Transportasi', amount: 100000 },
    { date: '2026-11-12', name: 'SPP anak', category: 'Pendidikan', amount: 400000 },
    { date: '2026-11-15', name: 'Listrik + air', category: 'Lain-lain', amount: 385000 },
    { date: '2026-11-20', name: 'Sayur & buah pasar', category: 'Pangan', amount: 212000 },
  ],
};

DK.CATEGORIES = ['Pangan', 'Transportasi', 'Pendidikan', 'Kesehatan', 'Hiburan', 'Lain-lain', 'Sewa rumah'];
DK.CATEGORY_COLORS = {
  'Pangan': '#166534', 'Sewa rumah': '#0f766e', 'Transportasi': '#b45309',
  'Pendidikan': '#7c3aed', 'Kesehatan': '#be185d', 'Hiburan': '#0369a1', 'Lain-lain': '#57534e',
};

DK.formatRp = function (n) {
  return 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};
DK.formatShort = function (n) {
  if (n >= 1000000) return 'Rp' + (n / 1000000).toFixed(1).replace('.', ',') + ' jt';
  if (n >= 1000) return 'Rp' + Math.round(n / 1000) + ' rb';
  return 'Rp' + Math.round(n);
};
DK.today = function () {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
