# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy Joseph Stafford's one-page portfolio site: a search-first résumé with a ticker, a career step chart, a skills order book and Selected work case studies, hosted on GitHub Pages.

**Architecture:** A static site with no build step. `index.html` loads `src/app.js` as an ES module. Content lives only in `src/data.js`. Pure logic (search, scaling, hash handling, escaping) lives in small modules that are unit-tested with Node's built-in test runner. DOM modules (`chart`, `book`, `ticker`, `cases`, `experience`, `contact`) each export one `render…` function, and `app.js` wires them together around a single `setQuery` function.

**Tech Stack:** HTML, CSS and vanilla JS (ES modules). Node ≥ 20 `node --test` for tests, with zero npm dependencies. Google Fonts (Inter Tight, JetBrains Mono). GitHub Pages and GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-31-portfolio-site-design.md`
**Visual reference:** mockup https://claude.ai/artifact/3N2F1uVMRK1fLr38yHbmvn. Its source is `portfolio-g-trading.html` in the session scratchpad; copy it to `/tmp/personal-portfolio-site-preview/reference.html` before starting. Port its CSS and markup. Do not reinvent the look.

## Global Constraints

- Portfolio tone. No "open to roles", "available", "hire me" or similar wording anywhere, including meta tags.
- No phone number anywhere: page, meta or the published PDF.
- No employer internals: no internal system or repo names, ticket or PR numbers, hostnames or vulnerability details.
- Every factual claim comes from the résumé. Selected work "Problem" copy is marked for Joseph's review before launch.
- Email is never a plain `mailto:` in the HTML source. It is assembled in JS and has a copy button.
- No framework, bundler or npm dependency. `package.json` exists only for `"type": "module"` and the `test` script.
- Light and dark themes through CSS tokens (`:root`, `prefers-color-scheme: dark`). Respect `prefers-reduced-motion`.
- No horizontal page scroll at 375px width. The chart scrolls inside its own box.
- Commits use the repo-local identity (`107777995+jstafford3344@users.noreply.github.com`) and never the global work email. Push with `GH_TOKEN=$(gh auth token --user jstafford3344)`.
- Commit message trailer: `Claude-Session: https://claude.ai/code/session_01RT2b5EeVdZGj3YpEJissRy`

## Review Focus

1. **A search typed with regex characters** (`c++`, `(`, `[`, `.*`) must not throw. It matches literally or shows the empty state. Owned by Task 2.
2. **A URL hash with markup or junk** (`#<img src=x onerror=alert(1)>`, `#%E0%A4%A`) must never inject HTML or throw during decode. It falls back to an empty query. Owned by Task 2.
3. **A search with zero matches** shows the empty-state message, clears the chart shading and clears pressed book levels. Owned by Task 3 (logic test in Task 2).
4. **Phone width (375px)** has no horizontal page scroll. The ticker, chart and long email wrap or scroll inside their containers. Owned by Task 7's verification.
5. **Reduced motion:** the ticker stops scrolling and wraps into a static row, the chart line draws instantly, and nothing pulses. Owned by Tasks 4 and 5.

---

## File Structure

```
index.html                 page shell, meta/OG tags, section skeleton
styles.css                 tokens + all styles (ported from reference)
favicon.svg
src/data.js                ROLES, ALIASES, SUGGESTIONS, TAPE, BOOK, CASES, CONTACT parts
src/search.js              pure: escapeHtml, buildPattern, searchRoles, rolesMatching, skillDepth, queryToHash, hashToQuery
src/scale.js               pure: makeScale, stepPath, monthLabel
src/experience.js          renderExperience(listEl, countEl, result, query)
src/chart.js               renderChart(svg, roles, {onSelect}) -> {highlight(indices), select(index)}
src/book.js                renderBook(bidsEl, asksEl, roles, {onPick}) -> {press(query)}
src/ticker.js              renderTicker(el, items, {onPick})
src/cases.js               renderCases(el, cases)
src/contact.js             renderContact(el, parts)
src/app.js                 wiring: setQuery, hash sync, keyboard, clock
assets/resume.pdf          phone-free résumé
assets/og-image.png        1200×630 social card
tests/*.test.js            node:test
package.json               {"type":"module","scripts":{"test":"node --test tests/"}}
.github/workflows/test.yml runs npm test on push/PR
```

---

### Task 1: Content data module

**Files:**
- Create: `package.json`, `src/data.js`, `tests/data.test.js`

