/* Araneae companion · browse-time rewards (automatic feeding).
 * Standalone script: runs even when the spider is hidden (app.js not loaded).
 * Only appearance is changed on growth — body size / gait physics are untouched.
 *
 * Mosquitoes drop into a pending queue. While the spider is visible and idle it
 * walks/chases the nearest mosquito on its own: close ones are eaten in place
 * with silk (1/3/6 strands by distance), far ones (>5 body lengths) are chased
 * down by walking. A visitor click takes priority; chasing resumes 1s later.
 * The HUD feed button drops one extra mosquito on demand for the spider to eat.
 */
(function () {
  'use strict';
  var CFG = window.__spiderRewardConfig || {};
  var KEY = 'kong-htop.spider.reward.v1';
  var COLLAPSE_KEY = 'kong-htop.spider.hud.collapsed';
  var INTERVAL = Math.max(10, Number(CFG.interval) || 60); // seconds per drop
  var IDLE_MS = 90 * 1000; // no interaction for this long => not "active"
  var MAX_ON = 8; // max mosquitoes rendered on screen at once
  var BODY = 40; // one "body length" in screen pixels (min drop distance)
  var DIST_TIERS = [40, 80, 120, 160, 200, 260, 320, 400]; // 1~10 body lengths
  var FAR = 200; // beyond this the spider walks to the mosquito
  var CLICK_HOLD = 1000; // a visitor click takes priority for this long
  var ARRIVE_PX = 38; // screen distance treated as "reached the mosquito"
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var SILK = { aim: 400, shoot: 600, struggle: 600, reel: 800, eat: 500 };
  var SILK_POINTS = [[0,-26],[22,-12],[22,14],[0,28],[-22,14],[-22,-12]];
  var SILK_3 = [[0,-16],[16,10],[-16,10]];
  var STAGES = [
    { at: 0,  name: '幼蛛', tint: null },
    { at: 3,  name: '成蛛', tint: { shell: '#33424f', edge: '#5c707f', emissive: '#4a9fd0', intensity: 3.4 } },
    { at: 8,  name: '亮壳', tint: { shell: '#3c5b74', edge: '#6f97b3', emissive: '#67c2ff', intensity: 4.2 } },
    { at: 15, name: '金纹', tint: { shell: '#6b5a34', edge: '#b59a70', emissive: '#ffcf6b', intensity: 5.0 } }
  ];

  var NAV = CFG.nav || {};
  var L = CFG.labels || {};
  var BUBBLES = String(L.bubbles || '').split('|').filter(Boolean);
  if (!BUBBLES.length) BUBBLES = ['好吃！', 'Nice!', 'おいしい！'];

  var queue = []; // {id, el, px, py, busy} — all uncounted mosquitoes
  var seq = 0;
  var eating = false, walking = false, generation = 0, lastUserClick = 0;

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
  function spiderVisible() { return window.__spiderEnabled !== false; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function centerOf(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  // ---- UI ------------------------------------------------------------------
  var ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-6h4v6"/></svg>',
    posts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    categories: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    tags: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
    toggle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="12" cy="12" r="2.2"/><path d="M12 9.8V2.5M12 14.2V21.5M9.8 12H2.5M14.2 12H21.5M10.4 10.4 5 5M13.6 10.4 19 5M10.4 13.6 5 19M13.6 13.6 19 19"/><path d="M12 2.5 5.4 6.7l1.4 9.1L12 20l5.2-4.2 1.4-9.1z" opacity=".8"/></svg>',
    top: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V5"/><path d="m5 12 7-7 7 7"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
  };

  var collapsed = false;
  try { collapsed = localStorage.getItem(COLLAPSE_KEY) === '1'; } catch (e) {}
  var collapseTimer = 0;

  function collapseTip(isCollapsed) {
    var i18n = window.KH_I18N || {};
    return isCollapsed
      ? (i18n.expandPanel || L.expand || '展开面板')
      : (i18n.collapsePanel || L.collapse || '收起面板');
  }

  function applyCollapse(animate) {
    var hud = document.getElementById('spider-reward-hud');
    var btn = document.getElementById('srh-collapse-btn');
    var body = document.getElementById('srh-body');
    if (!hud || !btn) return;
    if (animate) {
      hud.classList.add('is-animating');
      clearTimeout(collapseTimer);
      collapseTimer = setTimeout(function () { hud.classList.remove('is-animating'); }, 260);
    }
    hud.classList.toggle('is-collapsed', collapsed);
    btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    if (body) body.setAttribute('aria-hidden', collapsed ? 'true' : 'false');
    var tip = collapseTip(collapsed);
    btn.setAttribute('data-tip', tip);
    btn.setAttribute('aria-label', tip);
    btn.title = tip;
  }

  function setCollapsed(next) {
    collapsed = !!next;
    try { localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0'); } catch (e) {}
    applyCollapse(true);
  }

  function ensureUI() {
    if (document.getElementById('spider-reward-layer')) return;
    var layer = document.createElement('div');
    layer.id = 'spider-reward-layer';
    document.body.appendChild(layer);
    var toasts = document.createElement('div');
    toasts.id = 'spider-reward-toasts';
    document.body.appendChild(toasts);
    var bubbles = document.createElement('div');
    bubbles.id = 'spider-bubble-layer';
    document.body.appendChild(bubbles);

    var hud = document.createElement('div');
    hud.id = 'spider-reward-hud';
    hud.setAttribute('data-i18n-root', '');
    if (collapsed) hud.classList.add('is-collapsed');
    var initTip = collapseTip(collapsed);
    hud.innerHTML =
      '<div class="srh-head">' +
        '<span class="srh-pet"><svg class="srh-dot" viewBox="0 0 1210 1024" aria-hidden="true">' +
        '<use class="spider-icon-light" href="#spider-food-icon-light"></use>' +
        '<use class="spider-icon-dark" href="#spider-food-icon-dark"></use></svg></span>' +
        '<span class="srh-mini-dot" id="srh-mini-dot" aria-hidden="true"></span>' +
        '<span class="srh-stage" id="srh-stage">幼蛛</span>' +
        '<span class="srh-time" id="srh-time">00:00</span>' +
        '<button class="srh-collapse-btn" id="srh-collapse-btn" type="button" aria-expanded="' + (collapsed ? 'false' : 'true') + '" aria-controls="srh-body" data-tip="' + initTip + '" aria-label="' + initTip + '" title="' + initTip + '">' + ICONS.chevron + '</button>' +
      '</div>' +
      '<div class="srh-body" id="srh-body" aria-hidden="' + (collapsed ? 'true' : 'false') + '">' +
        '<div class="srh-body-inner">' +
          '<div class="srh-sub">下次掉落 <b id="srh-next">60s</b> · 队列 <b id="srh-queue">0</b> · 已喂 <b id="srh-fed">0</b></div>' +
          '<div class="srh-progress"><i id="srh-bar"></i></div>' +
          '<div class="srh-state"><span class="srh-live" id="srh-live-dot"></span><span id="srh-state-text">蜘蛛可见 · 陪伴中</span></div>' +
          '<div class="srh-icons">' +
            '<a class="srh-ibtn" href="' + (NAV.home || '/') + '" data-tip="' + (L.home || '首页') + '" aria-label="' + (L.home || '首页') + '" title="' + (L.home || '首页') + '">' + ICONS.home + '</a>' +
            '<a class="srh-ibtn" href="' + (NAV.posts || '/posts/') + '" data-tip="' + (L.posts || '文章') + '" aria-label="' + (L.posts || '文章') + '" title="' + (L.posts || '文章') + '">' + ICONS.posts + '</a>' +
            '<a class="srh-ibtn" href="' + (NAV.categories || '/categories/') + '" data-tip="' + (L.categories || '分类') + '" aria-label="' + (L.categories || '分类') + '" title="' + (L.categories || '分类') + '">' + ICONS.categories + '</a>' +
            '<a class="srh-ibtn" href="' + (NAV.tags || '/tags/') + '" data-tip="' + (L.tags || '标签') + '" aria-label="' + (L.tags || '标签') + '" title="' + (L.tags || '标签') + '">' + ICONS.tags + '</a>' +
            '<button class="srh-ibtn" id="srh-toggle-btn" type="button" data-tip="' + (L.hide || '隐藏蜘蛛') + '" aria-label="' + (L.hide || '隐藏蜘蛛') + '" title="' + (L.hide || '隐藏蜘蛛') + '">' + ICONS.toggle + '</button>' +
            '<button class="srh-ibtn primary" id="srh-feed-btn" type="button" data-tip="' + (L.feed || '投喂 +1') + '" aria-label="' + (L.feed || '投喂 +1') + '" title="' + (L.feed || '投喂 +1') + '"><span class="srh-emoji">🍤</span><span class="srh-badge" id="srh-badge">0</span></button>' +
            '<button class="srh-ibtn" id="srh-top-btn" type="button" data-tip="' + (L.top || '返回顶部') + '" aria-label="' + (L.top || '返回顶部') + '" title="' + (L.top || '返回顶部') + '">' + ICONS.top + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(hud);
    document.body.classList.add('spider-hud-active');
    applyCollapse(false);

    var collapseBtn = document.getElementById('srh-collapse-btn');
    if (collapseBtn) collapseBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setCollapsed(!collapsed);
    });
    hud.addEventListener('click', function () {
      if (collapsed) setCollapsed(false);
    });
    var toggleBtn = document.getElementById('srh-toggle-btn');
    if (toggleBtn) toggleBtn.addEventListener('click', function () {
      var original = document.getElementById('spider-toggle');
      if (original) original.click();
    });
    var feedBtn = document.getElementById('srh-feed-btn');
    if (feedBtn) feedBtn.addEventListener('click', feedOnce);
    var topBtn = document.getElementById('srh-top-btn');
    if (topBtn) topBtn.addEventListener('click', function () {
      var content = document.querySelector('.content.container');
      if (content && content.scrollTop > 0) {
        content.scrollTo({ top: 0, behavior: 'smooth' });
      }
      if ((window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0) > 0) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // Feeding drops a mosquito on screen; the spider then claims and eats it
  // through feedTick, so S.fed only grows once the meal actually happens.
  function feedOnce() {
    lastUserClick = 0; // the feed button is not a "walk over here" click
    dropFood(true);
    updateHUD();
  }

  function updateHUD() {
    var time = document.getElementById('srh-time');
    if (!time) return;
    time.textContent = fmt(S.totalSec);
    var next = Math.ceil(INTERVAL - (S.totalSec % INTERVAL));
    document.getElementById('srh-next').textContent = next + 's';
    document.getElementById('srh-fed').textContent = String(S.fed);
    document.getElementById('srh-stage').textContent = STAGES[stageIndex()].name;
    var bar = document.getElementById('srh-bar');
    if (bar) bar.style.width = ((S.totalSec % INTERVAL) / INTERVAL * 100) + '%';
    var q = document.getElementById('srh-queue');
    if (q) q.textContent = String(queue.filter(function (o) { return !o.el; }).length);
    var badge = document.getElementById('srh-badge');
    if (badge) badge.textContent = String(S.fed);
    var toggleBtn = document.getElementById('srh-toggle-btn');
    var visible = spiderVisible();
    if (toggleBtn) {
      toggleBtn.classList.toggle('is-off', !visible);
      var tip = visible ? (L.hide || '隐藏蜘蛛') : (L.show || '显示蜘蛛');
      toggleBtn.setAttribute('data-tip', tip);
      toggleBtn.setAttribute('aria-label', tip);
      toggleBtn.title = tip;
    }
    var liveDot = document.getElementById('srh-live-dot');
    if (liveDot) liveDot.classList.toggle('is-off', !visible);
    var miniDot = document.getElementById('srh-mini-dot');
    if (miniDot) miniDot.classList.toggle('is-off', !visible);
    var stateText = document.getElementById('srh-state-text');
    if (stateText) stateText.textContent = !visible
      ? (L.hiddenState || '蜘蛛已隐藏 · 仍在计时')
      : eating ? (L.eatingState || '蜘蛛进食中')
      : walking ? (L.chaseState || '蜘蛛追蚊子中')
      : (L.liveState || '蜘蛛可见 · 陪伴中');
  }

  // ---- svg helpers ---------------------------------------------------------
  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) el.setAttribute(k, attrs[k]);
    return el;
  }
  function ensureLayer(id) {
    var layer = document.getElementById(id);
    if (!layer) {
      layer = document.createElement('div');
      layer.id = id;
      layer.appendChild(svgEl('svg', { width: '100%', height: '100%' }));
      document.body.appendChild(layer);
    }
    return layer.querySelector('svg');
  }
  var silkRaf = 0;
  var silkState = null;

  function stopSilkTrack() {
    if (silkRaf) { cancelAnimationFrame(silkRaf); silkRaf = 0; }
    silkState = null;
  }
  function clearSilk() {
    stopSilkTrack();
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
    return { x: (p.x + 1) * window.innerWidth / 2, y: (1 - p.y) * window.innerHeight / 2 };
  }
  function spinneretPoints(sp) {
    if (sp && sp.getSpinneretPoints) return sp.getSpinneretPoints();
    var p = spiderScreenPos(sp) || { x: window.innerWidth * .55, y: window.innerHeight * .5 };
    return { left: p, right: p, center: p };
  }
  function mouthPos(sp) {
    if (sp && sp.getMouthPosition) return sp.getMouthPosition();
    return spiderScreenPos(sp) || { x: window.innerWidth * .55, y: window.innerHeight * .5 };
  }
  async function waitTurn(sp, my, maxMs) {
    var started = Date.now();
    var limit = maxMs || 650;
    while (my === generation && spiderVisible()) {
      var elapsed = Date.now() - started;
      if (elapsed >= limit) break;
      if (elapsed >= 120 && (!sp || !sp.isTurnDone || sp.isTurnDone())) break;
      await wait(25);
    }
  }
  // Extrude silk strands from the paired abdominal spinnerets and track both ends live.
  function drawSilk(obj, tier) {
    clearSilk();
    var svg = ensureLayer('spider-silk-layer');
    var sp = window.__spider;
    var pts = tier === 1 ? [[0, 0]] : tier === 3 ? SILK_3 : SILK_POINTS;
    var origins = spinneretPoints(sp);
    var to = centerOf(obj.el);
    var strands = [];
    pts.forEach(function (o, i) {
      var side = tier === 1 ? 'center' : (i % 2 === 0 ? 'left' : 'right');
      var orig = origins[side] || origins.center;
      var x2 = to.x + o[0], y2 = to.y + o[1];
      var line = svgEl('line', { x1: orig.x, y1: orig.y, x2: x2, y2: y2 });
      var len = (Math.hypot(x2 - orig.x, y2 - orig.y) || 1) + 24;
      line.style.strokeDasharray = len;
      line.style.strokeDashoffset = len;
      svg.appendChild(line);
      if (line.animate) {
        var anim = line.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
          { duration: SILK.shoot * .7, delay: i * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
        anim.onfinish = function () {
          anim.cancel();
          line.style.strokeDasharray = '';
          line.style.strokeDashoffset = '';
        };
      } else {
        line.style.strokeDasharray = '';
        line.style.strokeDashoffset = '';
      }
      strands.push({ el: line, side: side, ox: o[0], oy: o[1] });
    });
    var ring = null;
    if (tier === 1) {
      ring = svgEl('circle', { cx: to.x, cy: to.y, r: 3, 'class': 'glue' });
      svg.appendChild(ring);
    } else {
      ring = svgEl('circle', { cx: to.x, cy: to.y, r: tier === 3 ? 24 : 30, 'stroke-dasharray': '4 5' });
      svg.appendChild(ring);
      if (ring.animate) ring.animate([{ opacity: 0 }, { opacity: 1 }],
        { duration: 360, delay: 180, easing: 'ease-out', fill: 'forwards' });
    }
    silkState = { obj: obj, strands: strands, ring: ring, reeling: false };
    function tickSilk() {
      if (!silkState || !silkState.obj || !silkState.obj.el) { silkRaf = 0; return; }
      var liveOrigins = spinneretPoints(window.__spider);
      var cur = centerOf(silkState.obj.el);
      var spread = silkState.reeling ? .45 : 1;
      for (var j = 0; j < silkState.strands.length; j++) {
        var st = silkState.strands[j];
        var orig = liveOrigins[st.side] || liveOrigins.center;
        st.el.setAttribute('x1', orig.x);
        st.el.setAttribute('y1', orig.y);
        st.el.setAttribute('x2', cur.x + st.ox * spread);
        st.el.setAttribute('y2', cur.y + st.oy * spread);
      }
      if (silkState.ring) {
        silkState.ring.setAttribute('cx', cur.x);
        silkState.ring.setAttribute('cy', cur.y);
      }
      silkRaf = requestAnimationFrame(tickSilk);
    }
    silkRaf = requestAnimationFrame(tickSilk);
    return silkState;
  }
  function moveElTo(el, pt) {
    var r = el.getBoundingClientRect();
    el.style.left = (pt.x - r.width / 2) + 'px';
    el.style.top = (pt.y - r.height / 2) + 'px';
  }
  function bubble() {
    var layer = document.getElementById('spider-bubble-layer');
    if (!layer) return;
    var b = document.createElement('div');
    b.className = 'spider-bubble';
    b.textContent = BUBBLES[Math.floor(Math.random() * BUBBLES.length)];
    var p = mouthPos(window.__spider);
    b.style.left = (p.x + (Math.random() < .5 ? -20 : 20)) + 'px';
    b.style.top = (p.y - 26) + 'px';
    layer.appendChild(b);
    if (b.animate) b.animate([
      { opacity: 0, transform: 'translate(-50%,-40%) scale(.9)' },
      { opacity: 1, transform: 'translate(-50%,-90%) scale(1)', offset: .25 },
      { opacity: 0, transform: 'translate(-50%,-190%) scale(1)' }
    ], { duration: 1100, easing: 'ease-out', fill: 'forwards' });
    setTimeout(function () { b.remove(); }, 1150);
  }

  // ---- queue + drop --------------------------------------------------------
  function spawnEl(obj) {
    var layer = document.getElementById('spider-reward-layer');
    if (!layer) return false;
    var sp = spiderScreenPos(window.__spider) || {
      x: Math.min(window.innerWidth * .6, window.innerWidth - 160),
      y: window.innerHeight * .45
    };
    var dist = DIST_TIERS[Math.floor(Math.random() * DIST_TIERS.length)];
    var a = (++seq * 137.5 * Math.PI / 180) + Math.random() * .35;
    var minX = Math.min(window.innerWidth * .3, 360);
    var maxX = Math.max(minX + 40, window.innerWidth - 150);
    var minY = 130;
    var maxY = Math.max(minY + 40, window.innerHeight - 190);
    var x = Math.max(minX, Math.min(maxX, sp.x + Math.cos(a) * dist));
    var y = Math.max(minY, Math.min(maxY, sp.y + Math.sin(a) * dist));
    var d = document.createElement('button');
    d.type = 'button';
    d.className = 'spider-food';
    d.setAttribute('aria-label', L.feed || '蚊子');
    d.innerHTML = '<svg viewBox="0 0 1210 1024" aria-hidden="true">' +
      '<use class="spider-icon-light" href="#spider-food-icon-light"></use>' +
      '<use class="spider-icon-dark" href="#spider-food-icon-dark"></use></svg>';
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    layer.appendChild(d);
    obj.el = d; obj.px = x; obj.py = y; obj.busy = false;
    return true;
  }
  function fillScreen(force) {
    if (!spiderVisible()) return;
    var layer = document.getElementById('spider-reward-layer');
    if (!layer) return;
    var on = queue.filter(function (o) { return !!o.el; }).length;
    // A hand-fed mosquito must be visible right away: make room by returning
    // one idle on-screen mosquito to the queue if the screen is full.
    if (force && !force.el) {
      if (on >= MAX_ON) {
        var victim = queue.filter(function (o) { return o.el && !o.busy && o !== force; })[0];
        if (victim) { victim.el.remove(); victim.el = null; on--; }
      }
      if (spawnEl(force)) on++;
    }
    var waiting = queue.filter(function (o) { return !o.el; });
    waiting.sort(function (a, b) { return (b.manual ? 1 : 0) - (a.manual ? 1 : 0); });
    for (var i = 0; i < waiting.length && on < MAX_ON; i++) {
      if (spawnEl(waiting[i])) on++;
    }
  }
  function dropFood(manual) {
    queue.push({ id: seq, el: null, px: 0, py: 0, busy: false, manual: !!manual });
    seq++;
    // S.spawned tracks interval drops only, so a hand feed never cancels a
    // scheduled drop in reconcile().
    if (!manual) { S.spawned++; save(); }
    fillScreen(manual ? queue[queue.length - 1] : null);
    return true;
  }
  function clearFoods() {
    generation++; eating = false; walking = false;
    clearSilk();
    queue.forEach(function (o) {
      if (o.el && o.el.parentNode) o.el.remove();
      o.el = null; o.busy = false;
    });
    var sp = window.__spider;
    if (sp) {
      if (sp.clearTurn) sp.clearTurn();
      if (sp.setSpinning) sp.setSpinning(false);
      if (sp.state && sp.state.mode === 'observe') sp.state.mode = 'roam';
    }
  }

  // ---- feeding -------------------------------------------------------------
  function finishOne(obj) {
    var before = stageIndex();
    S.fed++;
    var after = stageIndex();
    save(); updateHUD(); applyGrowth();
    if (after > before) toast('✨ 蜘蛛进化为「' + STAGES[after].name + '」');
    if (obj.el && obj.el.parentNode) obj.el.remove();
    var i = queue.indexOf(obj);
    if (i >= 0) queue.splice(i, 1);
    obj.busy = false;
    fillScreen();
  }
  function settleSpider() {
    var sp = window.__spider;
    if (!sp) return;
    if (sp.cancelManual) sp.cancelManual();
    if (sp.goal && sp.position && sp.goal.copy) sp.goal.copy(sp.position);
    if (sp.state) sp.state.mode = 'observe';
  }
  function releaseSpider() {
    var sp = window.__spider;
    if (!sp) return;
    if (sp.clearTurn) sp.clearTurn();
    if (sp.setSpinning) sp.setSpinning(false);
    if (sp.state && sp.state.mode === 'observe') sp.state.mode = 'roam';
  }

  // Realistic spider silk feeding in place:
  // pivot spinnerets toward prey -> spin silk from posterior spinnerets ->
  // (struggle + reel for near-field prey) -> pivot head toward prey -> munch at mouth.
  async function feedSilk(obj, dist) {
    var my = generation;
    eating = true;
    var sp = window.__spider;
    var to = centerOf(obj.el);
    var tier = dist <= BODY ? 1 : dist <= BODY * 2 ? 3 : 6;
    obj.el.classList.add('going');

    settleSpider();
    if (sp && sp.turnTailToScreenPoint) sp.turnTailToScreenPoint(to.x, to.y);
    updateHUD();

    await waitTurn(sp, my, 650); if (my !== generation || !obj.el) return;

    if (sp && sp.setSpinning) sp.setSpinning(true);
    drawSilk(obj, tier);
    obj.el.classList.add('wrapped');

    await wait(SILK.shoot); if (my !== generation || !obj.el) return;
    if (tier === 1) {
      if (sp && sp.setSpinning) sp.setSpinning(false);
      await wait(180); if (my !== generation || !obj.el) return;
    } else {
      obj.el.classList.add('struggling');
      await wait(SILK.struggle); if (my !== generation || !obj.el) return;
      if (sp && sp.setSpinning) sp.setSpinning(false);
      obj.el.classList.remove('struggling');
      obj.el.classList.add('reeling');
      if (silkState) silkState.reeling = true;
      // Reel the wrapped mosquito snugly toward the posterior spinnerets.
      var spinPt = spinneretPoints(sp).center;
      var curTo = centerOf(obj.el);
      var dx = curTo.x - spinPt.x, dy = curTo.y - spinPt.y;
      var d = Math.hypot(dx, dy) || 1;
      var stopDist = Math.min(d, 22);
      var target = { x: spinPt.x + (dx / d) * stopDist, y: spinPt.y + (dy / d) * stopDist };
      moveElTo(obj.el, target);
      await wait(SILK.reel); if (my !== generation || !obj.el) return;
    }

    // Release silk lines and pivot around so the head/chelicerae bite and eat the prey.
    clearSilk();
    var preyPos = centerOf(obj.el);
    if (sp && sp.turnHeadToScreenPoint) {
      sp.turnHeadToScreenPoint(preyPos.x, preyPos.y);
      await waitTurn(sp, my, 650); if (my !== generation || !obj.el) return;
    }
    if (obj.el) {
      obj.el.classList.add('reeling');
      moveElTo(obj.el, mouthPos(sp));
      await wait(160); if (my !== generation || !obj.el) return;
    }

    obj.el.classList.add('eaten');
    if (sp && sp.munch) sp.munch();
    bubble();
    await wait(SILK.eat); if (my !== generation) return;
    finishOne(obj);
    eating = false;
    releaseSpider();
    updateHUD();
  }

  function commandTo(pt) {
    var sp = window.__spider;
    if (sp && sp.commandMove) sp.commandMove({ clientX: pt.x, clientY: pt.y, button: 0 }, false, true);
  }

  // Chase a far mosquito by walking. A visitor click wins for CLICK_HOLD,
  // then the spider returns to the same mosquito.
  async function walkAndEat(obj) {
    var my = generation;
    walking = true;
    updateHUD();
    var started = Date.now();
    commandTo(centerOf(obj.el));
    while (my === generation && spiderVisible() && obj.el) {
      await wait(100); if (my !== generation) return;
      if (!spiderVisible()) { clearFoods(); return; }
      var cur = spiderScreenPos(window.__spider);
      if (!cur) continue;
      var to = centerOf(obj.el);
      if (Math.hypot(cur.x - to.x, cur.y - to.y) <= ARRIVE_PX) break;
      if (Date.now() - lastUserClick < CLICK_HOLD) continue; // visitor click priority
      if (Date.now() - started > 15000) break; // safety: give up the chase
      commandTo(to);
    }
    if (my !== generation || !obj.el) return;
    walking = false;
    settleSpider();
    var sp = window.__spider;
    obj.el.classList.add('eaten');
    if (sp && sp.munch) sp.munch();
    bubble();
    await wait(SILK.eat); if (my !== generation) return;
    finishOne(obj);
    releaseSpider();
    updateHUD();
  }

  // Pick the nearest visible, unclaimed mosquito every tick; hand-fed ones
  // go first so the click's own mosquito is the one the spider goes after.
  function feedTick() {
    if (!spiderVisible() || eating || walking) return;
    var candidates = queue.filter(function (o) { return o.el && !o.busy; });
    if (!candidates.length) return;
    var handFed = candidates.filter(function (o) { return o.manual; });
    if (handFed.length) candidates = handFed;
    var sp = spiderScreenPos(window.__spider);
    var best = null, bestDist = Infinity;
    candidates.forEach(function (o) {
      var c = centerOf(o.el);
      var d = sp ? Math.hypot(c.x - sp.x, c.y - sp.y)
                 : Math.hypot(o.px - window.innerWidth * .5, o.py - window.innerHeight * .5);
      if (d < bestDist) { bestDist = d; best = o; }
    });
    if (!best) return;
    best.busy = true;
    if (!sp || bestDist > FAR) {
      walkAndEat(best).then(function () { best.busy = false; });
    } else {
      feedSilk(best, bestDist).then(function () { best.busy = false; });
    }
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
    window.addEventListener(ev, function (e) {
      lastInteraction = Date.now();
      if (ev === 'pointerdown' && !(e.target && e.target.closest && e.target.closest('#spider-reward-hud'))) {
        lastUserClick = Date.now();
      }
    }, { passive: true });
  });

  function reconcile() {
    var owed = Math.floor(S.totalSec / INTERVAL) - S.spawned;
    var dropped = 0;
    for (var i = 0; i < owed; i++) { dropFood(); dropped++; }
    if (dropped > 0 && spiderVisible()) toast('有 ' + dropped + ' 只蚊子出现 · 蜘蛛会自己去吃');
  }

  var lastTick = Date.now(), saveTick = 0, lastVisible = spiderVisible();
  setInterval(function () {
    var now = Date.now(), dt = (now - lastTick) / 1000;
    lastTick = now;
    var visible = spiderVisible();
    if (visible !== lastVisible) {
      lastVisible = visible;
      if (!visible) clearFoods(); else { fillScreen(); updateHUD(); }
    }
    if (dt <= 0 || dt > 120) return;
    if (isActive()) {
      S.totalSec += dt;
      saveTick += dt;
      if (saveTick >= 5) { saveTick = 0; save(); }
      reconcile();
      updateHUD();
    }
  }, 1000);
  setInterval(feedTick, 120);

  document.addEventListener('visibilitychange', function () { lastTick = Date.now(); lastInteraction = Date.now(); });
  window.addEventListener('beforeunload', save);
  window.addEventListener('spider-reward-reset', function () {
    S = defaults(); save(); clearFoods(); applyGrowth(); updateHUD();
  });

  ensureUI();
  applyGrowth();
  updateHUD();
  var waitSpider = setInterval(function () {
    if (window.__spider) { clearInterval(waitSpider); applyGrowth(); }
  }, 600);
  setTimeout(function () { clearInterval(waitSpider); }, 30000);
})();
