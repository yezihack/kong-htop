/* 分类索引页：点击行进入聚焦特写，展示该分类最近文章 */
(function () {
  'use strict';

  var list = document.querySelector('.cat-list');
  var focus = document.getElementById('cat-focus');
  var closeBtn = document.getElementById('cat-close');
  if (!list || !focus || !closeBtn) return;

  var num = document.getElementById('cat-focus-num');
  var name = document.getElementById('cat-focus-name');
  var count = document.getElementById('cat-focus-count');
  var bar = document.getElementById('cat-focus-bar-i');
  var items = document.getElementById('cat-focus-list');
  var more = document.getElementById('cat-focus-more');
  var label = document.getElementById('cat-focus-label');
  var card = focus.querySelector('.cat-focus-card');
  var i18n = window.KH_I18N || {};
  function t(key, vars, fallback) {
    var value = i18n.fmt ? i18n.fmt(key, vars) : (i18n[key] || '');
    return value || fallback;
  }

  function open(row) {
    num.textContent = String(parseInt(row.getAttribute('data-index'), 10) + 1).padStart(2, '0');
    name.textContent = row.getAttribute('data-name');
    count.textContent = row.getAttribute('data-count') + ' ' + t('postsUnit', null, '篇');
    bar.style.setProperty('--w', row.getAttribute('data-width') + '%');
    bar.style.width = '0';

    var recent = row.querySelector('.cat-recent');
    var source = recent
      ? Array.prototype.slice.call(recent.querySelectorAll('.cat-recent-item'))
      : [];

    items.innerHTML = '';
    source.forEach(function (src) {
      var li = document.createElement('li');
      var date = document.createElement('span');
      date.className = 'cat-focus-date';
      date.textContent = src.querySelector('.cat-recent-date').textContent;
      var a = document.createElement('a');
      a.href = src.querySelector('a').getAttribute('href');
      a.textContent = src.querySelector('a').textContent;
      li.appendChild(date);
      li.appendChild(a);
      items.appendChild(li);
    });

    more.setAttribute('href', row.getAttribute('data-permalink'));
    more.hidden = false;

    var availableHeight = focus.clientHeight - 32;
    var rendered = Array.prototype.slice.call(items.children);
    while (rendered.length > 0 && card.offsetHeight > availableHeight) {
      items.removeChild(rendered.pop());
    }

    var hasMore = rendered.length < source.length;
    more.hidden = !hasMore;
    label.textContent = rendered.length ? t('categoryRecent', {n: rendered.length}, '最近 ' + rendered.length + ' 篇') : t('noCategoryArticles', null, '暂无文章');

    document.body.classList.add('cat-picked');
    focus.classList.add('on');
    focus.setAttribute('aria-hidden', 'false');
    closeBtn.classList.add('on');
  }

  function close() {
    document.body.classList.remove('cat-picked');
    focus.classList.remove('on');
    focus.setAttribute('aria-hidden', 'true');
    closeBtn.classList.remove('on');
  }

  list.addEventListener('click', function (event) {
    var row = event.target.closest('.cat-row');
    if (row) open(row);
  });

  closeBtn.addEventListener('click', close);
  focus.addEventListener('click', function (event) {
    if (event.target === focus) close();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') close();
  });
})();