**Interfaces:**
- Produces: `ROLES: Array<{co, title, dates, start:number, end:number, level:1-8, short:string, bullets:string[]}>`, newest first. `start`/`end` are fractional years (e.g. Nov 2023 = 2023.83), and the current role has `end: null`.
  - `ALIASES: Record<string,string>`: lowercase key → regex source.
  - `SUGGESTIONS: string[]`
  - `TAPE: Array<{label, value, delta, tone:'up'|'flat', query}>`
  - `BOOK: {bids: Array<{name, query}>, asks: Array<{name, query}>}`
  - `CASES: Array<{kicker, title, metric, problem, approach, result, reviewed:boolean}>`
  - `CONTACT: {user, domain, linkedin}`

- [ ] **Step 1: Write failing tests** in `tests/data.test.js`:
  - `ROLES.length === 8`. First is `{co:'Sporttrade', title:'Site Reliability Engineer', end:null}`, last is `co:'City Year'`. `start` is strictly decreasing.
  - Every role has ≥1 bullet and `level` values are 8 down to 1.
  - `CASES.length === 4`, each with non-empty `problem/approach/result`.
  - **Banned content:** `JSON.stringify` of all exports contains none of `/219-7841|\(215\)|open to|available for|hire me|st-admin|st-devops|lifeboat|PR #|CVE-/i`.
  - Every `TAPE[].query`, `BOOK.*[].query` and `SUGGESTIONS[]` entry is a non-empty string.
- [ ] **Step 2:** Run `npm test` and expect FAIL (module not found).
- [ ] **Step 3: Write `src/data.js`.** Bullets come verbatim from the reference mockup's `ROLES` (already résumé-sourced). ALIASES, TAPE and BOOK come from the reference. CASES copy comes from round-2 mockup E (`portfolio-mockups-2.html`, `CASES`) with `reviewed:false`. `CONTACT = {user:'jstafford3344', domain:'gmail.com', linkedin:'linkedin.com/in/joseph-stafford-38082a34'}`.
- [ ] **Step 4:** Run `npm test` and expect PASS.
- [ ] **Step 5: Commit** with `feat: add portfolio content data`.

### Task 2: Search core

**Files:**
- Create: `src/search.js`, `tests/search.test.js`

**Interfaces:**
- Consumes: `ROLES`, `ALIASES` from Task 1.
- Produces:
  - `escapeHtml(s:string): string`
  - `buildPattern(query:string, aliases): RegExp|null`. Global and case-insensitive with one capture group. Returns null for blank input.
  - `searchRoles(roles, query, aliases): {roles: Array<{index, role, bullets: string[] /* escaped, with <mark> */}>, hits:number, matchedIndices:number[]}`. With a blank query it returns all roles with all bullets escaped.
  - `rolesMatching(roles, query, aliases): number[]`
  - `skillDepth(roles, query, aliases): number`, which equals `rolesMatching(...).length`.
  - `queryToHash(q): string`: lowercase with spaces → `-`, `''` → `''`.
  - `hashToQuery(hash): string`: never throws. Returns `''` unless the result matches `/^[a-z0-9 +./-]{1,40}$/i`.

- [ ] **Step 1: Write failing tests:**
  - `searchRoles(ROLES,'kubernetes',ALIASES)` gives `matchedIndices` deep-equal to `[0]`, and the bullets contain `<mark>` around "Kubernetes" and "GKE".
  - `'FIX'` matches indices `[1,4]` (Trading Ops Mgr, Nasdaq Client Svcs) and does **not** match the word "fixed" in other text.
  - Blank or whitespace query gives 8 roles and `hits === 0`.
  - `'zzzz'` gives `roles.length === 0` and `matchedIndices` deep-equals `[]`.
  - **Review Focus 1:** for each of `['c++','(','[','.*','\\']`, `searchRoles` does not throw.
  - `escapeHtml('<b>&"')` returns `'&lt;b&gt;&amp;&quot;'`. A bullet containing `<` renders escaped.
  - **Review Focus 2:** `hashToQuery('#%3Cimg%20src%3Dx%3E')` and `hashToQuery('#%E0%A4%A')` both return `''`. `hashToQuery('#disaster-recovery')` returns `'disaster recovery'`.
  - Round trip: `hashToQuery('#'+queryToHash('Disaster Recovery'))` returns `'disaster recovery'`.
  - `skillDepth(ROLES,'python',ALIASES) >= 4`.
- [ ] **Step 2:** Run `npm test` and expect FAIL.
- [ ] **Step 3: Implement.** Escape the bullet text first, then apply the pattern to the escaped text. Alias sources are trusted. User input is regex-escaped before use. Reset `lastIndex` before each `test`. Wrap `decodeURIComponent` in try/catch.
- [ ] **Step 4:** Run `npm test` and expect PASS.
- [ ] **Step 5: Commit** with `feat: add search core`.

