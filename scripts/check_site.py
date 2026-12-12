"""Check site navigation, demo fixtures and skill references using only the standard library."""

import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.path = path
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == "id":
                assert value not in self.ids, (self.path, value)
                self.ids.add(value)
            if key in ("href", "src"):
                self.links.append(urlsplit(value))


def check_pages():
    pages = {p: Page(p) for p in [ROOT / "index.html", *(ROOT / "demos").glob("*.html")]}
    assert len(pages) == 3
    for path, page in pages.items():
        for link in page.links:
            if link.scheme:
                assert link.scheme in {"https", "mailto", "data"}
                assert "siva-jega/ecommerce-support-agent" not in link.path
                continue
            target = (path.parent / link.path).resolve() if link.path else path
            assert target.is_relative_to(ROOT) and target.is_file(), target
            if link.fragment:
                assert link.fragment in pages[target].ids, (target, link.fragment)


def check_data():
    data = json.loads((ROOT / "demos/matches.json").read_text(encoding="utf-8"))
    assert data["scores"].keys() == data["jobs"].keys()
    assert len(data["jobs"]) == 4 and len(data["resumes"]) == 8
    for role in data["scores"].values():
        assert role.keys() == data["resumes"].keys()
        for match in role.values():
            assert 0 <= match["score"] <= 100 and match["similarity_backend"] == "tfidf"
            assert not set(match["matched"]).intersection(match["missing_must"])
    skills = json.loads((ROOT / "demos/skills.json").read_text(encoding="utf-8"))
    assert len(skills["entries"]) > 17000
    for section in ["loose", "exact"]:
        for term, ids in skills[section]:
            assert term and ids and all(0 <= i < len(skills["entries"]) for i in ids)


if __name__ == "__main__":
    check_pages()
    check_data()
    print("Site navigation and demo data passed.")
