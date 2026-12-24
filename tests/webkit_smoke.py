"""Test Safari's browser engine on local assets, without sending contact inquiries."""
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import expect, sync_playwright
from browser_smoke import ROOT, QuietHandler


def within_viewport(locator, width):
    locator.scroll_into_view_if_needed()
    box = locator.bounding_box()
    assert box is not None
    assert box["x"] >= -2 and box["x"] + box["width"] <= width + 2, f"Control clipped at {width}px: {box}"


def run():
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT))) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        origin = f"http://127.0.0.1:{server.server_port}"
        try:
            with sync_playwright() as playwright:
                browser = playwright.webkit.launch(headless=True)
                for width in (320, 768, 1440):
                    context = browser.new_context(viewport={"width": width, "height": 900}, reduced_motion="reduce", color_scheme="light")
                    context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin + "/") else route.abort())
                    page = context.new_page()
                    errors = []
                    page.on("pageerror", lambda error: errors.append(str(error)))
                    page.goto(origin + "/", wait_until="domcontentloaded")
                    expect(page.locator("h1")).to_be_visible()
                    expect(page.locator(".project-card:not([hidden])")).to_have_count(12)
                    if width <= 768:
                        menu = page.get_by_role("button", name="Toggle navigation")
                        within_viewport(menu, width)
                        menu.click()
                        expect(menu).to_have_attribute("aria-expanded", "true")
                        page.keyboard.press("Escape")
                        expect(menu).to_have_attribute("aria-expanded", "false")
                    technology = page.get_by_label("Technology", exact=True)
                    within_viewport(technology, width)
                    technology.select_option("flutter")
                    expect(page.locator(".project-card:not([hidden])")).to_have_count(1)
                    within_viewport(page.locator(".project-card:not([hidden])").first, width)
                    page.get_by_role("button", name="Clear filters").click()
                    opener = page.get_by_role("button", name="View details for Momento Occasions")
                    within_viewport(opener, width)
                    opener.click()
                    dialog = page.locator("#project-detail")
                    expect(dialog).to_be_visible()
                    within_viewport(dialog, width)
                    expect(dialog.get_by_text("ReactJS", exact=True)).to_be_visible()
                    page.get_by_role("button", name="Close project details").click()
                    expect(dialog).to_be_hidden()
                    expect(opener).to_be_focused()
                    page.locator("#name").fill("Synthetic Visitor")
                    page.locator("#subject").fill("Local browser check")
                    page.locator("#message").fill("No message is sent.")
                    assert page.locator("#contactForm").evaluate("(form) => form.checkValidity()")
                    within_viewport(page.get_by_role("button", name="Open email draft"), width)
                    within_viewport(page.get_by_role("button", name="Continue to WhatsApp"), width)
                    assert not errors, f"Unexpected WebKit errors at {width}px: {errors}"
                    context.close()
                    print(f"Portfolio WebKit smoke passed at {width}px")
                browser.close()
        finally:
            server.shutdown()
            thread.join()


if __name__ == "__main__":
    run()
