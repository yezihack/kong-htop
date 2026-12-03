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

  function open(row) {
    num.textContent = String(parseInt(row.getAttribute('data-index'), 10) + 1).padStart(2, '0');
    name.textContent = row.getAttribute('data-name');
    count.textContent = row.getAttribute('data-count') + ' 篇';
    bar.style.setProperty('--w', row.getAttribute('data-width') + '%');
    bar.style.width = '0';

    var recent = row.querySelector('.cat-recent');
    items.innerHTML = '';
    if (recent) {
      var nodes = recent.querySelectorAll('.cat-recent-item');
      for (var i = 0; i < nodes.length; i++) {
        var src = nodes[i];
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
      }
    }

    more.setAttribute('href', row.getAttribute('data-permalink'));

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
