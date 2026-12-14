/* Araneae companion · browse-time rewards (variant B: dropped food).
 * Standalone script: runs even when the spider is hidden (app.js not loaded).
 * Only appearance is changed on growth — body size / gait physics are untouched.
 */
(function () {
  'use strict';
  var CFG = window.__spiderRewardConfig || {};
  var KEY = 'kong-htop.spider.reward.v1';
  var INTERVAL = Math.max(10, Number(CFG.interval) || 60); // seconds per drop
  var IDLE_MS = 90 * 1000; // no interaction for this long => not "active"
  var MAX_FOOD = 5; // avoid filling the page with uneaten food
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var SILK = { aim: 400, shoot: 600, struggle: 600, reel: 800, eat: 500 };
  var SILK_POINTS = [[0,-26],[22,-12],[22,14],[0,28],[-22,14],[-22,-12]];
  var STAGES = [
    { at: 0,  name: '幼蛛', tint: null },
    { at: 3,  name: '成蛛', tint: { shell: '#33424f', edge: '#5c707f', emissive: '#4a9fd0', intensity: 3.4 } },
    { at: 8,  name: '亮壳', tint: { shell: '#3c5b74', edge: '#6f97b3', emissive: '#67c2ff', intensity: 4.2 } },
    { at: 15, name: '金纹', tint: { shell: '#6b5a34', edge: '#b59a70', emissive: '#ffcf6b', intensity: 5.0 } }
  ];

  function defaults() {
    return { v: 1, totalSec: 0, fed: 0, spawned: 0, lastStage: 0 };
  }
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY));
      if (d && d.v === 1) return Object.assign(defaults(), d);
    } catch (e) {}
    return defaults();
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  // ---- state helpers -------------------------------------------------------
  function stageIndex() {
    var idx = 0;
    for (var i = 0; i < STAGES.length; i++) if (S.fed >= STAGES[i].at) idx = i;
    return idx;
  }
  function fmt(sec) {
    sec = Math.floor(sec);
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function toast(msg) {
    var w = document.getElementById('spider-reward-toasts');
    if (!w) return;
    var t = document.createElement('div');
    t.className = 'spider-reward-toast';
    t.textContent = msg;
    w.appendChild(t);
    setTimeout(function () { t.remove(); }, 3000);
  }

  // ---- UI ------------------------------------------------------------------
  function ensureUI() {
    if (document.getElementById('spider-reward-layer')) return;
    var layer = document.createElement('div');
    layer.id = 'spider-reward-layer';
    document.body.appendChild(layer);
    var toasts = document.createElement('div');
    toasts.id = 'spider-reward-toasts';
    document.body.appendChild(toasts);
    var hud = document.createElement('div');
    hud.id = 'spider-reward-hud';
    hud.innerHTML =
      '<svg class="srh-dot" viewBox="0 0 1210 1024" aria-hidden="true">' +
      '<use class="spider-icon-light" href="#spider-food-icon-light"></use>' +
      '<use class="spider-icon-dark" href="#spider-food-icon-dark"></use></svg>' +
      '<span class="srh-body"><b id="srh-time">00:00</b>' +
      '<span class="srh-sub">下次掉落 <i id="srh-next">60s</i> · 已喂 <i id="srh-fed">0</i></span></span>' +
      '<span class="srh-stage" id="srh-stage">幼蛛</span>';
    document.body.appendChild(hud);
  }
  function updateHUD() {
    var time = document.getElementById('srh-time');
    if (!time) return;
    time.textContent = fmt(S.totalSec);
    document.getElementById('srh-next').textContent = Math.ceil(INTERVAL - (S.totalSec % INTERVAL)) + 's';
    document.getElementById('srh-fed').textContent = String(S.fed);
    document.getElementById('srh-stage').textContent = STAGES[stageIndex()].name;
  }
  function removeFoods() {
    var layer = document.getElementById('spider-reward-layer');
    if (layer) layer.innerHTML = '';
  }
  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) el.setAttribute(k, attrs[k]);
    return el;
  }
  function ensureSilkLayer() {
    var layer = document.getElementById('spider-silk-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'spider-silk-layer';
      layer.appendChild(svgEl('svg', { width: '100%', height: '100%' }));
      document.body.appendChild(layer);
    }
    return layer.querySelector('svg');
  }
  function clearSilk() {
    var layer = document.getElementById('spider-silk-layer');
    if (!layer) return;
    var svg = layer.querySelector('svg');
    if (svg) while (svg.firstChild) svg.removeChild(svg.firstChild);
    layer.style.opacity = '';
  }
  function spiderScreenPos(sp) {
    if (!sp) return null;
    if (sp.getScreenPosition) return sp.getScreenPosition();
    if (!sp.position || !sp.camera) return null;
    var p = sp.position.clone().project(sp.camera);
    return { x: (p.x + 1) * window.innerWidth / 2, y: (1 - p.y) * window.innerHeight / 2 - 18 * ((sp.state && sp.state.size) || .5) };
  }
  function drawSilk(from, to) {
    var svg = ensureSilkLayer();
    var items = [];
    SILK_POINTS.forEach(function (o, i) {
      var y1 = from.y - 8, x2 = to.x + o[0], y2 = to.y + o[1];
      var line = svgEl('line', { x1: from.x, y1: y1, x2: x2, y2: y2 });
      var len = Math.sqrt((x2 - from.x) * (x2 - from.x) + (y2 - y1) * (y2 - y1));
      line.style.strokeDasharray = len;
      line.style.strokeDashoffset = len;
      svg.appendChild(line);
      if (line.animate) line.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: SILK.shoot * .7, delay: i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
      else line.style.strokeDashoffset = 0;
      items.push({ el: line, x2: x2, y2: y2 });
    });
    var wrap = svgEl('circle', { cx: to.x, cy: to.y, r: 30, 'stroke-dasharray': '4 5' });
    svg.appendChild(wrap);
    if (wrap.animate) wrap.animate([{ opacity: 0 }, { opacity: 1 }],
      { duration: 360, delay: 180, easing: 'ease-out', fill: 'forwards' });
    items.push({ el: wrap, circle: true, cx: to.x, cy: to.y });
    return items;
  }
  function reelSilk(items, target) {
    items.forEach(function (item) {
      if (item.circle) {
        if (item.el.animate) item.el.animate([{ cx: item.cx, cy: item.cy }, { cx: target.x, cy: target.y }],
          { duration: SILK.reel, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' });
        else { item.el.setAttribute('cx', target.x); item.el.setAttribute('cy', target.y); }
      } else {
        if (item.el.animate) item.el.animate([{ x2: item.x2, y2: item.y2 }, { x2: target.x, y2: target.y }],
          { duration: SILK.reel, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' });
        else { item.el.setAttribute('x2', target.x); item.el.setAttribute('y2', target.y); }
      }
    });
  }
  function completeFeed(food) {
    food.remove();
    var before = stageIndex();
    S.fed++;
    var after = stageIndex();
    save(); updateHUD(); applyGrowth();
    if (after > before) toast('✨ 蜘蛛进化为「' + STAGES[after].name + '」');
    else toast('🕷️ 蜘蛛吃掉了食物 · 已投喂 ' + S.fed + ' 次');
  }
  function dropFood() {
    var layer = document.getElementById('spider-reward-layer');
    if (!layer) return;
    var alive = layer.querySelectorAll('.spider-food').length;
    if (alive >= MAX_FOOD) return false;
    var d = document.createElement('button');
    d.type = 'button';
    d.className = 'spider-food';
    d.setAttribute('aria-label', '投喂蜘蛛');
    d.innerHTML = '<svg viewBox="0 0 1210 1024" aria-hidden="true">' +
      '<use class="spider-icon-light" href="#spider-food-icon-light"></use>' +
      '<use class="spider-icon-dark" href="#spider-food-icon-dark"></use></svg>';
    // keep clear of the sidebar and the bottom-right toggle cluster
    var minX = Math.min(window.innerWidth * 0.3, 360);
    var maxX = Math.max(minX + 40, window.innerWidth - 150);
    var minY = 130;
    var maxY = Math.max(minY + 40, window.innerHeight - 190);
    d.style.left = (minX + Math.random() * (maxX - minX)) + 'px';
    d.style.top = (minY + Math.random() * (maxY - minY)) + 'px';
    d.addEventListener('click', function (e) { e.stopPropagation(); feed(d); });
    layer.appendChild(d);
    S.spawned++;
    save();
    return true;
  }

  // ---- feeding -------------------------------------------------------------
  function feed(food) {
    if (food.classList.contains('going')) return;
    var r = food.getBoundingClientRect();
    var to = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    var sp = window.__spider;
    var from = spiderScreenPos(sp);
    var oldMode = sp && sp.state ? sp.state.mode : null;
    food.classList.add('going');

    // Hidden spider (or a load race): keep the old instant-eat fallback.
    if (!from || !sp || !sp.position) {
      setTimeout(function () { completeFeed(food); }, 300);
      return;
    }
    // The spider turns its face toward the food first, without moving its feet.
    if (sp.cancelManual) sp.cancelManual();
    if (sp.goal && sp.goal.copy) sp.goal.copy(sp.position);
    if (sp.state) sp.state.mode = 'observe';
    if (sp.faceScreenPoint) sp.faceScreenPoint(to.x, to.y, SILK.aim - 20);

    var items = [];
    setTimeout(function () {
      items = drawSilk(from, to);
      food.classList.add('wrapped');
    }, SILK.aim);
    setTimeout(function () {
      food.classList.add('struggling');
    }, SILK.aim + SILK.shoot);
    setTimeout(function () {
      food.classList.remove('struggling');
      food.classList.add('reeling');
      var target = { x: from.x + 12, y: from.y - 6 };
      food.style.left = (target.x - r.width / 2) + 'px';
      food.style.top = (target.y - r.height / 2) + 'px';
      reelSilk(items, target);
    }, SILK.aim + SILK.shoot + SILK.struggle);
    setTimeout(function () {
      food.classList.add('eaten');
      if (sp.munch) sp.munch();
      clearSilk();
    }, SILK.aim + SILK.shoot + SILK.struggle + SILK.reel);
    setTimeout(function () {
      food.classList.remove('wrapped', 'reeling');
      completeFeed(food);
      if (sp && sp.state && oldMode) sp.state.mode = oldMode;
    }, SILK.aim + SILK.shoot + SILK.struggle + SILK.reel + SILK.eat);
  }

  // ---- appearance-only growth ---------------------------------------------
  function applyGrowth() {
    var sp = window.__spider;
    if (!sp || !sp.setRewardLook) return;
    sp.setRewardLook(STAGES[stageIndex()].tint);
  }

  // ---- time accounting -----------------------------------------------------
  var lastInteraction = Date.now();
  function isActive() { return document.visibilityState === 'visible' && (Date.now() - lastInteraction) < IDLE_MS; }
  ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll'].forEach(function (ev) {
    window.addEventListener(ev, function () { lastInteraction = Date.now(); }, { passive: true });
  });

  function reconcile() {
    if (!spiderVisible()) return; // hidden: keep counting time, hold the drops
    var owed = Math.floor(S.totalSec / INTERVAL) - S.spawned;
    var dropped = 0;
    for (var i = 0; i < owed; i++) if (dropFood()) dropped++;
    if (dropped > 0) toast('有 ' + dropped + ' 份食物掉落 · 点击投喂');
  }
  function spiderVisible() {
    return window.__spiderEnabled !== false;
  }

  var lastTick = Date.now(), saveTick = 0;
  setInterval(function () {
    var now = Date.now(), dt = (now - lastTick) / 1000;
    lastTick = now;
    if (dt <= 0 || dt > 120) return;
    if (isActive()) {
      S.totalSec += dt;
      saveTick += dt;
      if (saveTick >= 5) { saveTick = 0; save(); }
      reconcile();
      updateHUD();
    }
  }, 1000);

  document.addEventListener('visibilitychange', function () { lastTick = Date.now(); lastInteraction = Date.now(); });
  window.addEventListener('beforeunload', save);
  window.addEventListener('spider-reward-reset', function () {
    S = defaults(); save(); removeFoods(); clearSilk(); applyGrowth(); updateHUD();
  });

  ensureUI();
  applyGrowth();
  updateHUD();
  var waitSpider = setInterval(function () {
    if (window.__spider) { clearInterval(waitSpider); applyGrowth(); }
  }, 600);
  setTimeout(function () { clearInterval(waitSpider); }, 30000);
})();
