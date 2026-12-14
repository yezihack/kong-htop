/* 标签 3D 照片球：卡片静态排布，自转交给 CSS 动画，交互时只更新外层 transform */
(function () {
  'use strict';

  var container = document.querySelector('.tag-cloud-container');
  if (!container || container.querySelector('.tag-globe')) return;

  var items = Array.prototype.slice.call(container.querySelectorAll('.tag-cloud-item'));
  if (!items.length) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var goldenAngle = Math.PI * (3 - Math.sqrt(5));

  var sphere = document.createElement('div');
  sphere.className = 'tag-globe';
  Array.prototype.slice.call(container.childNodes).forEach(function (child) {
    sphere.appendChild(child);
  });

  var orbit = document.createElement('div');
  orbit.className = 'tag-globe-orbit';
  sphere.appendChild(orbit);
  container.appendChild(sphere);

  var hint = document.createElement('p');
  hint.className = 'tag-globe-hint';
  var i18n = window.KH_I18N || {};
  hint.textContent = i18n.tagGlobeHint || '拖动旋转 · 滚轮翻滚 · 悬停暂停 · 点击标签查看文章';
  container.parentNode.appendChild(hint);

  var cards = [];

  // 色相用与标签数互质的步长做置换，保证每个标签拿到不同颜色；
  // 名称哈希只提供轻微抖动，同一标签的多张卡片仍然是同色。
  function gcd(a, b) {
    while (b) { var t = a % b; a = b; b = t; }
    return a;
  }
  var total = items.length;
  var hueStep = Math.max(1, Math.round(total * 0.6180339887));
  while (gcd(hueStep, total) !== 1) hueStep++;

  function tagHue(label, index) {
    var hash = 5381;
    for (var i = 0; i < label.length; i++) {
      hash = (hash * 33 + label.charCodeAt(i)) >>> 0;
    }
    var slot = (index * hueStep) % total;
    return Math.round((slot * 360 / total + hash % 8) % 360);
  }

  items.forEach(function (el, index) {
    var weight = Number(el.getAttribute('data-weight') || 0) / 100;
    var covers = [];
    try {
      covers = JSON.parse(el.getAttribute('data-covers') || '[]');
    } catch (error) {
      covers = [];
    }
    // 占位图服务返回的是带尺寸文字的灰色图，不当作封面使用。
    covers = covers.filter(function (url) {
      return typeof url === 'string' && url &&
        !/via\.placeholder\.com|placehold\.co/i.test(url);
    });

    var nameEl = el.querySelector('.tag-name');
    var label = nameEl ? nameEl.textContent : el.textContent;
    var hue = tagHue(label, index);
    var count = covers.length
      ? Math.min(2, Math.max(1, covers.length, Math.round(weight * 2)))
      : 1;

    for (var c = 0; c < count; c++) {
      var card = document.createElement('span');
      card.className = 'tag-globe-card';
      if (weight > 0.58) card.classList.add('tag-globe-card--major');
      card.style.setProperty('--tag-hue', hue);
      card.style.setProperty('--tag-hue-alt', (hue + 42) % 360);

      var link = document.createElement('a');
      link.className = 'tag-globe-card-link';
      link.href = el.getAttribute('href');
      link.title = el.getAttribute('title') || '';

      if (covers.length) {
        var img = document.createElement('img');
        img.src = covers[c % covers.length];
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener('error', function () {
          if (!img.parentNode) return;
          var host = img.parentNode;
          var badge = host.querySelector('.tag-globe-card-badge');
          if (badge) host.removeChild(badge);
          var fallback = document.createElement('span');
          fallback.className = 'tag-globe-card-text';
          fallback.textContent = label;
          host.insertBefore(fallback, img);
          host.removeChild(img);
        });
        link.appendChild(img);
        var badge = document.createElement('span');
        badge.className = 'tag-globe-card-badge';
        badge.textContent = label;
        link.appendChild(badge);
      } else {
        var text = document.createElement('span');
        text.className = 'tag-globe-card-text';
        text.textContent = label;
        link.appendChild(text);
      }

      card.appendChild(link);
      orbit.appendChild(card);
      cards.push({ el: card, weight: weight });
    }

    el.classList.add('tag-globe-item');
    el.setAttribute('aria-hidden', 'true');
    el.tabIndex = -1;
  });

  var rotX = -0.18;
  var rotY = 0.35;
  var dragging = false;
  var moved = false;
  var lastX = 0;
  var lastY = 0;
  var pending = false;
  var rafId = 0;

  function applyRotation() {
    sphere.style.transform =
      'translate(-50%, -50%) rotateX(' + rotX.toFixed(4) + 'rad) rotateY(' + rotY.toFixed(4) + 'rad)';
  }

  function scheduleRotation() {
    if (pending) return;
    pending = true;
    rafId = window.requestAnimationFrame(function () {
      pending = false;
      applyRotation();
    });
  }

  // 卡片位置只在初始化和窗口尺寸变化时计算一次。
  function layout() {
    var width = container.clientWidth || 900;
    var height = container.clientHeight || 600;
    var base = Math.max(150, Math.min(width * 0.38, height * 0.42, 380));
    // 横向宽、纵向扁的三轴半径，让卡片沿椭圆轮廓分布。
    var rx = Math.min(base * 1.35, width / 2 - 80);
    var ry = base * 0.58;
    var rz = base * 0.85;
    sphere.style.width = rx * 2 + 100 + 'px';
    sphere.style.height = ry * 2 + 100 + 'px';

    cards.forEach(function (item, i) {
      var uy = cards.length === 1 ? 0 : 1 - (i / (cards.length - 1)) * 2;
      var ring = Math.sqrt(Math.max(0, 1 - uy * uy));
      var theta = goldenAngle * i;
      var ux = Math.cos(theta) * ring;
      var uz = Math.sin(theta) * ring;
      var r = Math.sqrt(
        ux * ux * rx * rx + uy * uy * ry * ry + uz * uz * rz * rz
      ) * (1 + item.weight * 0.04);
      var yaw = Math.atan2(ux, uz);
      var pitch = -Math.asin(Math.max(-1, Math.min(1, uy)));

      // 位置存进 CSS 变量，供 hover 时追加 scale 而不破坏定位。
      item.el.style.setProperty('--globe-transform',
        'rotateY(' + yaw.toFixed(4) + 'rad) rotateX(' + pitch.toFixed(4) + 'rad) ' +
        'translateZ(' + r.toFixed(1) + 'px) translate(-50%, -50%)');
    });

    applyRotation();
  }

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    container.classList.remove('is-dragging');
    window.setTimeout(function () { moved = false; }, 0);
  }

  container.classList.add('is-globe');
  layout();

  container.addEventListener('pointerdown', function (event) {
    if (event.button !== 0) return;
    dragging = true;
    moved = false;
    lastX = event.clientX;
    lastY = event.clientY;
    container.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', function (event) {
    if (!dragging) return;
    var dx = event.clientX - lastX;
    var dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
    rotY += dx * 0.005;
    rotX = Math.max(-1.2, Math.min(1.2, rotX + dy * 0.005));
    scheduleRotation();
  });

  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  container.addEventListener('click', function (event) {
    if (moved) event.preventDefault();
  });

  container.addEventListener('wheel', function (event) {
    if (reduceMotion) return;
    event.preventDefault();
    var delta = event.deltaY;
    if (event.deltaMode === 1) delta *= 16;
    else if (event.deltaMode === 2) delta *= container.clientHeight;
    rotX = Math.max(-1.2, Math.min(1.2, rotX + delta * 0.0012));
    scheduleRotation();
  }, { passive: false });

  window.addEventListener('resize', layout);

  window.addEventListener('pagehide', function () {
    window.cancelAnimationFrame(rafId);
  });
})();
