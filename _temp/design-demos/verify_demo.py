import os
from playwright.sync_api import sync_playwright

BASE = os.path.dirname(os.path.abspath(__file__))
URL = "file:///" + (os.path.join(BASE, "kong-htop-redesign-demo.html").replace("\\", "/"))
SHOTS = os.path.join(BASE, "screenshots")
os.makedirs(SHOTS, exist_ok=True)

errors = []


def shot(page, name):
    page.wait_for_timeout(450)
    page.screenshot(path=os.path.join(SHOTS, name), animations="disabled")


with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    page.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" else None)
    page.goto(URL)
    page.wait_for_selector(".post-row", timeout=20000)
    print("desktop rows:", page.locator(".post-row").count())
    shot(page, "01-desktop-dark-chronicle.png")

    page.locator(".topbar .icon-btn").click()
    shot(page, "02-desktop-light-chronicle.png")
    print("theme:", page.locator(".app-shell").get_attribute("data-theme"))
    page.locator(".topbar .icon-btn").click()

    page.locator(".view-switch button").nth(1).click()
    page.wait_for_selector(".post-card", timeout=10000)
    shot(page, "03-desktop-gallery.png")

    page.locator(".view-switch button").nth(2).click()
    page.wait_for_selector(".index-layout", timeout=10000)
    shot(page, "04-desktop-index.png")
    page.keyboard.press("j")
    page.keyboard.press("j")
    print("keyboard cursor rows:", page.locator(".post-row.is-cursor").count())
    page.keyboard.press("Enter")
    print("reader after Enter:", page.locator(".reader").count())
    page.locator(".reader-close").click()

    page.locator(".view-switch button").nth(0).click()
    search = page.locator(".js-search")
    search.fill("LRU")
    page.wait_for_timeout(250)
    print("search LRU rows:", page.locator(".post-row").count())
    search.fill("")
    page.locator(".chip", has_text="golang").first.click()
    page.wait_for_timeout(250)
    print("tag golang rows:", page.locator(".post-row").count())
    page.locator(".chip.is-on").click()

    page.locator(".side-action").nth(1).click()
    print("random reader:", page.locator(".reader").count())
    page.locator(".reader-close").click()

    page.locator(".side-foot .icon-btn").nth(1).click()
    page.wait_for_timeout(400)
    print("device frame:", page.locator(".device").count())
    shot(page, "05-mobile-frame-dark.png")
    page.locator(".mobile-top .icon-btn").nth(0).click()
    shot(page, "06-mobile-frame-light.png")
    page.locator(".mobile-top .icon-btn").nth(1).click()
    print("mobile drawer:", page.locator(".drawer-nav").count())
    page.locator(".mobile-top .icon-btn").nth(1).click()

    page.locator(".tweaks-toggle").click()
    print("tweaks open:", page.locator(".tweaks-card").count())

    narrow = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    narrow.on("pageerror", lambda e: errors.append("pageerror(narrow): " + str(e)))
    narrow.goto(URL)
    narrow.wait_for_selector(".mobile-top", timeout=20000)
    shot(narrow, "07-real-phone-390.png")
    print("real phone mobile layout:", narrow.locator(".app-shell.is-mobile").count())
    print("errors:", errors[:10], "total:", len(errors))
    browser.close()
