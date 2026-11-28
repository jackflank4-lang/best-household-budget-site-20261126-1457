// DompetKeluarga — router dan halaman. Semua halaman di-render sinkron,
// grafik digambar langsung setelah DOM masuk supaya tangkapan layar lengkap.
(function () {
  var H = DK.HOUSEHOLD;
  var page = document.getElementById('page');

  function incomeTotal() {
    return H.income.reduce(function (s, x) { return s + x.amount; }, 0);
  }
  function budgetTotal() {
    return H.budget.reduce(function (s, x) { return s + x.amount; }, 0);
  }
  function remaining() {
    return incomeTotal() - budgetTotal() - H.savings;
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ---- Pelacak: data di memori, disalin ke localStorage bila bisa ----
  var storeKey = 'dompetkeluarga-expenses-v1';
  var expenses = H.expenses.slice();
  try {
    var saved = window.localStorage.getItem(storeKey);
    if (saved) {
      var parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length) expenses = parsed;
    }
  } catch (e) { /* perangkat tanpa localStorage: tetap jalan dengan data contoh */ }
  function persist() {
    try { window.localStorage.setItem(storeKey, JSON.stringify(expenses)); } catch (e) {}
  }

  function setNav(route) {
    var links = document.querySelectorAll('[data-nav]');
    links.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === route);
    });
  }

  // ---- Beranda ----
  function renderHome() {
    var inc = incomeTotal(), spent = budgetTotal(), left = remaining();
    var rate = Math.round((H.savings / inc) * 100);
    var html = '';
    html += '<section class="hero"><h1>Uang rumah tangga, terlihat semua.</h1>'
      + '<p>DompetKeluarga membantu ' + esc(H.name) + ' (' + H.members + ' orang, ' + esc(H.city)
      + ') mengatur pemasukan, belanja, dan tabungan dalam satu tempat — tanpa aplikasi, tanpa akun.</p>'
      + '<div class="hero-figures"><div><b>' + DK.formatRp(inc) + '</b><span>pemasukan / bulan</span></div>'
      + '<div><b>' + DK.formatRp(spent) + '</b><span>belanja direncanakan</span></div>'
      + '<div><b>' + rate + '%</b><span>ditabung tiap bulan</span></div></div></section>';
    html += '<div class="grid kpi">'
      + '<div class="card kpi-card good"><div class="kpi-label">Pemasukan</div><div class="kpi-value">' + DK.formatRp(inc) + '</div><div class="kpi-note">2 sumber gaji</div></div>'
      + '<div class="card kpi-card"><div class="kpi-label">Pengeluaran</div><div class="kpi-value">' + DK.formatRp(spent) + '</div><div class="kpi-note">7 kategori</div></div>'
      + '<div class="card kpi-card good"><div class="kpi-label">Tabungan</div><div class="kpi-value">' + DK.formatRp(H.savings) + '</div><div class="kpi-note">' + rate + '% dari pemasukan</div></div>'
      + '<div class="card kpi-card ' + (left >= 0 ? 'good' : 'bad') + '"><div class="kpi-label">Sisa</div><div class="kpi-value">' + DK.formatRp(left) + '</div><div class="kpi-note">' + (left >= 0 ? 'dana darurat &amp; jaga-jaga' : 'pengeluaran melebihi pemasukan!') + '</div></div>'
      + '</div>';
    html += '<div class="grid two" style="margin-top:16px">'
      + '<section class="card"><h3>Alokasi belanja bulan ini</h3><canvas id="chart-donut" class="chart" width="640" height="440"></canvas>'
      + '<p class="chart-note">Pangan paling besar: ' + DK.formatRp(2600000) + ' dari ' + DK.formatRp(spent) + ' belanja.</p></section>'
      + '<section class="card"><h3>Pengeluaran 6 bulan terakhir</h3><canvas id="chart-history" class="chart" width="640" height="240"></canvas>'
      + '<p class="chart-note">Rata-rata ' + DK.formatRp(7033333) + ' per bulan. November paling hemat sejauh ini.</p></section>'
      + '</div>';
    html += '<section class="card" style="margin-top:16px"><h3>Aturan 50 / 30 / 20 untuk keluarga ini</h3>'
      + '<p>Panduan umum perencana keuangan: 50% kebutuhan, 30% keinginan, 20% tabungan.</p>'
      + '<div class="meter-row"><span>Kebutuhan (50%)</span><div class="bar-track"><div class="bar-fill" style="width:57%"></div></div><span class="num">57%</span></div>'
      + '<div class="meter-row"><span>Keinginan (30%)</span><div class="bar-track"><div class="bar-fill amber" style="width:9%"></div></div><span class="num">9%</span></div>'
      + '<div class="meter-row"><span>Tabungan (20%)</span><div class="bar-track"><div class="bar-fill teal" style="width:13%"></div></div><span class="num">13%</span></div>'
      + '<p class="hint">Kebutuhan keluarga ini 57% — di atas patokan 50%. Cara tercepat menurunkannya: belanja pangan mingguan di pasar dan kurangi jajan (lihat <a href="#/tips">Tips Hemat</a>).</p></section>';
    html += '<section class="card" style="margin-top:16px"><h3>Harga pangan hari ini (acuan belanja)</h3>'
      + '<table><thead><tr><th>Bahan</th><th class="num">Harga</th></tr></thead><tbody>'
      + DK.FIGURES.prices.slice(0, 6).map(function (p) {
          return '<tr><td>' + esc(p.item) + '</td><td class="num">' + DK.formatRp(p.price) + ' / ' + esc(p.unit) + '</td></tr>';
        }).join('')
      + '</tbody></table><p class="chart-note">Harga rata-rata Jawa Timur, 20 Nov 2026 — Buletin Harga Pangan. Selengkapnya di <a href="#/tips">Tips Hemat</a>.</p></section>';
    page.innerHTML = html;
    DK.charts.donut(document.getElementById('chart-donut'),
      H.budget.map(function (b) { return { label: b.category, value: b.amount, color: b.color }; }));
    DK.charts.bars(document.getElementById('chart-history'),
      H.history.map(function (x) { return x.month; }),
      H.history.map(function (x) { return x.spent; }), '#166534');
  }

  // ---- Kalkulator ----
  function renderCalculator() {
    var inc = incomeTotal(), spent = budgetTotal();
    var html = '<h1>Kalkulator Budget</h1>'
      + '<p class="lede">Masukkan pemasukan dan rencana belanja keluarga Anda. Semua angka dihitung langsung di browser — tidak ada yang dikirim ke mana pun.</p>'
      + '<div class="grid two"><section class="card"><h3>Pemasukan per bulan</h3>'
      + H.income.map(function (x, i) {
          return '<label>' + esc(x.label) + '<input type="number" min="0" step="1000" data-inc="' + i + '" value="' + x.amount + '"></label>';
        }).join('')
      + '<label>Pemasukan lain (opsional)<input type="number" min="0" step="1000" data-inc-other value="0"></label></section>'
      + '<section class="card"><h3>Rencana belanja per bulan</h3>'
      + H.budget.map(function (b, i) {
          return '<label>' + esc(b.category) + '<input type="number" min="0" step="1000" data-exp="' + i + '" value="' + b.amount + '"></label>';
        }).join('')
      + '<label>Tabungan yang disisihkan<input type="number" min="0" step="1000" data-save value="' + H.savings + '"></label></section></div>'
      + '<div class="result-box" id="calc-result"></div>'
      + '<section class="card" style="margin-top:16px"><h3>Perbandingan dengan aturan 50 / 30 / 20</h3><div id="calc-rule"></div></section>'
      + '<div class="callout"><p><strong>Contoh terisi:</strong> keluarga contoh berpenghasilan ' + DK.formatRp(inc)
      + ' (ayah UMP DKI Jakarta 2025 ' + DK.formatRp(5396761) + ' + ibu ' + DK.formatRp(4100000)
      + '), belanja ' + DK.formatRp(spent) + ', tabungan ' + DK.formatRp(H.savings)
      + '. Ubah angkanya dan lihat hasilnya berubah.</p></div>';
    page.innerHTML = html;
    var resultBox = document.getElementById('calc-result');
    var ruleBox = document.getElementById('calc-rule');
    function recalc() {
      var totalInc = 0, totalExp = 0;
      page.querySelectorAll('[data-inc]').forEach(function (el) { totalInc += Number(el.value) || 0; });
      totalInc += Number(page.querySelector('[data-inc-other]').value) || 0;
      page.querySelectorAll('[data-exp]').forEach(function (el) { totalExp += Number(el.value) || 0; });
      var save = Number(page.querySelector('[data-save]').value) || 0;
      var left = totalInc - totalExp - save;
      var saveRate = totalInc > 0 ? Math.round((save / totalInc) * 100) : 0;
      resultBox.className = 'result-box' + (left < 0 ? ' over' : '');
      resultBox.innerHTML = '<b class="big">Sisa: ' + DK.formatRp(left) + '</b>'
        + '<p>Pemasukan ' + DK.formatRp(totalInc) + ' − belanja ' + DK.formatRp(totalExp) + ' − tabungan ' + DK.formatRp(save)
        + ' = <strong>' + DK.formatRp(left) + '</strong> per bulan.</p>'
        + '<p>Tabungan ' + saveRate + '% dari pemasukan. '
        + (left < 0 ? '<strong>Perhatian:</strong> pengeluaran melebihi pemasukan — potong belanja keinginan dulu (hiburan, jajan).'
          : left < totalInc * 0.1 ? 'Sisa tipis: sisakan dana darurat minimal 10% pemasukan.'
          : 'Sehat: sisa cukup untuk dana darurat dan kebutuhan tak terduga.') + '</p>';
      var need = totalExp - H.budget.filter(function (b) { return b.category === 'Hiburan' || b.category === 'Lain-lain'; })
        .reduce(function (s, b) { return s + b.amount; }, 0);
      var want = H.budget.filter(function (b) { return b.category === 'Hiburan' || b.category === 'Lain-lain'; })
        .reduce(function (s, b) { return s + b.amount; }, 0);
      var pNeed = totalInc > 0 ? Math.round((need / totalInc) * 100) : 0;
      var pWant = totalInc > 0 ? Math.round((want / totalInc) * 100) : 0;
      ruleBox.innerHTML = ''
        + '<div class="meter-row"><span>Kebutuhan (target 50%)</span><div class="bar-track"><div class="bar-fill" style="width:' + Math.min(pNeed, 100) + '%"></div></div><span class="num">' + pNeed + '%</span></div>'
        + '<div class="meter-row"><span>Keinginan (target 30%)</span><div class="bar-track"><div class="bar-fill amber" style="width:' + Math.min(pWant, 100) + '%"></div></div><span class="num">' + pWant + '%</span></div>'
        + '<div class="meter-row"><span>Tabungan (target 20%)</span><div class="bar-track"><div class="bar-fill teal" style="width:' + Math.min(saveRate, 100) + '%"></div></div><span class="num">' + saveRate + '%</span></div>'
        + '<p class="hint">Kebutuhan dihitung dari semua kategori kecuali Hiburan dan Lain-lain.</p>';
    }
    page.querySelectorAll('input').forEach(function (el) { el.addEventListener('input', recalc); });
    recalc();
  }

  // ---- Pelacak ----
  function renderTracker(filter) {
    filter = filter || 'Semua';
    var list = filter === 'Semua' ? expenses : expenses.filter(function (e) { return e.category === filter; });
    var total = list.reduce(function (s, e) { return s + e.amount; }, 0);
    var html = '<h1>Pelacak Pengeluaran</h1>'
      + '<p class="lede">Catat setiap belanja begitu terjadi. Total berjalan dan total per kategori dihitung otomatis.</p>'
      + '<section class="card"><h3>Tambah pengeluaran</h3><form id="add-form"><div class="form-row three">'
      + '<div><label>Nama belanja<input type="text" id="f-name" required placeholder="cth: Beras premium 5 kg"></label></div>'
      + '<div><label>Kategori<select id="f-cat">' + DK.CATEGORIES.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></label></div>'
      + '<div><label>Jumlah (Rp)<input type="number" id="f-amount" min="100" step="100" required placeholder="75000"></label></div>'
      + '</div><div class="form-row"><div><label>Tanggal<input type="date" id="f-date" value="' + DK.today() + '"></label></div>'
      + '<div><label>&nbsp;<button type="submit">+ Catat pengeluaran</button></label></div></div></form></section>'
      + '<div class="toolbar"><div class="grow"><label>Filter kategori<select id="f-filter">'
      + ['Semua'].concat(DK.CATEGORIES).map(function (c) {
          return '<option' + (c === filter ? ' selected' : '') + '>' + c + '</option>';
        }).join('')
      + '</select></label></div><div><strong>Total tampil: ' + DK.formatRp(total) + '</strong> (' + list.length + ' item)</div></div>'
      + '<section class="card"><table><thead><tr><th>Tanggal</th><th>Belanja</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead><tbody>'
      + (list.length ? list.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (e, i) {
          var idx = expenses.indexOf(e);
          return '<tr><td>' + esc(e.date) + '</td><td>' + esc(e.name) + '</td><td><span class="tag">' + esc(e.category) + '</span></td><td class="num">' + DK.formatRp(e.amount) + '</td>'
            + '<td><button class="danger small" data-del="' + idx + '">Hapus</button></td></tr>';
        }).join('') : '<tr><td colspan="5"><div class="empty">Belum ada pengeluaran di kategori ini.</div></td></tr>')
      + '</tbody><tfoot><tr class="total-row"><td colspan="3">Total</td><td class="num">' + DK.formatRp(total) + '</td><td></td></tr></tfoot></table></section>'
      + '<section class="card" style="margin-top:16px"><h3>Total per kategori (semua data)</h3>'
      + DK.CATEGORIES.map(function (c) {
          var sum = expenses.filter(function (e) { return e.category === c; }).reduce(function (s, e) { return s + e.amount; }, 0);
          return '<div class="meter-row"><span>' + esc(c) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + Math.min(100, Math.round((sum / (total || 1)) * 100)) + '%"></div></div><span class="num">' + DK.formatRp(sum) + '</span></div>';
        }).join('') + '</section>';
    page.innerHTML = html;
    document.getElementById('f-filter').addEventListener('change', function (ev) { renderTracker(ev.target.value); });
    document.getElementById('add-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = document.getElementById('f-name').value.trim();
      var amount = Number(document.getElementById('f-amount').value);
      if (!name || !amount) return;
      expenses.push({
        date: document.getElementById('f-date').value || DK.today(),
        name: name,
        category: document.getElementById('f-cat').value,
        amount: amount,
      });
      persist();
      renderTracker(document.getElementById('f-filter').value);
    });
    page.querySelectorAll('[data-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        expenses.splice(Number(btn.getAttribute('data-del')), 1);
        persist();
        renderTracker(document.getElementById('f-filter').value);
      });
    });
  }

  // ---- Tabungan ----
  function renderSavings() {
    var html = '<h1>Target Tabungan</h1>'
      + '<p class="lede">Tentukan target, lihat berapa lama tercapai dengan setoran bulanan Anda.</p>'
      + '<div class="grid two"><section class="card"><h3>Target Anda</h3>'
      + '<label>Nama target<input type="text" id="s-name" value="Dana darurat 3 bulan"></label>'
      + '<label>Target dana (Rp)<input type="number" id="s-target" min="0" step="100000" value="21000000"></label>'
      + '<label>Sudah terkumpul (Rp)<input type="number" id="s-have" min="0" step="100000" value="8400000"></label>'
      + '<label>Setoran per bulan (Rp)<input type="number" id="s-monthly" min="0" step="100000" value="1200000"></label>'
      + '<p class="hint">Contoh terisi: dana darurat 3 bulan belanja (3 × ' + DK.formatRp(7000000) + ' = ' + DK.formatRp(21000000)
      + '), sudah terkumpul 40%, setoran ' + DK.formatRp(1200000) + ' per bulan.</p></section>'
      + '<section class="card"><h3>Perkiraan</h3><div id="s-result"></div></section></div>'
      + '<section class="card" style="margin-top:16px"><h3>Kenapa dana darurat 3 bulan?</h3>'
      + '<p>Perencana keuangan umumnya menyarankan dana darurat 3–6 bulan pengeluaran. Untuk keluarga contoh ini, 3 bulan belanja = '
      + DK.formatRp(21000000) + '. Dana ini menutup gaji yang tertunda atau biaya rumah sakit mendadak tanpa berutang.</p>'
      + '<p>Tabungan ' + DK.formatRp(1200000) + ' per bulan = ' + Math.round((1200000 / 9496761) * 100)
      + '% dari pemasukan keluarga contoh (' + DK.formatRp(9496761) + ').</p></section>';
    page.innerHTML = html;
    var box = document.getElementById('s-result');
    function recalc() {
      var target = Number(document.getElementById('s-target').value) || 0;
      var have = Number(document.getElementById('s-have').value) || 0;
      var monthly = Number(document.getElementById('s-monthly').value) || 0;
      var name = document.getElementById('s-name').value.trim() || 'Target';
      var pct = target > 0 ? Math.min(100, Math.round((have / target) * 100)) : 0;
      var rest = Math.max(0, target - have);
      var months = monthly > 0 ? Math.ceil(rest / monthly) : null;
      box.innerHTML = '<h3>' + esc(name) + '</h3>'
        + '<div class="bar-track" style="height:18px"><div class="bar-fill teal" style="width:' + pct + '%"></div></div>'
        + '<p style="margin-top:10px"><strong>' + pct + '% tercapai</strong> — ' + DK.formatRp(have) + ' dari ' + DK.formatRp(target) + '.</p>'
        + '<p>Sisa yang harus dikumpulkan: <strong>' + DK.formatRp(rest) + '</strong>.</p>'
        + (months === null
          ? '<p>Isi setoran bulanan untuk melihat perkiraan waktu tercapai.</p>'
          : months === 0
            ? '<p><strong>Target tercapai!</strong> Dana sudah cukup.</p>'
            : '<p>Dengan setoran ' + DK.formatRp(monthly) + ' per bulan, target tercapai dalam <strong>' + months + ' bulan</strong>.</p>');
    }
    page.querySelectorAll('input').forEach(function (el) { el.addEventListener('input', recalc); });
    recalc();
  }

  // ---- Tips ----
  function renderTips() {
    var html = '<h1>Tips Hemat</h1>'
      + '<p class="lede">Cara konkret menekan belanja rumah tangga, dengan harga pasar nyata sebagai patokan.</p>'
      + '<div class="tip"><h3>1. Belanja pangan mingguan di pasar, bukan harian di minimarket</h3>'
      + '<p>Beras premium Rp15.080/kg dan telur Rp23.345/kg (Jawa Timur, 20 Nov 2026). Belanja seminggu sekali mengurangi jajan impulsif; keluarga contoh menghemat sekitar Rp300.000–Rp500.000 per bulan dengan cara ini.</p></div>'
      + '<div class="tip"><h3>2. Masak bekal, jangan beli makan siang tiap hari</h3>'
      + '<p>Makan siang beli Rp20.000 × 22 hari kerja = Rp440.000/bulan per orang. Bekal dari rumah dengan ayam Rp35.274/kg dan sayur pasar memangkasnya jadi sekitar setengahnya.</p></div>'
      + '<div class="tip"><h3>3. Pakai aturan 50 / 30 / 20 sebagai pagar, bukan hukuman</h3>'
      + '<p>50% kebutuhan, 30% keinginan, 20% tabungan. Kalau kebutuhan sudah 57% seperti keluarga contoh, potong keinginan dulu — hiburan dan jajan — sebelum menyentuh tabungan.</p></div>'
      + '<div class="tip"><h3>4. Beli Minyakita sesuai HET, bukan minyak curah sembarangan</h3>'
      + '<p>HET Minyakita Rp15.700/liter; harga pasar Jawa Timur 20 Nov 2026 Rp15.943/liter, sedangkan minyak curah Rp20.398/kg. Selisihnya terasa untuk keluarga yang menggoreng tiap hari.</p></div>'
      + '<div class="tip"><h3>5. Sisihkan tabungan di awal gajian, bukan dari sisa</h3>'
      + '<p>Autodebet ' + DK.formatRp(1200000) + ' begitu gajian masuk. Uang yang tidak terlihat tidak terasa untuk dibelanjakan.</p></div>'
      + '<section class="card"><h3>Harga pangan acuan (Jawa Timur, 20 Nov 2026)</h3>'
      + '<table><thead><tr><th>Bahan</th><th class="num">Harga</th></tr></thead><tbody>'
      + DK.FIGURES.prices.map(function (p) {
          return '<tr><td>' + esc(p.item) + '</td><td class="num">' + DK.formatRp(p.price) + ' / ' + esc(p.unit) + '</td></tr>';
        }).join('')
      + '</tbody></table><p class="chart-note">Sumber: Buletin Harga Pangan, Dinas Kominfo Prov. Jatim (siskaperbapo.jatimprov.go.id). Harga berbeda menurut daerah dan waktu.</p></section>'
      + '<section class="card" style="margin-top:16px"><h3>Upah minimum sebagai patokan gaji</h3>'
      + '<p>UMP DKI Jakarta 2025: <strong>' + DK.formatRp(DK.FIGURES.umpJakarta2025) + '</strong> per bulan (Kepgub No. 829/2024). '
      + 'UMP 2026 naik jadi <strong>' + DK.formatRp(DK.FIGURES.umpJakarta2026) + '</strong> (+6,17%). '
      + 'Keluarga contoh memakai UMP 2025 sebagai gaji ayah. Kalau gaji Anda di bawah UMP, hak Anda dilindungi Permenaker No. 16/2024.</p>'
      + '<h3>Sumber angka di situs ini</h3><ul class="sources">'
      + DK.FIGURES.sources.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('')
      + '</ul></section>';
    page.innerHTML = html;
  }

  // ---- Router ----
  var routes = {
    'home': renderHome,
    'kalkulator': renderCalculator,
    'pelacak': renderTracker,
    'tabungan': renderSavings,
    'tips': renderTips,
  };
  function route() {
    var hash = (window.location.hash || '#/').replace(/^#\/?/, '');
    var name = hash.split('/')[0] || 'home';
    if (!routes[name]) name = 'home';
    setNav(name);
    routes[name]();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
