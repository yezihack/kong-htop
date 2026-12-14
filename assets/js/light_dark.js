const btn = document.querySelector(".btn-light-dark");
const moon = document.querySelector(".moon");
const sun = document.querySelector(".sun");

const themeFromLS = localStorage.getItem("theme")
const themeFromHugo = document.body.classList.contains("dark-theme") ? "dark" : null
const currentTheme = themeFromLS ? themeFromLS : themeFromHugo;

if (currentTheme == "dark") {
    document.body.classList.add("dark-theme");
    moon.style.display = 'none';
    sun.style.display = 'block';
} else {
    document.body.classList.remove("dark-theme");
    moon.style.display = 'block';
    sun.style.display = 'none';
}

function applyTheme() {
    document.body.classList.toggle("dark-theme");
    let hasComments = document.getElementById("remark42");
    let theme = "light";

    if (document.body.classList.contains("dark-theme")) {
        theme = "dark";
        moon.style.display = 'none';
        sun.style.display = 'block';
        if (hasComments) {
            window.REMARK42.changeTheme("dark");
        }
    } else {
        moon.style.display = 'block';
        sun.style.display = 'none';
        if (hasComments) {
            window.REMARK42.changeTheme("light");
        }
    }
    localStorage.setItem("theme", theme);
}

btn.addEventListener("click", function () {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!document.startViewTransition || prefersReducedMotion) {
        applyTheme();
        return;
    }

    // 浏览器偶尔会跳过 View Transition 的更新回调（例如同时有别的过渡或后台渲染），
    // 这里用幂等函数 + 兜底保证主题状态一定被切换，动画只作为视觉增强。
    let applied = false;
    function applyOnce() {
        if (applied) return;
        applied = true;
        applyTheme();
    }

    const transition = document.startViewTransition(applyOnce);
    if (transition && transition.updateCallbackDone) {
        transition.updateCallbackDone.catch(applyOnce);
    }
    window.setTimeout(applyOnce, 250);
});
