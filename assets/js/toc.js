/*
    Article table-of-contents scrollspy.

    Keeps the right sidebar in sync with the article: highlights the section
    currently being read and scrolls the TOC panel so the active item stays visible.
*/

(() => {
    const toc = document.querySelector("nav[id='TableOfContents']");
    const post = document.querySelector(".post");
    if (!toc || !post) return;

    const wrapper = toc.closest(".toc-wrapper") || toc;
    const contents = document.getElementById("contents");
    if (contents && !contents.textContent.trim()) {
        contents.textContent = (window.KH_I18N && window.KH_I18N.contents) || "Contents";
    }

    const entries = [];
    const seen = new Set();

    toc.querySelectorAll('a[href^="#"]').forEach((link) => {
        const label = link.textContent.trim();
        if (label && !link.title) {
            link.title = label;
        }

        const id = decodeURIComponent(link.hash.slice(1));
        if (!id || seen.has(id)) return;

        const target = document.getElementById(id);
        const item = link.closest("li");
        if (!target || !item || !post.contains(target)) return;

        seen.add(id);
        entries.push({ link, item, target });
    });

    if (!entries.length) return;

    const findScrollRoot = () => {
        let node = post.parentElement;
        while (node && node !== document.documentElement) {
            const overflowY = window.getComputedStyle(node).overflowY;
            if (
                (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") &&
                node.scrollHeight > node.clientHeight + 1
            ) {
                return node;
            }
            node = node.parentElement;
        }
        return window;
    };

    const scrollRoot = findScrollRoot();
    const items = Array.from(toc.querySelectorAll("li"));
    let activeIndex = -1;
    let ticking = false;

    const revealLink = (link) => {
        if (!link) return;

        const linkRect = link.getBoundingClientRect();
        const wrapperRect = wrapper.getBoundingClientRect();
        const linkTop = linkRect.top - wrapperRect.top + wrapper.scrollTop;
        const linkBottom = linkTop + linkRect.height;
        const viewTop = wrapper.scrollTop;
        const viewBottom = viewTop + wrapper.clientHeight;
        const margin = 8;

        if (linkTop < viewTop + margin) {
            wrapper.scrollTop = Math.max(0, linkTop - margin);
        } else if (linkBottom > viewBottom - margin) {
            wrapper.scrollTop = linkBottom - wrapper.clientHeight + margin;
        }
    };

    const markActive = (index) => {
        items.forEach((item) => {
            item.classList.remove("active", "inactive", "has-active");
            const link = item.querySelector("a");
            if (link) link.removeAttribute("aria-current");
        });

        const current = entries[index];
        if (!current) return;

        items.forEach((item) => {
            if (item !== current.item) item.classList.add("inactive");
        });

        current.item.classList.add("active");
        current.link.setAttribute("aria-current", "location");

        let parent = current.item.parentElement && current.item.parentElement.closest("li");
        while (parent) {
            parent.classList.add("has-active");
            parent = parent.parentElement && parent.parentElement.closest("li");
        }

        revealLink(current.link);
    };

    const update = () => {
        ticking = false;

        const isWindow = scrollRoot === window;
        const scrollTop = isWindow
            ? window.scrollY || document.documentElement.scrollTop || 0
            : scrollRoot.scrollTop;
        const viewportHeight = isWindow ? window.innerHeight : scrollRoot.clientHeight;
        const rootTop = isWindow ? 0 : scrollRoot.getBoundingClientRect().top;
        const scrollHeight = isWindow
            ? document.documentElement.scrollHeight
            : scrollRoot.scrollHeight;
        const offset = scrollTop + Math.min(120, viewportHeight * 0.2);
        let index = 0;

        for (let i = 0; i < entries.length; i += 1) {
            const headingTop =
                entries[i].target.getBoundingClientRect().top - rootTop + scrollTop;
            if (headingTop <= offset) {
                index = i;
            } else {
                break;
            }
        }

        if (scrollTop + viewportHeight >= scrollHeight - 2) {
            index = entries.length - 1;
        }

        if (index !== activeIndex) {
            activeIndex = index;
            markActive(index);
        }
    };

    const requestUpdate = () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
    };

    scrollRoot.addEventListener("scroll", requestUpdate, { passive: true });
    if (scrollRoot !== window) {
        window.addEventListener("scroll", requestUpdate, { passive: true });
    }
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("hashchange", () => window.setTimeout(requestUpdate, 0));
    window.addEventListener("load", requestUpdate);

    update();
})();
