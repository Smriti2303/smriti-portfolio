# Smriti Mahajan | Interactive Software Portfolio

[Open the live portfolio](https://smriti2303.github.io/smriti-portfolio/) · [Project collaboration and case studies](https://smriti2303.github.io/smriti-portfolio/collaborate.html)

A responsive portfolio with project evidence, accessible transitions, searchable and filterable project cards, direct repository links and interactive browser demonstrations.

## Featured demonstrations

| Project | Browser demo | Full source |
| --- | --- | --- |
| PolicyDesk | [Open](https://smriti2303.github.io/PolicyDesk/) | [Repository](https://github.com/Smriti2303/PolicyDesk) |
| SheetGate | [Open](https://smriti2303.github.io/smriti-portfolio/demos/sheetgate/) | [Repository](https://github.com/Smriti2303/SheetGate) |
| RuleShift | [Open](https://smriti2303.github.io/smriti-portfolio/demos/ruleshift/) | [Repository](https://github.com/Smriti2303/RuleShift) |
| FlowWitness | [Open](https://smriti2303.github.io/smriti-portfolio/demos/flowwitness/) | [Repository](https://github.com/Smriti2303/FlowWitness) |

The three new browser editions process synthetic or user-selected local CSV/TXT/JSON data in memory, without uploading it. They implement actual validation, rule replay and reconciliation, but are not exact substitutes for the original Python applications: there is no persistent database, no server-side file handling, no XLSX/PDF/DOCX ingestion, and numeric calculations use JavaScript floating point. Full application setup instructions and tests live in the individual repositories.

The portfolio catalog also links to 19 upgraded, independently runnable browser workbenches, each with repository-specific source, local controls, screenshots, and deterministic engine tests. The former Fast-API learning repository now includes a real local FastAPI starter. The browser simulations do not deploy private databases, local models, Docker, or production services.

## Run locally

Serve this folder using Python: `python -m http.server 8000`, then open http://localhost:8000.

Run deterministic calculation checks: `node tests/test_engines.cjs` and `node --test demos/lab/test.cjs`.

Browser checks: install Playwright, run `python -m playwright install chromium` then `python tests/check_site.py` and `python tests/check_workbenches.py` (Pillow is required for the image fixture). CI performs the same checks on GitHub Actions.

## Implementation

Static HTML, CSS and JavaScript. GitHub Pages hosts the portfolio. No external analytics or backend service is required for the local demos. Existing project screenshots link to their public source repositories. Motion respects reduced-motion preferences.

## Project collaboration

The collaboration page documents example engagement scopes, evidence-based fictional case studies, acceptance boundaries and a local-only project brief builder. It never submits or stores inquiry information: participants copy or download a brief and share it through an agreed professional channel. The new browser tests verify scope selection, brief export, edit behavior and responsive page widths.
