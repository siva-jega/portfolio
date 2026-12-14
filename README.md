# Portfolio

[Visit the portfolio](https://siva-jega.github.io/portfolio/) · [Explore JobFit](https://siva-jega.github.io/portfolio/demos/jobfit.html) · [Try CV Parser](https://siva-jega.github.io/portfolio/demos/skills.html)

The site uses static HTML, CSS and JavaScript. Run `python -m http.server 8080 --bind 127.0.0.1` in this directory, then open <http://127.0.0.1:8080/>. The demos load local JSON over HTTP. GitHub Pages serves the root of the main branch.

## How the demos work

- **JobFit** displays 32 results produced by the [Python matcher](https://github.com/siva-jega/jobfit-ai) with lexical extraction and TF-IDF similarity. The inputs come from the synthetic ranking dataset. No model calls are made by the page.
- **CV Parser** runs the skill lookup in JavaScript on the visitor's device. The index is generated from [CV Parser](https://github.com/siva-jega/cv_parser), including its aliases and case-sensitive terms. The demo accepts plain text only.

## Refresh the demo data

Clone the two projects alongside this repository. In a Python 3.12 virtual environment, run the following commands from this folder.

```bash
python -m pip install -e ../jobfit-ai -e ../cv_parser
python scripts/build_demos.py --jobs ../jobfit-ai/evals/datasets/matching_v1.json --skills
python scripts/check_site.py
node scripts/check_demos.cjs
```

The [site checks](scripts/check_site.py) verify local links, fragments, input pairs and index references. The [demo checks](scripts/check_demos.cjs) use Node.js with no extra packages to exercise the browser matcher and recalculate every JobFit score from the displayed evidence. Only the static pages, scripts, stylesheet and generated data are required for deployment.
