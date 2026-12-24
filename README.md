# Portfolio

Static website. No dependency installation or build step is required to run the repository's source checks.

## Run the site locally

From the repository root, serve the files with Python 3:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in a browser. External fonts, scripts, and media may depend on network availability.

## Run the checks

Use Node.js 22 or newer:

```sh
node --check script.js
node --test tests/*.test.cjs
```

The GitHub Actions workflow runs these checks for pull requests and changes to the default branch. These are source and behavior regression checks, not a substitute for visual, accessibility, or cross-browser testing.

## Browser smoke tests

The separate browser workflow serves the checkout on an ephemeral loopback port and runs Chromium at desktop and mobile widths. External requests are blocked, so the tests never send messages or personal data. To run locally with Python 3.12:

```sh
python -m pip install playwright==1.62.0
python -m playwright install chromium
python tests/browser_smoke.py
```

This validates the navigation, project filters, theme persistence and contact form baseline but does not replace a human visual review of the production website.
