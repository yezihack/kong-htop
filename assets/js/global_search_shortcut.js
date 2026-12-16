// Global search shortcut - Ctrl+K or /
(function() {
    'use strict';

    var searchUrl = (window.KH_I18N && window.KH_I18N.searchUrl) || (((window.KH_I18N && window.KH_I18N.langPrefix) || '') + '/search/');

    document.addEventListener('keydown', function(e) {
        // Ctrl+K (Windows/Linux) or Cmd+K (Mac)
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            window.location.href = searchUrl;
            return;
        }

        // Forward slash / - but not when typing in input fields
        if (e.key === '/' && !isTyping()) {
            e.preventDefault();
            window.location.href = searchUrl;
            return;
        }
    });

    function isTyping() {
        const activeElement = document.activeElement;
        const tagName = activeElement.tagName.toLowerCase();

        return (
            tagName === 'input' ||
            tagName === 'textarea' ||
            tagName === 'select' ||
            activeElement.isContentEditable
        );
    }

})();

