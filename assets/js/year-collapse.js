/* 文章列表：液态轨道年份折叠、年度量尺与光标提示 */
(function () {
  'use strict';

  var timeline = document.querySelector('.posts-timeline');
  if (!timeline) return;

  var hint = document.getElementById('year-hint');
  if (!hint) {
    hint = document.createElement('div');
    hint.id = 'year-hint';
    hint.className = 'year-hint';
    hint.setAttribute('role', 'tooltip');
    hint.setAttribute('aria-hidden', 'true');
    document.body.appendChild(hint);
  }

  function placeHint(x, y) {
    var width = hint.offsetWidth;
    var height = hint.offsetHeight;
    var left = x + 14;
    var top = y + 18;

    if (left + width > window.innerWidth - 8) {
      left = x - width - 14;
    }

    if (top + height > window.innerHeight - 8) {
      top = y - height - 12;
      hint.classList.add('above');
    } else {
      hint.classList.remove('above');
    }

    hint.style.transform = 'translate3d(' + Math.max(8, Math.round(left)) + 'px,' + Math.max(8, Math.round(top)) + 'px,0)';
  }

  function hintText(header) {
    var section = header.closest('.year-section');
    var year = section ? section.getAttribute('data-year') : '';
    var open = section ? section.classList.contains('is-open') : false;
    var i18n = window.KH_I18N || {};
    if (i18n.fmt) {
      return i18n.fmt(open ? 'collapseYear' : 'expandYear', {n: year});
    }
    return (open ? '点击收起 ' : '点击展开 ') + year + ' 年文章';
  }

  function showHint(header, x, y) {
    hint.textContent = hintText(header);
    hint.setAttribute('aria-hidden', 'false');
    hint.classList.add('is-visible');
    placeHint(x, y);
  }

  function hideHint() {
    hint.classList.remove('is-visible');
    hint.setAttribute('aria-hidden', 'true');
  }

  timeline.querySelectorAll('.year-header').forEach(function (header) {
    header.addEventListener('pointerenter', function (event) {
      showHint(header, event.clientX, event.clientY);
    });

    header.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'touch' || !hint.classList.contains('is-visible')) return;
      placeHint(event.clientX, event.clientY);
    });

    header.addEventListener('pointerleave', hideHint);

    header.addEventListener('focus', function () {
      var box = header.getBoundingClientRect();
      showHint(header, box.right - 32, box.bottom - 4);
    });

    header.addEventListener('blur', hideHint);

    header.addEventListener('click', function (event) {
      var section = header.closest('.year-section');
      if (!section) return;

      var open = section.classList.toggle('is-open');
      header.setAttribute('aria-expanded', open ? 'true' : 'false');
      hint.textContent = hintText(header);

      if (event.clientX || event.clientY) {
        placeHint(event.clientX, event.clientY);
      } else {
        var box = header.getBoundingClientRect();
        placeHint(box.right - 32, box.bottom - 4);
      }
    });
  });
})();
