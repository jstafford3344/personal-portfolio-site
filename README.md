# personal-portfolio-site

Joseph Stafford's portfolio site: a search-first résumé with a ticker, a career step chart, a skills order book and selected work. Plain HTML, CSS and JavaScript modules, with no build step. It's hosted on GitHub Pages at https://jstafford.xyz/ (custom domain set by the `CNAME` file).

**Updating content:** all text (roles, case studies, ticker, skills book, search aliases) lives in `src/data.js`. Edit it, run `npm test` (Node 20+; this checks content rules such as no phone number), then commit and push. Pages redeploys from `main`.

**Local preview:** `python3 -m http.server 8000` from the repo root, then open http://localhost:8000. ES modules need a server; opening `index.html` directly won't work.
