(function () {
  'use strict';

  var STORAGE_KEY = 'kong-htop.favorites.v1';
  var drawer, overlay, toast, toastTimer, lastFocused;

  /**
   * StorageClass: 收藏数据的存储封装，底层使用 localStorage。
   * localStorage 不可用时退回内存，页面功能仍然可用。
   */
  class StorageClass {
    constructor(key) {
      this.key = key;
      this.memory = [];
    }

    _read() {
      try {
        var raw = window.localStorage.getItem(this.key);
        if (!raw) return this.memory;
        var parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return this.memory;
        return parsed.filter(function (item) {
          return item && typeof item.id === 'string';
        });
      } catch (error) {
        return this.memory;
      }
    }

    _write(items) {
      this.memory = items;
      try {
        window.localStorage.setItem(this.key, JSON.stringify(items));
      } catch (error) {
        // 隐私模式或存储配额不足时保留本次会话内的数据
      }
    }

    all() {
      return this._read();
    }

    has(id) {
      return this.all().some(function (item) { return item.id === id; });
    }

    toggle(post) {
      var items = this.all();
      var index = items.findIndex(function (item) { return item.id === post.id; });
      if (index >= 0) {
        items.splice(index, 1);
        this._write(items);
        return false;
      }
      items.unshift({
        id: post.id,
        title: post.title,
        url: post.url,
        date: post.date,
        savedAt: new Date().toISOString()
      });
      this._write(items);
      return true;
    }

    remove(id) {
      this._write(this.all().filter(function (item) { return item.id !== id; }));
    }

    clear() {
      this._write([]);
    }
  }

  var store = new StorageClass(STORAGE_KEY);
  var i18n = window.KH_I18N || {};
  function tr(key, fallback) { return i18n[key] || fallback; }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function postFromButton(button) {
    return {
      id: button.getAttribute('data-favorite-id'),
      title: button.getAttribute('data-favorite-title') || button.getAttribute('title') || tr('unnamedArticle', '未命名文章'),
      url: button.getAttribute('data-favorite-url') || window.location.href,
      date: button.getAttribute('data-favorite-date') || ''
    };
  }

  function renderCounts() {
    var count = String(store.all().length);
    document.querySelectorAll('[data-favorites-count]').forEach(function (element) {
      element.textContent = count;
    });
  }

  function syncButtons() {
    document.querySelectorAll('[data-favorite-button]').forEach(function (button) {
      var on = store.has(button.getAttribute('data-favorite-id'));
      button.classList.toggle('is-favorited', on);
      button.setAttribute('aria-pressed', String(on));
      var icon = button.querySelector('.favorite-icon');
      if (icon) icon.textContent = on ? '★' : '☆';
      var label = button.querySelector('.favorite-label');
      if (label) label.textContent = on ? tr('favorited', '已收藏') : tr('favorite', '收藏');
      button.setAttribute('title', on ? tr('unfavorite', '取消收藏') : tr('favoriteArticle', '收藏这篇文章'));
    });
    renderCounts();
  }

  function renderDrawerBody() {
    if (!drawer) return;
    var body = drawer.querySelector('.favorites-drawer-body');
    if (!body) return;

    var items = store.all();
    if (!items.length) {
      body.innerHTML = '<p class="favorites-empty">' + tr('emptyFavorites', '还没有收藏文章。点文章上的「收藏」按钮，就会出现在这里。') + '</p>';
      return;
    }

    body.innerHTML = '<ul class="favorites-list">' + items.map(function (item) {
      return '<li class="favorites-item">' +
        '<a class="favorites-item-title" href="' + escapeHtml(item.url) + '">' + escapeHtml(item.title) + '</a>' +
        '<div class="favorites-item-meta">' +
          '<span>' + escapeHtml(item.date) + '</span>' +
          '<button type="button" data-favorites-remove="' + escapeHtml(item.id) + '">' + tr('removeFavorite', '移除') + '</button>' +
        '</div>' +
      '</li>';
    }).join('') + '</ul>';
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 1600);
  }

  function notify() {
    document.dispatchEvent(new CustomEvent('favorites:change', {
      detail: { count: store.all().length }
    }));
  }

  function openDrawer() {
    if (!drawer || !overlay) return;
    lastFocused = document.activeElement;
    drawer.hidden = false;
    overlay.hidden = false;
    document.body.classList.add('favorites-open');
    renderDrawerBody();
    var close = drawer.querySelector('.favorites-close');
    if (close) close.focus();
  }

  function closeDrawer() {
    if (!drawer || !overlay) return;
    drawer.hidden = true;
    overlay.hidden = true;
    document.body.classList.remove('favorites-open');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function injectDrawer() {
    var wrapper = document.createElement('div');
    wrapper.innerHTML =
      '<div class="favorites-overlay" id="favoritesOverlay" hidden></div>' +
      '<aside class="favorites-drawer" id="favoritesDrawer" role="dialog" aria-modal="true" aria-labelledby="favoritesTitle" hidden>' +
        '<div class="favorites-drawer-head">' +
          '<h2 id="favoritesTitle">' + tr('favoritesDrawerTitle', '我的收藏') + ' <span data-favorites-count>0</span></h2>' +
          '<button type="button" class="favorites-close" aria-label="' + tr('closeFavorites', '关闭收藏') + '">×</button>' +
        '</div>' +
        '<div class="favorites-drawer-body"></div>' +
      '</aside>' +
      '<div class="favorites-toast" id="favoritesToast" role="status" aria-live="polite"></div>';
    while (wrapper.firstChild) document.body.appendChild(wrapper.firstChild);

    drawer = document.getElementById('favoritesDrawer');
    overlay = document.getElementById('favoritesOverlay');
    toast = document.getElementById('favoritesToast');
  }

  function bindEvents() {
    document.addEventListener('click', function (event) {
      var target = event.target;
      if (!target || !target.closest) return;

      var favoriteButton = target.closest('[data-favorite-button]');
      if (favoriteButton) {
        var added = store.toggle(postFromButton(favoriteButton));
        syncButtons();
        renderDrawerBody();
        showToast(added ? tr('toastAdded', '已加入收藏') : tr('toastUnfavorited', '已取消收藏'));
        notify();
        return;
      }

      if (target.closest('[data-favorites-open]')) {
        openDrawer();
        return;
      }

      if (target.closest('.favorites-close') || target.closest('#favoritesOverlay')) {
        closeDrawer();
        return;
      }

      var removeButton = target.closest('[data-favorites-remove]');
      if (removeButton) {
        store.remove(removeButton.getAttribute('data-favorites-remove'));
        syncButtons();
        renderDrawerBody();
        showToast(tr('toastRemoved', '已移除收藏'));
        notify();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && drawer && !drawer.hidden) closeDrawer();
    });

    window.addEventListener('storage', function (event) {
      if (event.key !== STORAGE_KEY) return;
      syncButtons();
      renderDrawerBody();
    });
  }

  function init() {
    if (document.getElementById('favoritesDrawer')) return;
    injectDrawer();
    bindEvents();
    syncButtons();
    renderDrawerBody();
  }

  window.StorageClass = StorageClass;
  window.KongFavorites = {
    store: store,
    open: openDrawer,
    close: closeDrawer
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
