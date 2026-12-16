/**
 * 返回顶部按钮功能
 * - 目录下方的图标按钮始终可用
 * - 右下角浮动按钮滚动 300px 后显示
 * - 点击平滑滚动到文章顶部
 * - 兼容主题的内容区内部滚动
 */

(function() {
    'use strict';

    const buttons = Array.from(document.querySelectorAll('#back-to-top, .toc-back-to-top'));
    if (!buttons.length) return;

    const SHOW_THRESHOLD = 300;
    const floatingButton = document.getElementById('back-to-top');

    function getContentContainer() {
        return document.querySelector('.content.container');
    }

    function getScrollTop() {
        const contentContainer = getContentContainer();
        return contentContainer
            ? contentContainer.scrollTop
            : window.pageYOffset || document.documentElement.scrollTop;
    }

    function throttle(func, wait) {
        let timeout;
        let lastRan;

        return function executedFunction() {
            const context = this;
            const args = arguments;

            if (!lastRan) {
                func.apply(context, args);
                lastRan = Date.now();
            } else {
                clearTimeout(timeout);
                timeout = setTimeout(function() {
                    if ((Date.now() - lastRan) >= wait) {
                        func.apply(context, args);
                        lastRan = Date.now();
                    }
                }, wait - (Date.now() - lastRan));
            }
        };
    }

    function checkScrollPosition() {
        if (!floatingButton) return;
        floatingButton.classList.toggle('show', getScrollTop() > SHOW_THRESHOLD);
    }

    function scrollToTop() {
        const contentContainer = getContentContainer();

        if (contentContainer && contentContainer.scrollTop > 0) {
            contentContainer.scrollTo({ top: 0, behavior: 'smooth' });
        }
        if ((window.pageYOffset || document.documentElement.scrollTop || 0) > 0) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    const throttledCheckScroll = throttle(checkScrollPosition, 100);
    const scrollTarget = getContentContainer() || window;
    scrollTarget.addEventListener('scroll', throttledCheckScroll, { passive: true });

    buttons.forEach((button) => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            scrollToTop();

            if (button.id === 'back-to-top') {
                this.style.transform = 'translateY(-2px) scale(0.95)';
                setTimeout(() => {
                    this.style.transform = '';
                }, 200);
            }
        });
    });

    checkScrollPosition();
})();
