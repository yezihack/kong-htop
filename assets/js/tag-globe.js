/* 标签 3D 照片球：把标签下的文章封面排布成可旋转的球面照片墙 */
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
  container.appendChild(sphere);

  var hint = document.createElement('p');
  hint.className = 'tag-globe-hint';
  var i18n = window.KH_I18N || {};
  hint.textContent = i18n.tagGlobeHint || '拖动旋转 · 滚轮翻滚 · 悬停暂停 · 点击标签查看文章';
  container.parentNode.appendChild(hint);

  // 每个标签按文章数取权重，并把文章封面作为该标签的照片；没有封面时降级为文字标签。
  var nodes = items.map(function (el, i) {
    var weight = Number(el.getAttribute('data-weight') || 0) / 100;
    var covers = [];
    try {
      covers = JSON.parse(el.getAttribute('data-covers') || '[]');
    } catch (error) {
      covers = [];
    }
    covers = covers.filter(function (url) { return typeof url === 'string' && url; });

    var count = Number(el.getAttribute('data-count') || 0);
    if (!covers.length) {
      count = 1;
    } else {
      count = Math.min(4, Math.max(1, covers.length, Math.round(weight * 4)));
    }

    var cards = [];
    for (var c = 0; c < count; c++) {
      var card = document.createElement('span');
      card.className = 'tag-globe-card';
      if (weight > 0.58) card.classList.add('tag-globe-card--major');
      if (covers.length) {
        var img = document.createElement('img');
        img.src = covers[c % covers.length];
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        card.appendChild(img);
      } else {
        var text = document.createElement('span');
        text.className = 'tag-globe-card-text';
        text.textContent = el.querySelector('.tag-name') ? el.querySelector('.tag-name').textContent : el.textContent;
        card.appendChild(text);
      }
      sphere.appendChild(card);
      cards.push(card);
    }

    var y = items.length === 1 ? 0 : 1 - (i / (items.length - 1)) * 2;
    var ring = Math.sqrt(Math.max(0, 1 - y * y));
    var theta = goldenAngle * i;
    var direction = {
      x: Math.cos(theta) * ring,
      y: y,
      z: Math.sin(theta) * ring
    };

    var offsetAngle = goldenAngle * 0.35;

    return {
      el: el,
      cards: cards,
      offsetAngle: offsetAngle,
      direction: direction,
      forwardOffset: weight * 24,
      opacityFactor: covers.length ? 1 : 0.82
    };
  });

  // 封面同时隐藏原文字标签，未找到封面的标签继续以文字卡片展示。
  items.forEach(function (el) {
    el.classList.add('tag-globe-item');
    el.setAttribute('aria-hidden', 'true');
    el.tabIndex = -1;
  });

  var radius = 260;
  var rotX = -0.18;
  var rotY = 0.35;
  var paused = false;
  var dragging = false;
  var moved = false;
  var lastX = 0;
  var lastY = 0;
  var rafId = 0;

  function resize() {
    var width = container.clientWidth || 900;
    var height = container.clientHeight || 600;
    radius = Math.max(150, Math.min(width * 0.42, height * 0.5, 400));
    sphere.style.width = radius * 2 + 120 + 'px';
    sphere.style.height = radius * 2 + 120 + 'px';
  }

  function project(x, y, z) {
    var cosY = Math.cos(rotY);
    var sinY = Math.sin(rotY);
    var cosX = Math.cos(rotX);
    var sinX = Math.sin(rotX);
    var yawX = x * cosY - z * sinY;
    var yawZ = x * sinY + z * cosY;
    var tiltedY = y * cosX - yawZ * sinX;
    var depthZ = y * sinX + yawZ * cosX;
    return {
      x: yawX,
      y: tiltedY,
      z: depthZ,
      depth: (depthZ + 1) / 2
    };
  }

  function render() {
    nodes.forEach(function (node) {
      node.cards.forEach(function (card, i) {
        var angle = node.offsetAngle + (i * Math.PI * 2) / node.cards.length;
        var spread = node.cards.length > 1 ? 0.12 : 0;
        var x = node.direction.x + Math.cos(angle) * spread;
        var y = node.direction.y + Math.sin(angle) * spread;
        var length = Math.sqrt(x * x + y * y + node.direction.z * node.direction.z) || 1;
        var p = project(x / length, y / length, node.direction.z / length);

        card.style.transform =
          'translate3d(' + (p.x * radius).toFixed(1) + 'px,' +
          (p.y * radius).toFixed(1) + 'px,' +
          (p.z * radius + node.forwardOffset).toFixed(1) + 'px) translate(-50%, -50%)';
        card.style.opacity = (0.18 + p.depth * 0.82) * node.opacityFactor;
        card.style.zIndex = String(Math.round(p.depth * 1000));
      });

      node.el.style.opacity = '0';
      node.el.style.pointerEvents = 'none';
    });
  }

  function tick() {
    if (!paused && !reduceMotion) {
      rotY += 0.0016;
      render();
    }
    rafId = window.requestAnimationFrame(tick);
  }

  function pause() {
    paused = true;
  }

  function resume() {
    if (!dragging) paused = false;
  }

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    container.classList.remove('is-dragging');
    window.setTimeout(function () { moved = false; }, 0);
    resume();
  }

  // 给每张卡片补上可点击的标签链接；拖拽时阻止误触。
  nodes.forEach(function (node) {
    node.cards.forEach(function (card) {
      var link = document.createElement('a');
      link.className = 'tag-globe-card-link';
      link.href = node.el.getAttribute('href');
      link.title = node.el.getAttribute('title') || '';
      while (card.firstChild) link.appendChild(card.firstChild);
      card.appendChild(link);
    });
  });

  container.classList.add('is-globe');
  resize();
  render();
  if (!reduceMotion) rafId = window.requestAnimationFrame(tick);

  container.addEventListener('pointerdown', function (event) {
    if (event.button !== 0) return;
    dragging = true;
    moved = false;
    lastX = event.clientX;
    lastY = event.clientY;
    container.classList.add('is-dragging');
    pause();
  });

  window.addEventListener('pointermove', function (event) {
    if (!dragging) return;
    var dx = event.clientX - lastX;
    var dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
    rotY += dx * 0.006;
    rotX = Math.max(-1.2, Math.min(1.2, rotX + dy * 0.006));
    render();
  });

  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  container.addEventListener('click', function (event) {
    if (moved) event.preventDefault();
  });

  container.addEventListener('wheel', function (event) {
    if (reduceMotion) return;
    event.preventDefault();
    pause();
    var delta = event.deltaY;
    if (event.deltaMode === 1) delta *= 16;
    else if (event.deltaMode === 2) delta *= container.clientHeight;
    rotX = Math.max(-1.2, Math.min(1.2, rotX + delta * 0.0015));
    render();
  }, { passive: false });

  container.addEventListener('pointerenter', pause);
  container.addEventListener('pointerleave', resume);
  container.addEventListener('focusin', pause);
  container.addEventListener('focusout', resume);

  window.addEventListener('resize', function () {
    resize();
    render();
  });

  window.addEventListener('pagehide', function () {
    window.cancelAnimationFrame(rafId);
  });
})();
