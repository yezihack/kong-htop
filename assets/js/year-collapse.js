/* 文章列表：点击年份标题栏折叠/展开该年度文章 */
(function () {
  'use strict';

  var timeline = document.querySelector('.posts-timeline');
  if (!timeline) return;

  timeline.addEventListener('click', function (event) {
    var header = event.target.closest('.year-header');
    if (!header || !timeline.contains(header)) return;

    var section = header.closest('.year-section');
    if (!section) return;

    var collapsed = section.classList.toggle('is-collapsed');
    header.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  });
})();
