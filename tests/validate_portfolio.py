from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class PortfolioParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.fragments = []
        self.local_assets = []
        self.tags = set()
        self.menu_toggle = False
        self.nav_id = None
        self.main_id = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags.add(tag)
        if attrs.get("id"):
            self.ids.append(attrs["id"])
        href = attrs.get("href", "")
        src = attrs.get("src", "")
        if href.startswith("#") and len(href) > 1:
            self.fragments.append(href[1:])
        for value in (href, src):
            if value and not value.startswith(("#", "https://", "http://", "mailto:", "tel:", "data:", "javascript:")):
                self.local_assets.append(value.split("?")[0].split("#")[0])
        if tag == "button" and "menu-toggle" in attrs.get("class", "").split():
            self.menu_toggle = attrs.get("aria-controls") == "primary-navigation"
        if tag == "nav":
            self.nav_id = attrs.get("aria-label")
        if tag == "main":
            self.main_id = attrs.get("id")


class PortfolioChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / "index.html").read_text(encoding="utf-8")
        cls.parser = PortfolioParser()
        cls.parser.feed(cls.html)

    def test_document_has_title_and_language(self):
        self.assertIn('<html lang="en">', self.html)
        self.assertRegex(self.html, r"<title>[^<]+</title>")

    def test_ids_are_unique(self):
        self.assertEqual(len(self.parser.ids), len(set(self.parser.ids)), "Duplicate HTML id found")

    def test_internal_links_resolve(self):
        missing = sorted(set(self.parser.fragments) - set(self.parser.ids))
        self.assertEqual(missing, [], "Broken in-page links: " + ", ".join(missing))

    def test_local_assets_exist(self):
        missing = [asset for asset in self.parser.local_assets if not (ROOT / asset).is_file()]
        self.assertEqual(missing, [], "Missing local assets: " + ", ".join(missing))

    def test_navigation_toggle_has_target(self):
        self.assertTrue(self.parser.menu_toggle, "Mobile navigation toggle must control primary-navigation")
        self.assertIn('id="primary-navigation"', self.html)

    def test_core_sections_exist(self):
        for section in ("home", "about", "skills", "projects", "contact"):
            self.assertIn('id="' + section + '"', self.html)


if __name__ == "__main__":
    unittest.main(verbosity=2)
