# Personal portfolio site: design

Date: 2026-12-31 · Status: draft, awaiting approval

## Intent

A personal portfolio site for Joseph Stafford, a Site Reliability Engineer with eight years in electronic trading. It shows his skills and work as a showcase. It is **not** a job-seeking page: no "open to roles", "hire me" or availability language anywhere.

The site should catch attention and invite exploration. It does this with trading-floor instruments that match his field (ticker tape, step chart, order book), all wired into a search across his experience.

Readers: engineers, hiring managers, peers and partners who get the link or find it on LinkedIn. They should leave knowing what he runs, what he has built, and the numbers behind it.

## Goals

- Show the headline results at a glance: 99.9% uptime, a 1-hour RTO in a CFTC-approved DR plan, exchange open cut from about 30 to 5 minutes, and $20K a year saved.
- Make the experience explorable. Search, chart, order book and ticker all filter the same content.
- Lead with what he built (Selected work), then the full experience.
- Look sharp and professional in both light and dark mode, and work on phones.

## Non-goals

- No blog, CMS, analytics, contact form or backend.
- No framework or build step.

## Anti-goals (a failure even if it works)

- Reads as job hunting.
- Exposes employer internals: internal system or repo names, ticket or PR numbers, security or vulnerability details, hostnames.
- Shows the phone number, or the email as a plain `mailto:` that is easy to scrape.
- Invented facts. Every claim must trace to the résumé, or Joseph must have confirmed it.

## Approaches considered

Nine mockups across three rounds:
- Round 1: Trading Floor, Shell, Status Page. Too playful.
- Round 2: Editorial Profile, Case Studies, Interactive Résumé. Right tone, wanted more interaction.
- Round 3: Searchable Résumé (G), Live Architecture (H), Interactive Bento (I).

**Picked: G, plus the trading elements from round 1** (ticker, career step chart, skills order book). Reference mockup: https://claude.ai/artifact/3N2F1uVMRK1fLr38yHbmvn

Build approach: a hand-written static site (HTML, CSS and vanilla JS) on GitHub Pages. Static site generators (Astro, Hugo) and React were rejected because one page of content doesn't justify a toolchain.

## Page structure (top to bottom)

1. **Ticker tape.** Sticky and pauses on hover. Each item runs a search when clicked.
2. **Top line.** "Site Reliability Engineer · electronic trading" on the left. "Greater Philadelphia · HH:MM ET" live clock on the right.
3. **Hero.** Large two-line name with a one-sentence positioning statement.
4. **Key numbers strip.** 99.9% uptime · 1 hr RTO · 30→5 min ▼83% · $20K/yr.
5. **Instruments row.**
   - **Career step chart.** A line steps up from City Year (2012) to SRE (now), drawn in on load, with a pulsing "now" dot. Hovering shows the month and employer. Clicking a point jumps to that role. An active search shades the periods where matches occur.
   - **Skills order book.** Infrastructure on the bid side, trading and code on the ask side. Depth is computed as the number of roles whose bullets match the skill. Clicking a level runs the search.
6. **Selected work.** Four case studies, each with a headline number and Problem / Approach / Result tabs:
   - The DR/BCP plan: CFTC-approved, quarterly tests, 1-hour RTO.
   - Launch automation: the Ansible that opens the exchange, 30 → 5 minutes.
   - Zero-downtime Debian upgrade across 24 servers using golden images.
   - FinOps right-sizing: $20K a year.
   Problem text must be confirmed by Joseph before launch.
7. **Search + experience.** A sticky search box (`/` to focus, Esc to clear) with suggestion buttons and a match count. Matches are highlighted. Eight roles are listed in the résumé's order and wording.
8. **Footer.** Education, Recognition (Nasdaq CEO Award), and Contact: email shown with scrape protection, LinkedIn, and a "Résumé (PDF)" link.

## Behaviour details

- **Shareable search.** The query is reflected in the URL hash (`#kubernetes`, `#disaster-recovery`) and restored on load.
- **Search aliases.** Searches expand to related terms (e.g. kubernetes → GKE/EKS, FIX → OUCH/order entry). The alias table lives in the data file.
- **Respects `prefers-reduced-motion`.** No ticker scroll, no line draw, no pulsing.
- Keyboard accessible: chart points and book levels are focusable buttons.

## Content source

Résumé PDF (`Joseph_Stafford_Resume.pdf`). All role text lives in one data file (`data.js` or `data.json`) so later updates don't touch layout code. A sanitized copy of the PDF is published for download, **with the phone number removed**.

## Tech and hosting

- Repo: `jstafford3344/personal-portfolio-site` (public, needed for free Pages).
- Hosting: GitHub Pages from `main`, served at `https://jstafford3344.github.io/personal-portfolio-site/`. A custom domain is optional later.
- Files: `index.html`, `styles.css`, `app.js`, `data.js`, `resume.pdf`, `og-image.png` (social preview card), favicon.
- Fonts: Inter Tight and JetBrains Mono via Google Fonts, with system fallbacks.
- Social preview: Open Graph and Twitter card meta with a 1200×630 image.
- Commits use the account's GitHub noreply email, not the work email.

## Left to the builder

- The exact Selected work copy (draft from the résumé and flag for Joseph's review).
- The email scrape-protection method (e.g. assembled in JS plus a copy button).
- Producing the phone-free PDF (Joseph may supply one instead).
- The OG image design, in the site's own style.
