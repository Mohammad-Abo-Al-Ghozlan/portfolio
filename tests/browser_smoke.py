"""Run deterministic browser smoke checks against a local checkout."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
from threading import Thread
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent.parent


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def run():
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT))) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        origin = f"http://127.0.0.1:{server.server_port}"
        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch(headless=True)
                for size in [{"width": 1440, "height": 900}, {"width": 390, "height": 844}]:
                    context = browser.new_context(viewport=size, color_scheme="light", reduced_motion="reduce")
                    # No real message, personal data, or network request leaves the test origin.
                    context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin + "/") else route.abort())
                    page = context.new_page()
                    errors = []
                    page.on("pageerror", lambda error: errors.append(getattr(error, "stack", None) or str(error)))
                    page.goto(origin + "/", wait_until="domcontentloaded")
                    expect(page.locator("#project-results")).to_contain_text("12 projects")
                    expect(page.locator("h1")).to_be_visible()
                    assert not page.locator("html").evaluate("(element) => element.classList.contains('motion-enabled')")
                    assert page.locator(".stat-number").evaluate_all("(nodes) => nodes.every(node => node.textContent.trim() === node.dataset.count)")
                    assert page.locator(".reveal-left, .reveal-right, .reveal-up").evaluate_all("(nodes) => nodes.every(node => getComputedStyle(node).opacity === '1')")
                    expect(page.locator("#particles-js canvas")).to_have_count(0)
                    page.keyboard.press("Tab")
                    skip = page.get_by_role("link", name="Skip to main content")
                    expect(skip).to_be_focused()
                    page.keyboard.press("Enter")
                    expect(page.locator("main")).to_be_focused()

                    if size["width"] == 390:
                        menu = page.get_by_role("button", name="Toggle navigation")
                        menu.click()
                        expect(menu).to_have_attribute("aria-expanded", "true")
                        page.keyboard.press("Escape")
                        expect(menu).to_have_attribute("aria-expanded", "false")
                        expect(menu).to_be_focused()
                    page.locator('[data-filter="mobile"]').click()
                    expect(page.locator("#project-results")).to_contain_text("1 project")
                    expect(page.locator(".project-card:not([hidden])")).to_have_count(1)
                    page.locator('[data-filter="all"]').click()
                    expect(page.locator(".project-card:not([hidden])")).to_have_count(12)
                    search = page.get_by_role("searchbox", name="Search projects")
                    search.fill("momento")
                    expect(page.locator(".project-card:not([hidden])")).to_have_count(1)
                    page.locator('[data-filter="mobile"]').click()
                    expect(page.locator("#project-results")).to_contain_text("No projects match your search")
                    search.fill("")
                    expect(page.locator(".project-card:not([hidden])")).to_have_count(1)
                    page.locator('[data-filter="all"]').click()
                    technology = page.get_by_label("Technology", exact=True)
                    technology.select_option("flutter")
                    expect(page.locator(".project-card:not([hidden])")).to_have_count(1)
                    page.locator('[data-filter="web"]').click()
                    expect(page.locator(".project-card:not([hidden])")).to_have_count(0)
                    page.get_by_role("button", name="Clear filters").click()
                    expect(page.locator(".project-card:not([hidden])")).to_have_count(12)
                    order = page.get_by_label("Sort by")
                    order.select_option("name-asc")
                    names = page.locator(".project-card h3").all_text_contents()
                    assert names == sorted(names, key=str.casefold)
                    order.select_option("name-desc")
                    assert page.locator(".project-card h3").all_text_contents() == list(reversed(names))
                    page.get_by_role("button", name="Clear filters").click()
                    detail_opener = page.get_by_role("button", name="View details for Momento Occasions")
                    detail_opener.click()
                    dialog = page.get_by_role("dialog", name="Momento Occasions")
                    expect(dialog).to_be_visible()
                    expect(dialog.get_by_text("ReactJS", exact=True)).to_be_visible()
                    expect(dialog.get_by_role("link", name="Live", exact=True)).to_have_attribute("href", "https://momento-occasions.vercel.app/")
                    related = dialog.locator("#project-related-list button").first
                    related_name = related.inner_text()
                    related.click()
                    expect(page.get_by_role("dialog", name=related_name)).to_be_visible()
                    page.keyboard.press("Escape")
                    expect(dialog).to_be_hidden()
                    expect(detail_opener).to_be_focused()
                    skill = page.locator('[data-skill-tags="react|reactjs|react.js"]')
                    expect(skill.locator("summary")).to_contain_text("listed project")
                    skill.locator("summary").click()
                    expect(skill.get_by_role("link", name="Momento Occasions")).to_be_visible()
                    skill.get_by_role("link", name="Momento Occasions").click()
                    expect(page.locator("#project-momento-occasions")).to_be_focused()
                    page.goto(origin + "/", wait_until="domcontentloaded")
                    theme = page.get_by_role("button", name="Dark theme")
                    expect(theme).to_be_visible()
                    theme.click()
                    expect(theme).to_have_attribute("aria-pressed", "true")
                    page.reload(wait_until="domcontentloaded")
                    expect(theme).to_have_attribute("aria-pressed", "true")
                    expect(page.locator("#contactForm")).to_have_count(1)
                    assert not page.locator("#contactForm").evaluate("(form) => form.checkValidity()")
                    expect(page.get_by_role("button", name="Continue to WhatsApp")).to_be_enabled()
                    expect(page.get_by_role("button", name="Open email draft")).to_be_enabled()
                    context.grant_permissions(["clipboard-read", "clipboard-write"], origin=origin)
                    page.locator("#name").fill("Sample visitor")
                    page.locator("#subject").fill("Test enquiry")
                    page.locator("#message").fill("Synthetic test message")
                    expect(page.locator("#message-count")).to_contain_text("22 / 1200")
                    assert page.locator("#contactForm").evaluate("(form) => form.checkValidity()")
                    page.get_by_role("button", name="Copy inquiry").click()
                    expect(page.locator("#contact-draft-status")).to_have_text("Inquiry copied. Nothing has been sent.")
                    assert "Synthetic test message" in page.evaluate("navigator.clipboard.readText()")
                    # Printing is for the full profile, even after project filtering.
                    page.locator('[data-filter="mobile"]').click()
                    page.emulate_media(media="print")
                    assert page.locator("header").evaluate("(el) => getComputedStyle(el).display") == "none"
                    assert page.locator(".contact-form").evaluate("(el) => getComputedStyle(el).display") == "none"
                    assert page.locator(".project-card").evaluate_all("(cards) => cards.every(c => getComputedStyle(c).display !== 'none' && getComputedStyle(c).opacity === '1')")
                    assert page.locator("body").evaluate("(el) => getComputedStyle(el).backgroundColor") == "rgb(255, 255, 255)"
                    assert page.pdf(prefer_css_page_size=True).startswith(b"%PDF")
                    page.emulate_media(media="screen")
                    expect(page.locator(".project-card:not([hidden])")).to_have_count(1)

                    # A direct project URL resolves even if the last view used another filter.
                    page.goto(origin + "/#project-momento-occasions", wait_until="domcontentloaded")
                    card = page.locator("#project-momento-occasions")
                    expect(card).to_be_focused()
                    expect(card).to_be_visible()
                    page.locator('[data-filter="mobile"]').click()
                    expect(card).to_be_hidden()
                    page.evaluate("location.hash = 'project-swisslife-lb'")
                    expect(page.locator("#project-swisslife-lb")).to_be_focused()
                    expect(page.locator("#project-swisslife-lb")).to_be_visible()
                    # Clipboard stays inside the test browser; never send a link externally.
                    context.grant_permissions(["clipboard-read", "clipboard-write"], origin=origin)
                    copy = page.get_by_role("link", name="Copy link to SwissLife LB")
                    copy.click()
                    expect(page.locator("#project-swisslife-lb .project-share-status")).to_have_text("Project link copied.")
                    assert page.evaluate("navigator.clipboard.readText()") == origin + "/#project-swisslife-lb"
                    # When motion is enabled, mouse events activate a compositor-positioned
                    # cursor. Changing preference cancels pending work and hides it.
                    page.emulate_media(reduced_motion="no-preference")
                    if page.evaluate("matchMedia('(hover: hover) and (pointer: fine)').matches"):
                        # Wait for the page's media-query change handlers, including the
                        # scheduler reset, before simulating a fresh mouse movement.
                        expect(page.locator("html")).to_have_class(re.compile(r"\bmotion-enabled\b"))
                        page.bring_to_front()
                        page.mouse.move(60, 80)
                        page.mouse.move(90, 110, steps=3)
                        expect(page.locator("body")).to_have_class(re.compile(r"\bcursor-active\b"))
                        assert page.locator(".cursor").evaluate("(el) => el.style.transform.includes('translate3d')")
                        page.emulate_media(reduced_motion="reduce")
                        expect(page.locator("body")).not_to_have_class(re.compile(r"\bcursor-active\b"))
                        expect(page.locator(".cursor")).to_be_hidden()
                    assert not errors, f"{size}: unexpected JS errors: {errors}"
                    context.close()
                    print(f"Portfolio browser smoke passed at {size['width']}px")
                context = browser.new_context(java_script_enabled=False, viewport={"width": 390, "height": 844})
                context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin + "/") else route.abort())
                page = context.new_page()
                page.goto(origin + "/", wait_until="domcontentloaded")
                expect(page.locator("h1")).to_be_visible()
                assert page.locator(".timeline-item").evaluate_all("(nodes) => nodes.every(node => getComputedStyle(node).opacity === '1')")
                assert page.locator(".stat-number").evaluate_all("(nodes) => nodes.every(node => node.textContent.trim() === node.dataset.count)")
                expect(page.get_by_role("navigation", name="Primary navigation").get_by_role("link", name="Projects")).to_be_visible()
                expect(page.locator(".hamburger")).to_be_hidden()
                expect(page.locator(".project-filters")).to_be_hidden()
                expect(page.locator(".contact-fallback")).to_be_visible()
                expect(page.locator("#contactForm")).to_be_hidden()
                expect(page.locator(".project-card:not([hidden])")).to_have_count(12)
                context.close()
                # Even with JavaScript enabled but its application file blocked, fallback links remain usable.
                failed_context = browser.new_context(viewport={"width": 320, "height": 844})
                failed_context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(origin + "/") and not route.request.url.endswith("/script.js") else route.abort())
                failed_page = failed_context.new_page()
                failed_page.goto(origin + "/", wait_until="domcontentloaded")
                expect(failed_page.get_by_role("navigation", name="Primary navigation").get_by_role("link", name="Projects")).to_be_visible()
                expect(failed_page.locator(".contact-fallback")).to_be_visible()
                expect(failed_page.locator("#contactForm")).to_be_hidden()
                failed_context.close()
                browser.close()
        finally:
            server.shutdown()
            thread.join()


if __name__ == "__main__":
    run()
