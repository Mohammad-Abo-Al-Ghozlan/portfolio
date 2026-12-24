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