### Task 3: Page shell, styles, experience list and search UI

**Files:**
- Create: `index.html`, `styles.css`, `src/experience.js`, `src/app.js`

**Interfaces:**
- Consumes: Task 2 functions.
- Produces:
  - `renderExperience(listEl, countEl, result, query)`. Writes `<article class="job" id="job{index}">` elements, or `.empty` with the escaped query.
  - In `app.js`: `setQuery(q:string, {scroll:boolean})`. This is the single entry point the later modules call. It updates the input, list, count, URL hash (`history.replaceState`) and registered listeners via `onQueryChange(fn(query, result))`.

- [ ] **Step 1: Build `index.html` from the reference.** It has these sections in spec order: tape, top line, hero, key-number strip, instruments (empty containers), `#work` (empty), search, list and footer. Port `styles.css` from the reference `<style>` with the tokens unchanged. The top line reads "Site Reliability Engineer · electronic trading". Include `<title>Joseph Stafford · Site Reliability Engineer</title>`, a meta description, and OG/Twitter tags pointing at `assets/og-image.png` with absolute URL `https://jstafford3344.github.io/personal-portfolio-site/`.
- [ ] **Step 2: Implement `experience.js` and the `app.js` wiring:**
  - suggestion buttons
  - `/` focuses the search and Esc clears it
  - the initial query comes from `hashToQuery(location.hash)`
  - a live ET clock via `toLocaleTimeString('en-US',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit',hour12:false})`
- [ ] **Step 3: Verify in a browser.** Run `python3 -m http.server 8000` from the repo root (stop it after). Open `http://localhost:8000/#kubernetes`. Expect 1 role with highlighted matches and the count "N matching accomplishments in 1 role". Typing `zzzz` shows the empty state (**Review Focus 3**). `#%3Cimg` loads with an empty query and no console error.
- [ ] **Step 4:** Run `npm test` and expect it still passes.
- [ ] **Step 5: Commit** with `feat: page shell, styles and searchable experience`.

### Task 4: Career step chart

**Files:**
- Create: `src/scale.js`, `src/chart.js`, `tests/scale.test.js`
- Modify: `src/app.js`

**Interfaces:**
- Produces:
  - `makeScale(d0, d1, r0, r1): (v)=>number`
  - `stepPath(roles, x, y): string`. Roles are oldest first. The path starts with `M`, alternates `H`/`V`, and has exactly `2*n-1` segments after the `M`.
  - `monthLabel(v:number): string`, e.g. `monthLabel(2023.83)` returns `'OCT 2023'` (floor of the fractional month).
  - `renderChart(svg, roles, {onSelect(index)})` returns `{highlight(indices:number[]), select(index)}`.

- [ ] **Step 1: Write failing tests:**
  - `makeScale(0,10,0,100)(5) === 50`
  - the `stepPath` segment count for 8 roles is 15 H/V commands
  - `monthLabel(2012) === 'JAN 2012'`
  - `monthLabel(2023.83) === 'OCT 2023'`
- [ ] **Step 2:** Run `npm test` and expect FAIL.
- [ ] **Step 3: Implement.** Port the chart from the reference. The viewBox is `0 0 700 260` and the domain runs from 2012 to 2027.2. `end:null` is treated as the current date. It includes the hover crosshair, focusable points (Enter/Space call `onSelect`), the draw-in animation and the pulsing now-dot. **Review Focus 5:** under reduced motion there is no draw animation and no `<animate>`. Wire `onQueryChange` to `highlight(result.matchedIndices)`. `onSelect` clears the query, scrolls to `#job{i}` and flashes it.
- [ ] **Step 4:** Run `npm test` and expect PASS. In the browser, `#fix` shades two periods and clicking the SRE point scrolls to the first job.
- [ ] **Step 5: Commit** with `feat: career step chart wired to search`.

### Task 5: Skills order book and ticker

**Files:**
- Create: `src/book.js`, `src/ticker.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `skillDepth`, `BOOK`, `TAPE`, `setQuery`.
- Produces:
  - `renderBook(bidsEl, asksEl, roles, {onPick(query)})` returns `{press(query)}`. Depth bar width is `depth / 6 * 100%`. Bids are sorted ascending by depth and asks descending, like a real book around the spread.
  - `renderTicker(el, items, {onPick(query)})`. Content is duplicated for a seamless loop.

- [ ] **Step 1: Implement both by porting from the reference.** Clicking a pressed level clears the query. `onQueryChange` calls `press(query)` so the pressed state stays in sync with the search box. **Review Focus 5:** under reduced motion the ticker gets class `static`. That means no animation, `flex-wrap: wrap` and no duplicate content.
- [ ] **Step 2: Verify in the browser.** Clicking "Ansible" in the book shows the search "ansible" and shades 2 chart periods. Clicking the RTO ticker item searches "disaster recovery". Setting DevTools to reduced motion stops the ticker and shows it wrapped.
- [ ] **Step 3:** Run `npm test` and expect it still passes.
- [ ] **Step 4: Commit** with `feat: skills order book and ticker`.

### Task 6: Selected work

**Files:**
- Create: `src/cases.js`
- Modify: `index.html` (the `#work` heading "Selected work"), `styles.css`, `src/app.js`

