"""Browser smoke test. Start the app first, then: python scripts/smoke.py http://localhost:3100 [screenshot-dir]
Needs: pip install playwright && playwright install chromium"""
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000"
shots = sys.argv[2] if len(sys.argv) > 2 else None
paths = ["/", "/about", "/skills", "/experience", "/projects", "/certifications", "/education", "/personal-projects", "/contact", "/privacy"]
failures = []
def check(ok, label):
    print(("PASS " if ok else "FAIL ") + label)
    if not ok: failures.append(label)

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, height in [(1440, 900), (768, 1024), (375, 812)]:
        page = browser.new_page(viewport={"width": width, "height": height})
        errors = []
        page.on("console", lambda m: m.type == "error" and errors.append(m.text))
        page.on("pageerror", lambda e: errors.append(str(e)))
        for path in paths:
            res = page.goto(base + path, wait_until="networkidle")
            overflow = page.evaluate("document.documentElement.scrollWidth - innerWidth")
            check(res.status == 200 and overflow <= 0 and page.locator("h1").count() == 1 and "linkedin" not in page.content().lower(),
                  f"{width}px {path} status={res.status} overflow={overflow}")
        check(not errors, f"{width}px no console errors {errors[:3]}")
        page.close()

    page = browser.new_page(viewport={"width": 1440, "height": 900}, color_scheme="light")
    page.goto(base, wait_until="networkidle")
    page.get_by_role("navigation").get_by_role("link", name="Skills").click()
    page.wait_for_url("**/skills")
    check(True, "client-side navigation")
    page.get_by_role("button", name="Switch between light and dark theme").click()
    page.reload()
    check(page.evaluate("document.documentElement.classList.contains('dark')"), "dark theme persists")
    page.goto(base)
    page.keyboard.press("Tab")
    check(page.evaluate("document.activeElement.textContent") == "Skip to content", "keyboard reaches skip link first")

    page.set_viewport_size({"width": 375, "height": 812})
    page.get_by_role("button", name="Menu").click()
    page.get_by_role("link", name="Contact", exact=True).first.click()
    page.wait_for_url("**/contact")
    check(page.get_by_role("button", name="Send message").is_disabled() or page.get_by_text("not connected").count() == 0, "contact form states its connection status")

    with page.expect_download() as dl:
        page.goto(base + "/about")
        page.get_by_role("link", name="Download resume").click()
    check(dl.value.suggested_filename.endswith(".pdf") and open(dl.value.path(), "rb").read(5) == b"%PDF-", "resume downloads as PDF")

    for path in ["/admin", "/admin/messages", "/admin/content/projects"]:
        page.goto(base + path)
        check(page.url.endswith("/admin/login"), f"signed-out {path} redirects to login")
    for path in ["/sitemap.xml", "/robots.txt", "/opengraph-image", "/icon.svg"]:
        check(page.request.get(base + path).status == 200, path)
    h = page.request.get(base).headers
    check("content-security-policy" in h and h.get("x-frame-options") == "DENY", "security headers")

    if shots:
        for name, path, w, scheme in [("home-light", "/", 1440, "light"), ("home-dark", "/", 1440, "dark"), ("home-mobile", "/", 375, "light"), ("certs", "/certifications", 1440, "light"), ("projects", "/projects", 1440, "light")]:
            ctx = browser.new_context(viewport={"width": w, "height": 900}, color_scheme=scheme, reduced_motion="reduce")
            pg = ctx.new_page(); pg.goto(base + path, wait_until="networkidle")
            h = pg.evaluate("document.body.scrollHeight")
            for y in range(0, h, 500): pg.mouse.wheel(0, 500); pg.wait_for_timeout(60)
            pg.wait_for_timeout(700); pg.screenshot(path=f"{shots}/{name}.png", full_page=True); ctx.close()
    browser.close()
print(f"{len(failures)} failure(s)")
sys.exit(1 if failures else 0)
