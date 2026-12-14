/* 文章贡献热力图：按时间范围动态生成格子，自适应宽度无滚动条 */
(function () {
  'use strict';

  var section = document.querySelector('.heatmap');
  var dataEl = document.getElementById('heatmap-data');
  var grid = document.getElementById('heatmap-grid');
  var cellsEl = document.getElementById('heatmap-cells');
  var monthsEl = document.getElementById('heatmap-months');
  var plot = document.getElementById('heatmap-plot');
  var select = document.getElementById('heatmap-select');
  var countEl = document.getElementById('heatmap-count');
  var unitEl = document.querySelector('.heatmap-unit');
  if (!section || !dataEl || !grid || !cellsEl || !monthsEl || !plot || !select) return;

  var dates;
  try {
    dates = JSON.parse(dataEl.textContent || '[]');
    if (typeof dates === 'string') dates = JSON.parse(dates);
  } catch (e) { dates = []; }
  if (!Array.isArray(dates) || !dates.length) { section.style.display = 'none'; return; }

  var daily = Object.create(null);
  var years = Object.create(null);
  var max = 0;
  dates.forEach(function (key) {
    daily[key] = (daily[key] || 0) + 1;
    if (daily[key] > max) max = daily[key];
    years[key.slice(0, 4)] = true;
  });
  var yearList = Object.keys(years).sort().reverse();

  var i18n = window.KH_I18N || {};
  function t(key, vars) { return i18n.fmt ? i18n.fmt(key, vars) : (i18n[key] || ''); }
  var MONTHS = [
    t('month1') || 'Jan', t('month2') || 'Feb', t('month3') || 'Mar',
    t('month4') || 'Apr', t('month5') || 'May', t('month6') || 'Jun',
    t('month7') || 'Jul', t('month8') || 'Aug', t('month9') || 'Sep',
    t('month10') || 'Oct', t('month11') || 'Nov', t('month12') || 'Dec'
  ];
  var GAP = 3;

  /* 选项：最近 12 个月 + 各年份 */
  select.appendChild(new Option(i18n.heatmapLast12 || '最近 12 个月', 'recent'));
  yearList.forEach(function (y) {
    select.appendChild(new Option(t('heatmapYear', {n: y}) || (y + ' 年'), y));
  });

  function parseDate(key) {
    var p = key.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function keyOf(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function levelOf(n) {
    if (n <= 0) return 0;
    if (n === 1) return 1;
    if (n === 2) return 2;
    if (n === 3) return 3;
    return 4;
  }

  function windowFor(mode) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var start, end;
    if (mode === 'recent') {
      end = new Date(today);
      start = new Date(today.getFullYear(), today.getMonth() - 11, 1);
    } else {
      var y = +mode;
      start = new Date(y, 0, 1);
      end = new Date(y, 11, 31);
      if (end > today) end = new Date(today);
    }
    start.setDate(start.getDate() - start.getDay());
    return { start: start, end: end };
  }

  function fitCells(weeks) {
    var plotWidth = plot.clientWidth;
    var daysWidth = 34;
    var available = Math.max(200, plotWidth - daysWidth - 8);
    var cell = Math.max(6, Math.floor((available - (weeks - 1) * GAP) / weeks));
    section.style.setProperty('--hm-cell', cell + 'px');
    section.style.setProperty('--hm-gap', GAP + 'px');
  }

  function render() {
    var mode = select.value;
    var w = windowFor(mode);
    var start = w.start, end = w.end;
    var weeks = Math.floor((end - start) / 604800000) + 1;

    fitCells(weeks);

    var sum = 0;
    var html = '';
    var d;
    for (var i = 0; i < weeks * 7; i++) {
      d = new Date(start);
      d.setDate(start.getDate() + i);
      var key = keyOf(d);
      var n = daily[key] || 0;
      var future = d > end;
      if (!future) sum += n;
      var label = t('heatmapCellTitle', {date: key, n: n}) || (key + '：' + n + ' 篇');
      html += '<span class="heatmap-cell heatmap-level-' + levelOf(n) + (future ? ' is-future' : '') +
        '" style="--i:' + i + '" title="' + label + '" aria-label="' + label + '"></span>';
    }
    cellsEl.innerHTML = html;
    countEl.textContent = sum;

    unitEl.textContent = i18n.contributions || 'contributions';

    var mHtml = '';
    var lastMonth = -1;
    var lastStart = 0;
    for (var wk = 0; wk < weeks; wk++) {
      var th = new Date(start);
      th.setDate(start.getDate() + wk * 7 + 3);
      var m = th.getMonth();
      if (m !== lastMonth) {
        if (lastMonth !== -1 && wk - lastStart >= 2) {
          mHtml += '<span class="heatmap-month" style="grid-column:' + (lastStart + 1) + ' / span ' + (wk - lastStart) + '">' + MONTHS[lastMonth] + '</span>';
        }
        lastMonth = m;
        lastStart = wk;
      }
    }
    if (lastMonth !== -1) {
      mHtml += '<span class="heatmap-month" style="grid-column:' + (lastStart + 1) + ' / span ' + (weeks - lastStart) + '">' + MONTHS[lastMonth] + '</span>';
    }
    monthsEl.innerHTML = mHtml;
    monthsEl.style.gridTemplateColumns = 'repeat(' + weeks + ', var(--hm-cell))';

    var period = mode === 'recent' ? (i18n.heatmapLast12 || '最近 12 个月') : (t('heatmapYear', {n: mode}) || (mode + ' 年'));
    var aria = t('heatmapAriaFull', {year: period, total: sum});
    plot.setAttribute('aria-label', aria || (period + '文章发布热力图，共 ' + sum + ' 篇'));
  }

  select.addEventListener('change', render);
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(render, 150);
  });
  render();
})();
