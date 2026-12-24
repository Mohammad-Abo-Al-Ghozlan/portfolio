from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from site_integrity import check_site


class SiteIntegrityTests(unittest.TestCase):
    def test_local_file_fragment_css_and_external_skip(self):
        with TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "assets").mkdir()
            (root / "assets/a b.png").touch()
            (root / "index.html").write_text(
                '<h1 id="title">Title</h1><a href="#title">Jump</a>'
                '<img src="assets/a%20b.png" aria-describedby="title">'
                '<a href="https://example.test/never-request">External</a>'
                '<a href="mailto:someone@example.test">Email</a>',
                encoding="utf-8")
            (root / "style.css").write_text('body { background: url("assets/a b.png"); }', encoding="utf-8")
            self.assertEqual(check_site(root), [])

    def test_reports_duplicate_ids_missing_assets_and_idrefs(self):
        with TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "index.html").write_text(
                '<h1 id="title">A</h1><div id="title"></div>'
                '<a href="#missing">Broken anchor</a>'
                '<img src="missing.png" aria-labelledby="unknown">'
                '<a href="../outside.txt">Outside root</a>',
                encoding="utf-8")
            errors = "\n".join(check_site(root))
            for part in ("Duplicate ID", "Missing target ID", "Missing local path", "missing ID", "escapes the public site root"):
                self.assertIn(part, errors)


if __name__ == "__main__":
    unittest.main()
