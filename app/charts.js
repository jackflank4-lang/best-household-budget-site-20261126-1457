// DompetKeluarga — helper grafik canvas, ditulis sendiri untuk situs ini.
// Semua grafik digambar sinkron saat halaman di-render (bukan lewat requestAnimationFrame),
// supaya tangkapan layar headless tidak pernah kosong.
window.DK = window.DK || {};
DK.charts = (function () {
  function setup(canvas, width, height) {
    var dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.height = height + 'px';
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = '12px system-ui, sans-serif';
    return ctx;
  }

  function donut(canvas, slices) {
    var W = 300, H = 220;
    var ctx = setup(canvas, W, H);
    var total = slices.reduce(function (s, x) { return s + x.value; }, 0);
    if (!total) { ctx.fillStyle = '#57534e'; ctx.fillText('Belum ada data', 20, 30); return; }
    var cx = 78, cy = H / 2, r = 72, inner = 44;
    var start = -Math.PI / 2;
    slices.forEach(function (x) {
      var sweep = (x.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + sweep);
      ctx.closePath();
      ctx.fillStyle = x.color;
      ctx.fill();
      start += sweep;
    });
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Total', cx, cy - 4);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(DK.formatShort(total), cx, cy + 14);
    ctx.textAlign = 'left';
    var y = 28;
    slices.forEach(function (x) {
      ctx.fillStyle = x.color;
      ctx.fillRect(172, y - 10, 12, 12);
      ctx.fillStyle = '#1c1917';
      ctx.fillText(x.label, 190, y);
      ctx.fillStyle = '#57534e';
      ctx.fillText(Math.round((x.value / total) * 100) + '%', 190, y + 14);
      y += 34;
    });
  }

  function bars(canvas, labels, values, color) {
    var W = 640, H = 240;
    var ctx = setup(canvas, W, H);
    var max = Math.max.apply(null, values.concat([1]));
    var padL = 64, padB = 28, padT = 14;
    var plotW = W - padL - 16, plotH = H - padT - padB;
    var bw = plotW / values.length;
    ctx.strokeStyle = '#e7e5e4';
    ctx.fillStyle = '#57534e';
    ctx.textAlign = 'right';
    for (var g = 0; g <= 4; g++) {
      var gy = padT + plotH - (plotH * g) / 4;
      ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(W - 16, gy); ctx.stroke();
      ctx.fillText(DK.formatShort((max * g) / 4), padL - 8, gy + 4);
    }
    ctx.textAlign = 'center';
    values.forEach(function (v, i) {
      var h = (v / max) * plotH;
      var x = padL + i * bw + bw * 0.18;
      ctx.fillStyle = color;
      ctx.fillRect(x, padT + plotH - h, bw * 0.64, h);
      ctx.fillStyle = '#1c1917';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText(DK.formatShort(v), padL + i * bw + bw / 2, padT + plotH - h - 6);
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillStyle = '#57534e';
      ctx.fillText(labels[i], padL + i * bw + bw / 2, H - 8);
    });
  }

  function line(canvas, labels, values, color) {
    var W = 640, H = 240;
    var ctx = setup(canvas, W, H);
    var max = Math.max.apply(null, values.concat([1]));
    var min = Math.min.apply(null, values.concat([0]));
    var padL = 64, padB = 28, padT = 16;
    var plotW = W - padL - 16, plotH = H - padT - padB;
    ctx.strokeStyle = '#e7e5e4';
    ctx.fillStyle = '#57534e';
    ctx.textAlign = 'right';
    for (var g = 0; g <= 4; g++) {
      var gy = padT + plotH - (plotH * g) / 4;
      ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(W - 16, gy); ctx.stroke();
      var val = min + ((max - min) * g) / 4;
      ctx.fillText(DK.formatShort(val), padL - 8, gy + 4);
    }
    function px(i) { return padL + (plotW * i) / (values.length - 1); }
    function py(v) { return padT + plotH - ((v - min) / (max - min || 1)) * plotH; }
    ctx.beginPath();
    values.forEach(function (v, i) {
      if (i === 0) ctx.moveTo(px(i), py(v)); else ctx.lineTo(px(i), py(v));
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.textAlign = 'center';
    values.forEach(function (v, i) {
      ctx.beginPath();
      ctx.arc(px(i), py(v), 4, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.fillStyle = '#1c1917';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText(DK.formatShort(v), px(i), py(v) - 10);
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillStyle = '#57534e';
      ctx.fillText(labels[i], px(i), H - 8);
    });
  }

  return { donut: donut, bars: bars, line: line };
})();
