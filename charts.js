/* Small dependency-free chart helpers. Each returns an HTML string. Colours are CSS values (vars allowed). */
(function () {
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // Donut: segs [{v, color, label}], centre {n, label}
  function donut(segs, centre) {
    var total = segs.reduce(function (a, s) { return a + s.v; }, 0) || 1, off = 25, r = 15.915;
    var arcs = segs.filter(function (s) { return s.v > 0; }).map(function (s) {
      var pct = s.v / total * 100, el = '<circle cx="21" cy="21" r="' + r + '" fill="none" stroke="' + s.color + '" stroke-width="6" stroke-dasharray="' + pct + " " + (100 - pct) + '" stroke-dashoffset="' + off + '"><title>' + esc(s.label + ": " + s.v) + "</title></circle>";
      off -= pct; return el;
    }).join("");
    return '<div class="ch-donut"><div class="ch-donut-svg"><svg viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="6"></circle>' + arcs + "</svg>" +
      (centre ? '<div class="ch-donut-c"><b>' + esc(centre.n) + "</b><span>" + esc(centre.label) + "</span></div>" : "") + "</div>" +
      '<ul class="ch-leg">' + segs.filter(function (s) { return s.v > 0; }).map(function (s) { return '<li><i style="background:' + s.color + '"></i>' + esc(s.label) + " <b>" + s.v + "</b></li>"; }).join("") + "</ul></div>";
  }

  // Horizontal bars: rows [{label, v, color, href}]
  function hbars(rows, max) {
    max = max || Math.max.apply(null, rows.map(function (r) { return r.v; }).concat([1]));
    return '<div class="ch-hb">' + rows.map(function (r) {
      var inner = '<span class="ch-hb-l">' + esc(r.label) + '</span><span class="ch-hb-t"><span style="width:' + (r.v / max * 100) + "%;background:" + r.color + '"></span></span><span class="ch-hb-n">' + r.v + "</span>";
      return r.href ? '<a class="ch-hb-r" href="' + r.href + '">' + inner + "</a>" : '<div class="ch-hb-r">' + inner + "</div>";
    }).join("") + "</div>";
  }

  // Vertical stacked columns: cols [{label, parts:[{v,color,k}]}]
  function columns(cols, opts) {
    opts = opts || {};
    var max = Math.max.apply(null, cols.map(function (c) { return c.parts.reduce(function (a, p) { return a + p.v; }, 0); }).concat([1]));
    return '<div class="ch-cols" style="--h:' + (opts.h || 140) + 'px">' + cols.map(function (c) {
      var tot = c.parts.reduce(function (a, p) { return a + p.v; }, 0);
      return '<div class="ch-col" title="' + esc(c.label + ": " + tot) + '"><span class="ch-col-n">' + (tot || "") + '</span><div class="ch-col-bar">' +
        c.parts.filter(function (p) { return p.v; }).map(function (p) { return '<span style="height:' + (p.v / max * 100) + "%;background:" + p.color + '" title="' + esc(p.k + ": " + p.v) + '"></span>'; }).join("") +
        '</div><span class="ch-col-l">' + esc(c.label) + "</span></div>";
    }).join("") + "</div>";
  }

  // Step/line chart: xs [labels], series [{name, color, ys:[]}]
  function lines(xs, series, opts) {
    opts = opts || {};
    var W = 640, H = 220, pl = 34, pr = 16, pt = 14, pb = 28;
    var max = Math.max.apply(null, series.map(function (s) { return Math.max.apply(null, s.ys); }).concat([1]));
    max = Math.ceil(max / 5) * 5 || 5;
    var x = function (i) { return pl + (xs.length === 1 ? 0 : i * (W - pl - pr) / (xs.length - 1)); };
    var y = function (v) { return pt + (H - pt - pb) * (1 - v / max); };
    var g = "";
    for (var k = 0; k <= max; k += max / 5) g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(k) + '" y2="' + y(k) + '" class="ch-grid"></line><text x="' + (pl - 6) + '" y="' + (y(k) + 4) + '" class="ch-ax" text-anchor="end">' + Math.round(k) + "</text>";
    xs.forEach(function (lab, i) { g += '<text x="' + x(i) + '" y="' + (H - 8) + '" class="ch-ax" text-anchor="middle">' + esc(lab) + "</text>"; });
    if (opts.todayIndex != null) g += '<line x1="' + x(opts.todayIndex) + '" x2="' + x(opts.todayIndex) + '" y1="' + pt + '" y2="' + (H - pb) + '" class="ch-today"></line><text x="' + (x(opts.todayIndex) + 4) + '" y="' + (pt + 10) + '" class="ch-ax ch-today-t">' + esc(opts.todayLabel || "") + "</text>";
    var paths = series.map(function (s) {
      var d = s.ys.map(function (v, i) { return (i ? "L" : "M") + x(i) + " " + y(v); }).join(" ");
      var area = d + " L" + x(s.ys.length - 1) + " " + y(0) + " L" + x(0) + " " + y(0) + " Z";
      var dots = s.ys.map(function (v, i) { return '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3.5" fill="' + s.color + '"><title>' + esc(s.name + " " + xs[i] + ": " + v) + "</title></circle>"; }).join("");
      return '<path d="' + area + '" fill="' + s.color + '" opacity=".08"></path><path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="2.5" stroke-linejoin="round"></path>' + dots;
    }).join("");
    return '<div class="ch-lines"><svg viewBox="0 0 ' + W + " " + H + '" role="img">' + g + paths + "</svg>" +
      '<ul class="ch-leg row">' + series.map(function (s) { return '<li><i style="background:' + s.color + '"></i>' + esc(s.name) + "</li>"; }).join("") + "</ul></div>";
  }

  // Horizontal milestone track: evs [{t (ms), label, sub, future}], today ms
  function track(evs, today, todayLabel) {
    if (!evs.length) return "";
    var ts = evs.map(function (e) { return e.t; }).concat([today]);
    var min = Math.min.apply(null, ts), max = Math.max.apply(null, ts), span = (max - min) || 1;
    var pos = function (t) { return 3 + (t - min) / span * 94; };
    var last = [-99, -99], tp = pos(today);
    var pts = evs.map(function (e, i) {
      var p = pos(e.t), side = i % 2, show = p - last[side] >= 12 && !(side === 0 && Math.abs(p - tp) < 6);
      if (show) last[side] = p;
      return '<span class="ch-tr-pt' + (e.future ? " fut" : "") + (side ? " dn" : "") + '" style="left:' + p + '%" title="' + esc(e.label) + '"><i></i>' + (show ? "<b>" + esc(e.label) + "</b>" : "") + "</span>";
    }).join("");
    return '<div class="ch-track"><div class="ch-tr-line"><span class="ch-tr-done" style="width:' + pos(today) + '%"></span></div>' + pts +
      '<span class="ch-tr-today" style="left:' + pos(today) + '%"><em>' + esc(todayLabel) + "</em></span></div>";
  }

  // Gantt: rows [{label, flag, href, a (ms, passed), b (ms, in force), n (ms, next), color, nLabel}], range [min,max], today
  function gantt(rows, min, max, today, labels) {
    var span = (max - min) || 1, pos = function (t) { return Math.max(0, Math.min(100, (t - min) / span * 100)); };
    var years = []; for (var y = new Date(min).getFullYear() + 1; y <= new Date(max).getFullYear(); y++) years.push(y);
    var axis = years.map(function (y) { var p = pos(Date.UTC(y, 0, 1)); return '<span class="ch-g-yr" style="left:' + p + '%">' + y + "</span>"; }).join("");
    var grid = years.map(function (y) { return '<span class="ch-g-grid" style="left:' + pos(Date.UTC(y, 0, 1)) + '%"></span>'; }).join("");
    var body = rows.map(function (r) {
      var bar = "";
      if (r.a != null) {
        var endA = r.b != null ? r.b : today;
        bar += '<span class="ch-g-wait" style="left:' + pos(r.a) + "%;width:" + Math.max(0.6, pos(endA) - pos(r.a)) + "%;background:" + r.color + '" title="' + esc(labels.wait) + '"></span>';
      }
      if (r.b != null) {
        var endB = Math.max(today, r.b);
        bar += '<span class="ch-g-live" style="left:' + pos(r.b) + "%;width:" + Math.max(0.6, pos(endB) - pos(r.b)) + "%;background:" + r.color + '" title="' + esc(labels.live) + '"></span>';
      }
      if (r.n != null) bar += '<span class="ch-g-next" style="left:' + pos(r.n) + "%;border-color:" + r.color + '" title="' + esc(r.nLabel || labels.next) + '"></span>';
      return '<a class="ch-g-row" href="' + r.href + '"><span class="ch-g-lab">' + r.flag + " " + esc(r.label) + '</span><span class="ch-g-area">' + grid + '<span class="ch-g-tline" style="left:' + pos(today) + '%"></span>' + bar + "</span></a>";
    }).join("");
    return '<div class="ch-gantt"><div class="ch-g-row ch-g-head"><span class="ch-g-lab"></span><span class="ch-g-area">' + axis + "</span></div>" + body +
      '<div class="ch-g-row ch-g-foot"><span class="ch-g-lab"></span><span class="ch-g-area"><span class="ch-g-today" style="left:' + pos(today) + '%"><em>' + esc(labels.today) + "</em></span></span></div>" +
      '<ul class="ch-leg row"><li><i class="sw wait"></i>' + esc(labels.wait) + '</li><li><i class="sw live"></i>' + esc(labels.live) + '</li><li><i class="sw next"></i>' + esc(labels.next) + "</li></ul></div>";
  }

  window.CH = { donut: donut, hbars: hbars, columns: columns, lines: lines, track: track, gantt: gantt };
})();
