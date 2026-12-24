"""Check local static resource references and accessible ID targets without network access."""
from __future__ import annotations
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re

ROOT = Path(__file__).resolve().parent.parent
IDREFS = {"for", "aria-controls", "aria-labelledby", "aria-describedby"}
RESOURCE_ATTRIBUTES = {"href", "src", "poster"}


class Document(HTMLParser):
    def __init__(self, path: Path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.ids: Counter[str] = Counter()
        self.references: list[tuple[str, int]] = []
        self.id_refs: list[tuple[str, str, int]] = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        line = self.getpos()[0]
        if attributes.get("id"):
            self.ids[attributes["id"]] += 1
        for key in RESOURCE_ATTRIBUTES:
            if attributes.get(key):
                self.references.append((attributes[key], line))
        # References used for form labels and accessible names/descriptions.
        for key in IDREFS:
            if attributes.get(key):
                self.id_refs.extend((key, target, line) for target in attributes[key].split())
        # Inline style URLs reference the same document directory.
        if attributes.get("style"):
            self.references.extend((value, line) for value in css_urls(attributes["style"]))


def css_urls(css: str):
    css = re.sub(r"/\*[\s\S]*?\*/", "", css)
    for match in re.finditer(r"""url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)""", css, flags=re.I):
        value = next((part for part in match.groups() if part is not None), "").strip()
        if value:
            yield value


def read_document(path: Path) -> Document:
    doc = Document(path)
    doc.feed(path.read_text(encoding="utf-8"))
    doc.close()
    return doc


def check_site(root: Path) -> list[str]:
    root = root.resolve()
    documents = {path: read_document(path) for path in root.glob("*.html") if path.is_file()}
    errors: list[str] = []

    def describe(path, line, message):
        errors.append(f"{path.relative_to(root)}:{line}: {message}")

    def resolve_reference(owner, line, raw):
        try:
            ref = urlsplit(raw)
        except ValueError:
            describe(owner, line, f"Malformed reference {raw!r}")
            return
        # Do not visit, fetch or validate external URLs and application protocols.
        if ref.scheme or ref.netloc or raw.startswith("//"):
            return
        relative_path = unquote(ref.path)
        target = owner if not relative_path else (
            root / relative_path.lstrip("/") if relative_path.startswith("/") else owner.parent / relative_path
        )
        target = target.resolve()
        if not target.is_relative_to(root):
            describe(owner, line, f"Reference escapes the public site root: {raw!r}")
            return
        if target.is_dir():
            target = target / "index.html"
        if not target.is_file():
            describe(owner, line, f"Missing local path: {raw!r}")
            return
        if ref.fragment and target.suffix.lower() in {".html", ".htm"}:
            dest = documents.get(target)
            if dest is None:
                dest = read_document(target)
            fragment = unquote(ref.fragment)
            if fragment not in dest.ids:
                describe(owner, line, f"Missing target ID: {raw!r}")

    for path, doc in documents.items():
        for identifier, count in doc.ids.items():
            if count > 1:
                describe(path, 1, f"Duplicate ID {identifier!r} ({count} occurrences)")
        for key, target, line in doc.id_refs:
            if target not in doc.ids:
                describe(path, line, f"{key} refers to missing ID {target!r}")
        for raw, line in doc.references:
            resolve_reference(path, line, raw)

    for path in root.glob("*.css"):
        for raw in css_urls(path.read_text(encoding="utf-8")):
            if not raw.startswith("#"):
                resolve_reference(path, 1, raw)
    return errors


def main() -> int:
    errors = check_site(ROOT)
    if errors:
        print("\n".join(errors))
        return 1
    print("Local asset references, anchor targets, duplicate IDs and accessible ID references: PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
