"""Export synthetic JobFit results and the categorized CV Parser skill index.

Run this script in an environment with both local projects installed. The public
data files contain no user documents, and page visitors only need JavaScript.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[1] / "demos"


def save(name, data):
    OUTPUT.mkdir(exist_ok=True)
    (OUTPUT / name).write_text(
        json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n"
    )


def matches(path):
    from jobfit.embeddings import TfidfSimilarity
    from jobfit.match import match

    data = json.loads(path.read_text(encoding="utf-8"))
    scores = {}
    for role, job in data["jobs"].items():
        scores[role] = {
            key: match(text, job, similarity=TfidfSimilarity()).model_dump()
            for key, text in data["resumes"].items()
        }
    save("matches.json", {"jobs": data["jobs"], "resumes": data["resumes"], "scores": scores})


def skills():
    from cv_parser.taxonomy import load_taxonomy

    taxonomy = load_taxonomy()
    # Project the Python lookup tables into compact arrays for the browser.
    entries, positions = [], {}

    def index(table):
        terms = []
        for key, candidates in table.items():
            ids = []
            for item in candidates:
                if item.id not in positions:
                    positions[item.id] = len(entries)
                    entries.append([item.name, item.category])
                ids.append(positions[item.id])
            terms.append([" ".join(key), ids])
        return terms

    loose = index(taxonomy._index)
    exact = index(taxonomy._case_sensitive)
    save("skills.json", {"entries": entries, "loose": loose, "exact": exact})


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--jobs", type=Path, help="Path to JobFit matching_v1.json")
    parser.add_argument("--skills", action="store_true")
    args = parser.parse_args()
    if args.jobs:
        matches(args.jobs)
    if args.skills:
        skills()
    if not args.jobs and not args.skills:
        parser.error("Select --jobs or --skills")
