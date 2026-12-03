/* 标签地球：把标签云排布成可旋转的 3D 球体，文章数越多越突出 */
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
  while (container.firstChild) sphere.appendChild(container.firstChild);
  container.appendChild(sphere);

  var hint = document.createElement('p');
  hint.className = 'tag-globe-hint';
  hint.textContent = '拖动旋转 · 滚轮翻滚 · 悬停暂停 · 数字越大越突出';
  container.parentNode.appendChild(hint);

  var nodes = items.map(function (el, i) {
    var weight = Number(el.getAttribute('data-weight') || 0) / 100;
    var y = items.length === 1 ? 0 : 1 - (i / (items.length - 1)) * 2;
    var ring = Math.sqrt(Math.max(0, 1 - y * y));
    var theta = goldenAngle * i;

    var minor = weight < 0.2;
    el.classList.add('tag-globe-item');
    if (minor) el.classList.add('tag-globe-item--minor');
    if (weight > 0.58) el.classList.add('tag-globe-item--major');
    el.style.fontSize = (0.52 + Math.pow(weight, 0.8) * 0.88).toFixed(2) + 'rem';

    return {
      el: el,
      x: Math.cos(theta) * ring,
      y: y,
      z: Math.sin(theta) * ring,
      forwardOffset: weight * 26,
      opacityFactor: minor ? 0.58 : 1
    };
  });

  var radius = 260;
  var rotX = -0.22;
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
    radius = Math.max(150, Math.min(width * 0.34, height * 0.42, 300));
    sphere.style.width = radius * 2 + 60 + 'px';
    sphere.style.height = radius * 2 + 60 + 'px';
  }

  function render() {
    var cosY = Math.cos(rotY);
    var sinY = Math.sin(rotY);
    var cosX = Math.cos(rotX);
    var sinX = Math.sin(rotX);

    nodes.forEach(function (node) {
      var yawX = node.x * cosY - node.z * sinY;
      var yawZ = node.x * sinY + node.z * cosY;
      var tiltedY = node.y * cosX - yawZ * sinX;
      var depthZ = node.y * sinX + yawZ * cosX;
      var depth = (depthZ + 1) / 2;

      node.el.style.transform =
        'translate3d(' + (yawX * radius).toFixed(1) + 'px,' +
        (tiltedY * radius).toFixed(1) + 'px,' +
        (depthZ * radius + node.forwardOffset).toFixed(1) + 'px) translate(-50%, -50%)';
      node.el.style.opacity = ((0.3 + depth * 0.7) * node.opacityFactor).toFixed(2);
      node.el.style.zIndex = String(Math.round(depth * 100));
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
