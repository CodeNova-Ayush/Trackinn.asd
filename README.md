# Striver's A2Z DSA Sheet — Workbook & Progress Tracker

A calm, personal-use study kit for **Striver's A2Z DSA Sheet** containing:

1. **An executive-grade, editorial A4 PDF** (`Strivers-A2Z-DSA-Workbook.pdf` — 47 spacious, box-free pages, 750 KB, embedded Inter font, geometric cover motif, 5×4 full-color logo gallery, bold highlighted question titles, strictly 1–2 links prioritized `LeetCode → GeeksforGeeks → takeUforward`, vibrant full-color company logos from Arrays onward, clickable Contents, hierarchical PDF bookmarks, and closing Colophon).
2. **A static, local-first web tracker** (`web/` — React, Vite, TypeScript, Tailwind CSS) with light/dark mode, search, filters, streaks, revision stars, inline notes, and JSON export/import.

> **Curriculum credit:** [Striver's A2Z DSA Sheet on takeUforward](https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet) by Raj Vikramaditya (Striver). No problem statements, editorials, or solutions are copied anywhere in this project — every row links directly to the original platform.

---

## Project Layout

```text
.
├── Strivers-A2Z-DSA-Workbook.pdf   # Final 47-page executive editorial PDF (750 KB)
├── questions.json                  # Canonical normalized dataset (495 items, 495 unique IDs)
├── data/
│   ├── build_questions.py          # Normalizes local source JSON into questions.json
│   ├── company_map.json            # Real LeetCode company frequency map (20 companies)
│   └── source_meta.json            # Counts, difficulty sources, and link coverage summary
├── pdf/
│   ├── company_logos.mjs           # Vibrant full-color SVG marks for 20 tech companies
│   ├── generate_pdf.mjs            # Two-pass HTML/CSS → Playwright PDF generator
│   ├── postprocess_pdf.py          # Exact page indexing, running subtopic header merge & bookmarks
│   ├── topics_content.json         # Original intros, patterns, prerequisites & subtopic notes
│   └── fonts/                      # Embedded Inter woff2 font files (400/500/600/700)
└── web/                            # React + Vite + TypeScript + Tailwind tracker app
    ├── public/questions.json       # Bundled copy synced from root questions.json
    └── src/                        # Components, hooks, shared topic palette & types
```

---

## 1. Run the Tracker Website Locally

Requires **Node.js 18+**.

```bash
cd web
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

Build for production:

```bash
cd web
npm run build
npm run preview
```

### Tracker Features
- **Warm, light-first minimal UI (Framer Motion):** Soft porcelain canvas (`#FAF9F6`), crisp white cards, cobalt-indigo brand accents, spring-drawn checkboxes, sliding `layoutId` tab pills, smooth accordion animations, and a gentle daily-goal celebration pulse.
- **B.Tech Placement Dashboard:** Overall animated progress ring (`X / 495`), estimated hours remaining, daily streak, interactive **Today’s Goal (`1 / 2 / 3 / 5`)** with 7-day activity bars, pastel difficulty breakdown, and an **Up Next** card with one-click **Mark Done**.
- **3 Focused Views:** **All Topics** (collapsible Topic → Subtopic → Question list, 1–2 priority links `LeetCode → GeeksforGeeks → takeUforward`, vibrant full-color company logos, inline auto-saved notes), **Company Prep** (click any of 20 colorful company logo chips to filter every matched problem), and **Revision** (all starred or annotated items).
- **Random Unsolved Picker & PDF Download:** Spin a random unsolved practice problem or download the 47-page editorial PDF directly from the header.
- **Persistence & Backup:** Stored locally in `localStorage` (`a2z_dsa_progress_v1` & `a2z_dsa_goal_v1`) with one-click JSON export/import and reset confirmation.

---

## 2. Refresh the Data (`questions.json`)

This project **does not scrape `takeuforward.org`**, because takeUforward's Terms of Service prohibit automated scraping and `robots.txt` disallows `/api/`.

To refresh `questions.json` from local JSON files you obtain manually or from community mirrors:

```bash
python3 data/build_questions.py \
  --eminence /path/to/sheet.json \
  --geckguy /path/to/data.json \
  --out questions.json \
  --meta data/source_meta.json

# Sync into the web tracker
cp questions.json web/public/questions.json
```

`--geckguy` is optional; when supplied, it cross-checks real LeetCode / GeeksforGeeks / Codolio difficulties (328 of 495 items in the current build). The script also resolves duplicate source IDs deterministically (e.g., `id: 1203`, *Basic Hashing*, which appears in both Step 1 and Step 4) so every row keeps a globally unique ID.

---

## 3. Rebuild the PDF Workbook

Prerequisites:
- **Node.js 18+** (with `pdf/node_modules` installed)
- **Google Chrome** installed at `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` (or update `CHROME_PATH` in `pdf/generate_pdf.mjs`)
- **`uv`** (runs `pypdf` for page indexing, header merging, and hierarchical PDF bookmarks)
- **`qpdf`** (compresses the final PDF cleanly from ~16 MB down to ~1.55 MB while keeping all links, bookmarks, and embedded Inter fonts intact)

```bash
cd pdf
npm install

# Full 47-page executive editorial PDF (copies output to project root)
node generate_pdf.mjs
```

### How the PDF Pipeline Works
1. **Pass 1:** Renders HTML/CSS with invisible position markers and analyzes exact page numbers for every topic, subtopic, and first question row.
2. **Stranded-heading check:** If any subtopic heading lands on a page before its first question row, it automatically inserts a clean break before that subtopic and re-measures.
3. **Pass 2:** Renders the clean PDF (zero marker text) with exact page numbers in the clickable two-level Table of Contents.
4. **Pass 2b:** Renders a matching transparent running-header overlay carrying the exact active **Topic + Subtopic** using embedded Inter fonts.
5. **Pass 3:** Merges the header overlay, attaches hierarchical **Topic → Subtopic** PDF bookmarks, deduplicates identical streams with `pypdf`, and optimizes the final file with `qpdf`.

---

## 4. Deploy Free

### Option A: Vercel
1. Push this repository to GitHub.
2. Import the repo in [Vercel](https://vercel.com/new).
3. Configure:
   - **Root Directory:** `web`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**.

### Option B: GitHub Pages
Because `web/vite.config.ts` already sets `base: "./"`, the built site works cleanly on any subpath (including `https://<username>.github.io/<repo>/`).

Add `.github/workflows/deploy.yml`:

```yaml
name: Deploy Tracker to GitHub Pages

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: web
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: web/package-lock.json
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: web/dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Then go to **Repository Settings → Pages → Source: GitHub Actions**.

---

## Data Sources & Licensing Note

- **Primary structure (495 items, 20 topics):** Built from [`E-m-i-n-e-n-c-e/a2z-tracker`](https://github.com/E-m-i-n-e-n-c-e/a2z-tracker) (`web/src/data/sheet.json`). Note: that repository does not include a `LICENSE` file.
- **Difficulty cross-check (328/495 matched):** Cross-referenced with [`geckguy/striver-a2z-sheet`](https://github.com/geckguy/striver-a2z-sheet) (`site/data.json`), whose repository code is MIT-licensed and whose platform difficulties come from LeetCode, GeeksforGeeks, and Codolio.
- **Sheet ownership:** Striver's A2Z DSA Sheet's curriculum selection and ordering belong to **takeUforward / Striver**. Keep this workbook and tracker for **personal educational use**.
- **Original content:** All topic introductions, prerequisites, key patterns, subtopic notes, revision checklists, and code in this repository were written originally for this project.