**Interfaces:**
- Produces: `renderCases(el, cases)`. Each case is an `<article>` with the kicker, title, a big metric and a tablist (Problem/Approach/Result) that defaults to **Result**. It uses `role="tab"`/`aria-selected` and arrow keys move between tabs.

- [ ] **Step 1: Implement.** Style it in G's language: a 2×2 grid with hairline borders, no rounded cards, and the metric in Inter Tight 700 using the accent colour. It drops to 1 column under 860px.
- [ ] **Step 2: Verify in the browser.** The tabs switch the text, the layout is 2×2 on desktop and 1 column at 375px, and both themes are readable.
- [ ] **Step 3: Commit** with `feat: selected work case studies`.

### Task 7: Footer, contact, PDF, social card and favicon

**Files:**
- Create: `src/contact.js`, `assets/resume.pdf`, `assets/og-image.png`, `favicon.svg`
- Modify: `index.html`

**Interfaces:**
- Produces: `renderContact(el, CONTACT)`. Builds the email text at runtime from `user + '@' + domain` and shows it as selectable text with a **Copy** button. The button uses `navigator.clipboard.writeText` with a select-text fallback and shows "Copied" for 1.2s. LinkedIn is a real `https://` link opening in a new tab. The résumé link points to `assets/resume.pdf`.

- [ ] **Step 1: Make the phone-free PDF.** Copy `~/Desktop/personal/Joseph_Stafford_Resume.pdf`, then redact the phone number with a true redaction that removes the text from the PDF, not a box drawn over it. Use `pypdf`/`pymupdf` in `/tmp/personal-portfolio-site-preview/` and keep the script out of the repo. Verify with `pdftotext assets/resume.pdf - | grep -c "219-7841"`, which must print `0`. **If redaction is not clean, stop and ask Joseph for a phone-free PDF.**
- [ ] **Step 2: Make the OG image.** Build it as an HTML page at 1200×630 in the site's style (name, title, the four numbers), screenshot it with headless Chrome into `assets/og-image.png`, and keep the HTML in `/tmp/personal-portfolio-site-preview/`. The favicon is a simple "JS" monogram SVG in the accent colour.
- [ ] **Step 3: Check banned content.** Run `grep -RniE "219-7841|mailto:|open to|available for|hire me" index.html src styles.css` and expect no output.
- [ ] **Step 4: Verify in the browser (Review Focus 4).**
  - At a 375px viewport, `document.documentElement.scrollWidth <= 375`.
  - Copy works.
  - The PDF opens.
  - Both themes look right.
- [ ] **Step 5: Commit** with `feat: contact footer, résumé PDF, social card, favicon`.

### Task 8: CI and deploy

**Files:**
- Create: `.github/workflows/test.yml`, `README.md` (one paragraph saying how to edit `src/data.js`, plus the local preview command)

- [ ] **Step 1: Write the workflow.** It runs on push and pull_request with `actions/setup-node@v4` (node 20) and runs `npm test`.
- [ ] **Step 2: Push.** Run `GH_TOKEN=$(gh auth token --user jstafford3344) git push` (or `gh` with that token). Expect the Actions run to pass: `gh run list -R jstafford3344/personal-portfolio-site -L 1` shows `completed success`.
- [ ] **Step 3: Enable Pages from `main` at `/`.** Run `GH_TOKEN=… gh api -X POST repos/jstafford3344/personal-portfolio-site/pages -f 'source[branch]=main' -f 'source[path]=/'`.
- [ ] **Step 4: Verify the live site.** `curl -sI https://jstafford3344.github.io/personal-portfolio-site/` returns `200`, possibly after a minute or two. Open it in a browser and repeat the Task 3 and 5 checks. Paste the URL into an OG preview checker, or check that the `og:image` URL returns 200.
- [ ] **Step 5: Commit** the README and workflow (before the push in Step 2) with `chore: CI tests and README`.

---

**Before launch (Joseph):** review the Selected work copy in `src/data.js` (`CASES[].problem`), then flip `reviewed` to `true`.
