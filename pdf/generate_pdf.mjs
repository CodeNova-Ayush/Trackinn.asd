import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { COMPANY_LOGOS, COMPANY_NAMES } from "./company_logos.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("./node_modules/playwright-core");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const questions = JSON.parse(
  fs.readFileSync(path.join(ROOT, "questions.json"), "utf-8")
);
const topicsContent = JSON.parse(
  fs.readFileSync(path.join(__dirname, "topics_content.json"), "utf-8")
);

function fontDataUri(weight) {
  const fp = path.join(__dirname, "fonts", `inter-latin-${weight}-normal.woff2`);
  return `data:font/woff2;base64,${fs.readFileSync(fp).toString("base64")}`;
}

const FONT_CSS = [400, 500, 600, 700]
  .map(
    (w) => `
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: ${w};
  font-display: block;
  src: url('${fontDataUri(w)}') format('woff2');
}`
  )
  .join("\n");

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Strictly 1 or 2 question links: Priority LeetCode -> GeeksforGeeks -> takeUforward
// NO article link, NO video link.
function pickPriorityLinks(q) {
  const result = [];
  if (q.links?.leetcode) {
    result.push({ label: "LeetCode", url: q.links.leetcode });
  }
  if (q.links?.gfg && result.length < 2) {
    result.push({ label: "GeeksforGeeks", url: q.links.gfg });
  }
  if (q.links?.tuf && result.length < 2) {
    result.push({ label: "takeUforward", url: q.links.tuf });
  }
  return result;
}

// Group strictly in official sheet order: Topic > Subtopic > Question
function buildTopics(allQuestions) {
  const map = new Map();
  for (const q of allQuestions) {
    if (!map.has(q.topicNumber)) {
      const c = topicsContent[String(q.topicNumber)] || {};
      map.set(q.topicNumber, {
        topicNumber: q.topicNumber,
        topic: q.topic,
        shortTitle: c.shortTitle || q.topic,
        accent: c.accent || "#3D5A80",
        subtopics: [],
        _subMap: new Map(),
        questions: [],
      });
    }
    const t = map.get(q.topicNumber);
    t.questions.push(q);
    if (!t._subMap.has(q.subtopic)) {
      const s = {
        subtopicOrder: q.subtopicOrder,
        subtopic: q.subtopic,
        questions: [],
      };
      t._subMap.set(q.subtopic, s);
      t.subtopics.push(s);
    }
    t._subMap.get(q.subtopic).questions.push(q);
  }

  return Array.from(map.values())
    .sort((a, b) => a.topicNumber - b.topicNumber)
    .map((t) => {
      const diff = { Easy: 0, Medium: 0, Hard: 0, Concept: 0 };
      for (const q of t.questions) diff[q.difficulty] = (diff[q.difficulty] || 0) + 1;
      return {
        topicNumber: t.topicNumber,
        topic: t.topic,
        shortTitle: t.shortTitle,
        accent: t.accent,
        total: t.questions.length,
        diff,
        subtopics: t.subtopics.map((s) => ({
          subtopicOrder: s.subtopicOrder,
          subtopic: s.subtopic,
          count: s.questions.length,
          questions: s.questions,
        })),
      };
    });
}

const topics = buildTopics(questions);
const totalDiff = { Easy: 0, Medium: 0, Hard: 0, Concept: 0 };
for (const q of questions) totalDiff[q.difficulty] = (totalDiff[q.difficulty] || 0) + 1;
const totalSubtopics = topics.reduce((a, t) => a + t.subtopics.length, 0);

const todayFormatted = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(new Date());

function diffDotColor(diff) {
  if (diff === "Easy") return "#15803D";
  if (diff === "Medium") return "#B45309";
  if (diff === "Hard") return "#B91C1C";
  return "#71717A";
}

// Pure typographic editorial question entry — ZERO boxes, ZERO checkboxes, bold prominent title
function renderQuestionItem(q, accent, markerHtml) {
  const links = pickPriorityLinks(q);
  const primaryUrl = links[0]?.url || q.practiceLink;
  const companies = q.topicNumber >= 3 ? (q.companies || []).slice(0, 4) : [];

  // Quiet single-line meta (pure text, no pills or boxes)
  const metaBits = [];
  if (q.patterns?.length) metaBits.push(q.patterns.slice(0, 2).join(", "));
  else if (q.tags?.length) metaBits.push(q.tags.slice(0, 2).join(", "));
  if (q.duration) metaBits.push(q.duration);

  const linkHtml = links
    .map(
      (l) =>
        `<a class="q-link" href="${esc(l.url)}">${esc(l.label)}<span class="arrow"> ↗</span></a>`
    )
    .join(`<span class="dot-sep">·</span>`);

  const logosHtml =
    companies.length > 0
      ? `<div class="q-companies">
          <span class="comp-lbl">Asked at</span>
          <div class="comp-logos">${companies
            .map((name) =>
              COMPANY_LOGOS[name]
                ? `<span class="logo-mark" title="${esc(name)}">${COMPANY_LOGOS[name]}</span>`
                : ""
            )
            .join("")}</div>
        </div>`
      : "";

  return `
  <div class="q-item">
    ${markerHtml}
    <div class="q-top">
      <div class="q-title-group">
        <span class="q-idx tabular">${String(q.order).padStart(3, "0")}</span>
        <a class="q-title" href="${esc(primaryUrl)}">${esc(q.title)}</a>
      </div>
      <span class="q-diff tabular" style="color:${diffDotColor(q.difficulty)}">
        <span class="q-diff-dot" style="background:${diffDotColor(q.difficulty)}"></span>${esc(
    q.difficulty
  )}
      </span>
    </div>

    <div class="q-bottom">
      <div class="q-links">${linkHtml}</div>
      ${
        metaBits.length > 0
          ? `<div class="q-meta tabular">${esc(metaBits.join("  ·  "))}</div>`
          : ""
      }
    </div>

    ${logosHtml}
  </div>`;
}

function buildHtml(
  anchors = {},
  includeMarkers = false,
  forceBreakTopics = new Set(),
  forceBreakSubs = new Set()
) {
  const mk = (id) =>
    includeMarkers ? `<span class="pdf-marker">[[M:${id}]]</span>` : "";
  const smk = (tn, sub) =>
    includeMarkers
      ? `<span class="pdf-marker">[[S:${tn}|${esc(sub.replace(/[\[\]|]/g, " "))}]]</span>`
      : "";
  const pg = (id) => (anchors[id] ? String(anchors[id]) : "—");

  // Clean editorial 2-column Contents list — zero boxes!
  const tocItems = topics
    .map(
      (t) => `
    <a class="toc-item" href="#topic-${t.topicNumber}">
      <span class="toc-num tabular" style="color:${t.accent}">${String(
        t.topicNumber
      ).padStart(2, "0")}</span>
      <span class="toc-name">${esc(t.topic)}</span>
      <span class="toc-leader"></span>
      <span class="toc-cnt tabular">${t.total}</span>
      <span class="toc-pg tabular">${pg(`topic-${t.topicNumber}`)}</span>
    </a>`
    )
    .join("");

  const logoKeyHtml = COMPANY_NAMES.map(
    (name) =>
      `<div class="key-item"><div class="key-logo">${COMPANY_LOGOS[name]}</div><div class="key-name">${esc(
        name
      )}</div></div>`
  ).join("");

  // Continuous editorial chapters
  const topicsHtml = topics
    .map((t) => {
      const tBreak = forceBreakTopics.has(`topic-${t.topicNumber}`)
        ? " force-break-before"
        : "";
      const splitStr = [
        t.diff.Easy ? `${t.diff.Easy} Easy` : "",
        t.diff.Medium ? `${t.diff.Medium} Medium` : "",
        t.diff.Hard ? `${t.diff.Hard} Hard` : "",
        t.diff.Concept ? `${t.diff.Concept} Concept` : "",
      ]
        .filter(Boolean)
        .join("  ·  ");

      const subHtml = t.subtopics
        .map((s) => {
          const subKey = `sub-${t.topicNumber}-${s.subtopicOrder}`;
          const sBreak = forceBreakSubs.has(subKey) ? " force-break-before" : "";
          const items = s.questions
            .map((q, qi) =>
              renderQuestionItem(
                q,
                t.accent,
                qi === 0 ? mk(`q1-${t.topicNumber}-${s.subtopicOrder}`) : ""
              )
            )
            .join("");

          return `
          <section class="sub-section${sBreak}" id="${subKey}">
            <div class="sub-head">
              ${mk(subKey)}
              ${smk(t.topicNumber, s.subtopic)}
              <span class="sub-num tabular" style="color:${t.accent}">${t.topicNumber}.${s.subtopicOrder}</span>
              <h3 class="sub-title">${esc(s.subtopic)}</h3>
              <span class="sub-cnt tabular">${s.count}</span>
            </div>
            <div class="q-list">${items}</div>
          </section>`;
        })
        .join("");

      return `
      <div class="topic-section${tBreak}" id="topic-${t.topicNumber}">
        <header class="topic-head" style="--accent:${t.accent}">
          ${mk(`topic-${t.topicNumber}`)}
          <div class="topic-kicker tabular" style="color:${t.accent}">
            Topic ${String(t.topicNumber).padStart(2, "0")} &nbsp;·&nbsp; ${t.total} questions &nbsp;·&nbsp; ${splitStr}
          </div>
          <h2 class="topic-title">${esc(t.topic)}</h2>
        </header>
        ${subHtml}
      </div>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Striver's A2Z DSA Sheet</title>
<style>
${FONT_CSS}

:root {
  --ink: #09090B;
  --ink-2: #52525B;
  --ink-3: #8E8E93;
  --ink-4: #A1A1AA;
  --rule: #E4E4E7;
  --rule-dark: #18181B;
}

* { box-sizing: border-box; margin: 0; padding: 0; }

html, body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  color: var(--ink);
  background: #FFFFFF;
  font-size: 9pt;
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
}

.tabular { font-variant-numeric: tabular-nums; }
a { color: inherit; text-decoration: none; }

.pdf-marker {
  position: absolute;
  top: 0;
  left: 0;
  font-size: 1pt;
  line-height: 1;
  color: rgba(255, 255, 255, 0.02);
  pointer-events: none;
  white-space: nowrap;
}

/* Generous editorial A4 margins */
@page {
  size: A4;
  margin: 18mm 17mm 16mm 17mm;
  @bottom-left {
    content: "Striver's A2Z DSA Sheet  ·  takeUforward.org";
    font-family: 'Inter', sans-serif;
    font-size: 6.8pt;
    color: #A1A1AA;
    border-top: 0.45pt solid #E4E4E7;
    padding-top: 2.5mm;
    vertical-align: top;
    text-align: left;
  }
  @bottom-right {
    content: counter(page) " / " counter(pages);
    font-family: 'Inter', sans-serif;
    font-size: 7pt;
    font-weight: 600;
    color: #52525B;
    font-variant-numeric: tabular-nums;
    border-top: 0.45pt solid #E4E4E7;
    padding-top: 2.5mm;
    vertical-align: top;
    text-align: right;
    white-space: nowrap;
  }
}

@page cover {
  size: A4;
  margin: 0;
  @bottom-left { content: none; }
  @bottom-right { content: none; }
}

@page toc {
  size: A4;
  margin: 20mm 17mm 16mm 17mm;
}

.force-break-before {
  break-before: page;
  page-break-before: always;
}

/* ================= PAGE 1: SWISS EDITORIAL COVER ================= */
.cover {
  page: cover;
  width: 210mm;
  height: 297mm;
  padding: 26mm 22mm 23mm 22mm;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
  page-break-after: always;
}

.cover-accent-line {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2.2mm;
  display: flex;
}
.cover-accent-line span { flex: 1; }

.cover-motif {
  position: absolute;
  top: 22mm;
  right: -20mm;
  width: 112mm;
  height: 112mm;
  pointer-events: none;
  opacity: 0.7;
}

.cover-top {
  border-top: 1pt solid var(--rule-dark);
  padding-top: 8pt;
  display: flex;
  justify-content: space-between;
  font-size: 7.2pt;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--ink-2);
  font-weight: 600;
  position: relative;
  z-index: 1;
}

.cover-main {
  margin-top: -12mm;
  position: relative;
  z-index: 1;
}

.cover-edition {
  display: inline-block;
  font-size: 7.2pt;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #3D5A80;
  margin-bottom: 14pt;
}

.cover-title {
  font-size: 50pt;
  font-weight: 700;
  letter-spacing: -0.045em;
  line-height: 1.0;
  color: var(--ink);
}

.cover-sub {
  margin-top: 20pt;
  font-size: 12.6pt;
  font-weight: 400;
  line-height: 1.54;
  color: var(--ink-2);
  max-width: 132mm;
}

.cover-stats {
  border-top: 0.9pt solid var(--rule-dark);
  padding-top: 15pt;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14pt;
  position: relative;
  z-index: 1;
}

.cs-val {
  font-size: 22pt;
  font-weight: 700;
  letter-spacing: -0.032em;
  line-height: 1.08;
  color: var(--ink);
}
.cs-lbl {
  font-size: 6.9pt;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--ink-3);
  margin-top: 4pt;
}

.cover-credit {
  margin-top: 20pt;
  padding-top: 10pt;
  border-top: 0.5pt solid var(--rule);
  font-size: 7.2pt;
  color: var(--ink-3);
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12pt;
  position: relative;
  z-index: 1;
}
.cover-credit span:last-child {
  white-space: nowrap;
}
.cover-credit a {
  color: var(--ink-2);
  font-weight: 500;
  border-bottom: 0.45pt solid #C7C7CC;
  white-space: nowrap;
}

/* ================= PAGE 2: BOX-FREE EDITORIAL CONTENTS ================= */
.toc-page {
  page: toc;
  page-break-after: always;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 261mm;
}

.toc-header {
  position: relative;
  border-bottom: 1.25pt solid var(--rule-dark);
  padding-bottom: 7pt;
  margin-bottom: 8pt;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.toc-pp {
  font-size: 7.2pt;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-3);
  padding-bottom: 3pt;
}

.toc-title {
  font-size: 26pt;
  font-weight: 700;
  letter-spacing: -0.032em;
  line-height: 1.08;
}

.toc-sub {
  font-size: 8.4pt;
  color: var(--ink-3);
  margin-top: 4pt;
}

.toc-list {
  display: flex;
  flex-direction: column;
  gap: 1pt;
}

.toc-item {
  display: flex;
  align-items: baseline;
  gap: 8pt;
  padding: 4.1pt 0;
  border-bottom: 0.4pt solid #EFEFF2;
}

.toc-num {
  font-size: 8pt;
  font-weight: 700;
  width: 16pt;
  flex-shrink: 0;
}

.toc-name {
  font-size: 10pt;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: -0.01em;
}

.toc-leader {
  flex: 1;
  border-bottom: 0.5pt dotted #D4D4D8;
  margin: 0 5pt;
  transform: translateY(-2.5pt);
}

.toc-cnt {
  font-size: 7.8pt;
  color: var(--ink-3);
  width: 24pt;
  text-align: right;
}

.toc-pg {
  font-size: 9pt;
  font-weight: 700;
  color: var(--ink);
  width: 20pt;
  text-align: right;
}

.logo-key {
  margin-top: 8pt;
  padding-top: 8pt;
  border-top: 0.6pt solid var(--rule);
}

.logo-key-title {
  font-size: 6.2pt;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-3);
  margin-bottom: 7pt;
}

.logo-key-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6pt 8pt;
}

.key-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3pt;
}

.key-logo {
  height: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.key-name {
  font-size: 5.8pt;
  font-weight: 500;
  letter-spacing: 0.03em;
  color: var(--ink-3);
}

/* ================= FINAL EDITORIAL COLOPHON ================= */
.colophon {
  margin-top: 26pt;
  padding-top: 13pt;
  border-top: 1pt solid var(--rule-dark);
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 20pt;
  font-size: 7pt;
  line-height: 1.56;
  color: var(--ink-3);
  break-inside: avoid;
}
.colophon-title {
  font-size: 6.4pt;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink);
  margin-bottom: 4pt;
}
.colophon strong { color: var(--ink-2); font-weight: 600; }
.colophon a { color: var(--ink-2); border-bottom: 0.4pt solid #C7C7CC; }

/* ================= TOPIC & SUBTOPIC HEADERS (NO BOXES) ================= */
.topic-section {
  margin-top: 22pt;
  position: relative;
}
.topic-section:first-of-type { margin-top: 0; }

.topic-head {
  position: relative;
  border-top: 1.8pt solid var(--rule-dark);
  padding-top: 10pt;
  padding-bottom: 10pt;
  margin-bottom: 6pt;
  break-inside: avoid;
  page-break-inside: avoid;
  break-after: avoid;
  page-break-after: avoid;
}

.topic-kicker {
  font-size: 7pt;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  margin-bottom: 3pt;
}

.topic-title {
  font-size: 21pt;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.08;
  color: var(--ink);
}

.sub-section {
  margin-top: 11pt;
  margin-bottom: 4pt;
  position: relative;
}

.sub-head {
  position: relative;
  display: flex;
  align-items: baseline;
  gap: 6pt;
  padding-bottom: 4pt;
  border-bottom: 0.85pt solid var(--ink);
  break-inside: avoid;
  page-break-inside: avoid;
  break-after: avoid;
  page-break-after: avoid;
}

.sub-num {
  font-size: 8.2pt;
  font-weight: 700;
  flex-shrink: 0;
}

.sub-title {
  font-size: 9.8pt;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--ink);
  flex: 1;
}

.sub-cnt {
  font-size: 7.4pt;
  font-weight: 500;
  color: var(--ink-3);
}

/* ================= PURE TYPOGRAPHIC QUESTION ENTRIES ================= */
.q-item {
  position: relative;
  padding: 8pt 0 7.6pt 0;
  border-bottom: 0.5pt solid var(--rule);
  break-inside: avoid;
  page-break-inside: avoid;
}

.q-top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12pt;
}

.q-title-group {
  display: flex;
  align-items: baseline;
  gap: 7pt;
  min-width: 0;
  flex: 1;
}

.q-idx {
  font-size: 8pt;
  font-weight: 500;
  color: var(--ink-4);
  width: 19pt;
  flex-shrink: 0;
}

/* HIGHLIGHTED, PROMINENT, HIGH-CONTRAST QUESTION TITLE */
.q-title {
  font-size: 11pt;
  font-weight: 700;
  letter-spacing: -0.018em;
  line-height: 1.24;
  color: #09090B;
}

.q-diff {
  display: inline-flex;
  align-items: center;
  gap: 4pt;
  font-size: 6.7pt;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  flex-shrink: 0;
}

.q-diff-dot {
  display: inline-block;
  width: 4pt;
  height: 4pt;
  border-radius: 50%;
}

/* Quiet single-line link + metadata row */
.q-bottom {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12pt;
  margin-top: 3.5pt;
  padding-left: 26pt;
}

.q-links {
  display: flex;
  align-items: baseline;
  gap: 0;
  white-space: nowrap;
}

.q-link {
  font-size: 7.7pt;
  font-weight: 600;
  color: #1D4ED8;
  border-bottom: 0.5pt solid #BFDBFE;
  padding-bottom: 0.3pt;
}
.arrow {
  font-size: 6.8pt;
  font-weight: 400;
  color: #60A5FA;
}
.dot-sep {
  margin: 0 6pt;
  color: #D4D4D8;
  font-size: 8pt;
}

.q-meta {
  font-size: 7.2pt;
  color: var(--ink-3);
  text-align: right;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Asked-at company logos line (strictly logos only, Topics 03–20) */
.q-companies {
  display: flex;
  align-items: center;
  gap: 9pt;
  margin-top: 5.5pt;
  padding-left: 26pt;
}

.comp-lbl {
  font-size: 6.3pt;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-4);
  flex-shrink: 0;
}

.comp-logos {
  display: flex;
  align-items: center;
  gap: 12pt;
}

.logo-mark {
  display: inline-flex;
  align-items: center;
}

@media print {
  * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
}
</style>
</head>
<body>

  <!-- PAGE 1: MINIMAL SWISS COVER -->
  <section class="cover">
    <div class="cover-accent-line">
      ${topics.slice(0, 8).map((t) => `<span style="background:${t.accent}"></span>`).join("")}
    </div>

    <!-- Subtle geometric algorithm graph watermark -->
    <svg class="cover-motif" viewBox="0 0 360 360" fill="none" aria-hidden="true">
      <g stroke="#E4E4E7" stroke-width="1">
        <line x1="180" y1="40" x2="100" y2="115"/>
        <line x1="180" y1="40" x2="260" y2="115"/>
        <line x1="100" y1="115" x2="55" y2="195"/>
        <line x1="100" y1="115" x2="145" y2="195"/>
        <line x1="260" y1="115" x2="215" y2="195"/>
        <line x1="260" y1="115" x2="305" y2="195"/>
        <line x1="145" y1="195" x2="215" y2="195" stroke-dasharray="3 4"/>
        <line x1="55" y1="195" x2="90" y2="275"/>
        <line x1="145" y1="195" x2="180" y2="275"/>
        <line x1="215" y1="195" x2="180" y2="275"/>
        <line x1="305" y1="195" x2="270" y2="275"/>
        <line x1="90" y1="275" x2="180" y2="275" stroke-dasharray="3 4"/>
        <circle cx="180" cy="40" r="34" stroke="#EFEFF2"/>
        <circle cx="180" cy="180" r="145" stroke="#F4F4F5"/>
      </g>
      <g fill="#FFFFFF" stroke="#D4D4D8" stroke-width="1.2">
        <circle cx="180" cy="40" r="5"/>
        <circle cx="100" cy="115" r="4.5"/>
        <circle cx="260" cy="115" r="4.5"/>
        <circle cx="55" cy="195" r="4"/>
        <circle cx="145" cy="195" r="4.5"/>
        <circle cx="215" cy="195" r="4.5"/>
        <circle cx="305" cy="195" r="4"/>
        <circle cx="90" cy="275" r="3.5"/>
        <circle cx="180" cy="275" r="5"/>
        <circle cx="270" cy="275" r="3.5"/>
      </g>
      <circle cx="180" cy="40" r="2" fill="#3D5A80"/>
      <circle cx="180" cy="275" r="2" fill="#3B6E5C"/>
      <circle cx="260" cy="115" r="1.8" fill="#6E4B62"/>
    </svg>

    <div class="cover-top">
      <span>Data Structures &amp; Algorithms · Reference Index</span>
      <span class="tabular">${esc(todayFormatted)}</span>
    </div>

    <div class="cover-main">
      <div class="cover-edition">Complete Topic-Wise Edition</div>
      <h1 class="cover-title">Striver’s A2Z<br/>DSA Sheet</h1>
      <p class="cover-sub">
        All 495 problems in official order — with direct practice links prioritized across LeetCode, GeeksforGeeks, and takeUforward, and verified interview company logos from Arrays onward.
      </p>
    </div>

    <div>
      <div class="cover-stats tabular">
        <div>
          <div class="cs-val">${questions.length}</div>
          <div class="cs-lbl">Questions</div>
        </div>
        <div>
          <div class="cs-val">${topics.length}</div>
          <div class="cs-lbl">Topics</div>
        </div>
        <div>
          <div class="cs-val">${totalSubtopics}</div>
          <div class="cs-lbl">Subtopics</div>
        </div>
        <div>
          <div class="cs-val">271</div>
          <div class="cs-lbl">Company-Tagged</div>
        </div>
      </div>

      <div class="cover-credit">
        <span>Curriculum by <strong>Striver / takeUforward</strong> — <a href="https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet">takeuforward.org/prep-hub/strivers-a2z-dsa-sheet</a></span>
        <span>${totalDiff.Easy} Easy · ${totalDiff.Medium} Medium · ${totalDiff.Hard} Hard · ${totalDiff.Concept} Concept</span>
      </div>
    </div>
  </section>

  <!-- PAGE 2: CLEAN CONTENTS + LOGO GALLERY -->
  <section class="toc-page" id="toc">
    <div>
      <div class="toc-header">
        ${mk("toc")}
        <div>
          <h1 class="toc-title">Contents</h1>
          <p class="toc-sub">Select any topic to jump directly. Use your reader’s bookmark sidebar for every subtopic.</p>
        </div>
        <span class="toc-pp tabular">${anchors._totalPages || "45"} pages</span>
      </div>
      <div class="toc-list">${tocItems}</div>
    </div>

    <div class="logo-key">
      <div class="logo-key-title">Company Logo Key · Topics 03–20 · Public LeetCode Frequency Data</div>
      <div class="logo-key-grid">${logoKeyHtml}</div>
    </div>
  </section>

  <!-- PAGES 3..N: CLEAN EDITORIAL QUESTION LIST -->
  ${topicsHtml}

  <!-- CLOSING COLOPHON -->
  <footer class="colophon">
    <div>
      <div class="colophon-title">Colophon &amp; Attribution</div>
      Curriculum curated by <strong>Striver (Raj Vikramaditya) / takeUforward</strong> at
      <a href="https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet">takeuforward.org/prep-hub/strivers-a2z-dsa-sheet</a>.
      Link priority strictly follows <strong>LeetCode → GeeksforGeeks → takeUforward</strong> (maximum two direct links per question; no problem statements or editorials are reproduced).
    </div>
    <div>
      <div class="colophon-title">Data &amp; Typography</div>
      Typeset in embedded <strong>Inter</strong> on A4 editorial margins. Company tags reflect public crowd-sourced LeetCode frequency snapshots across 20 major tech firms (matched on exact problem slugs from Topic 03 onward). Edition generated ${esc(todayFormatted)}.
    </div>
  </footer>

</body>
</html>`;
}

function buildOverlayHtml(analysis) {
  const { totalPages, pageHeaders } = analysis;
  const pages = [];
  for (let p = 1; p <= totalPages; p++) {
    const h = pageHeaders[String(p)];
    if (h && h.show) {
      pages.push(`
      <div class="ov-page">
        <div class="ov-header">
          <span class="ov-left">${esc(h.topic)}</span>
          <span class="ov-right">${esc(h.subtopic)}</span>
        </div>
      </div>`);
    } else {
      pages.push(`<div class="ov-page"></div>`);
    }
  }
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
${FONT_CSS}
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { font-family: 'Inter', sans-serif; background: transparent; width: 210mm; }
.ov-page { width: 210mm; height: 297mm; position: relative; page-break-after: always; background: transparent; }
.ov-page:last-child { page-break-after: auto; }
.ov-header {
  position: absolute;
  top: 8.5mm;
  left: 17mm;
  right: 17mm;
  height: 5.5mm;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 0.45pt solid #E4E4E7;
  padding-bottom: 1.5mm;
}
.ov-left { font-size: 6.9pt; font-weight: 600; color: #52525B; letter-spacing: 0.01em; }
.ov-right { font-size: 6.8pt; color: #A1A1AA; max-width: 105mm; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
</head>
<body>${pages.join("")}</body>
</html>`;
}

async function main() {
  const outName = "Strivers-A2Z-DSA-Workbook.pdf";
  const outPdf = path.join(__dirname, outName);
  const metaJson = "/tmp/a2z_topics_meta.json";
  const pass1Pdf = "/tmp/a2z_pass1.pdf";
  const analysisJson = "/tmp/a2z_analysis.json";
  const pass2Pdf = "/tmp/a2z_pass2.pdf";
  const overlayPdf = "/tmp/a2z_overlay.pdf";

  fs.writeFileSync(
    metaJson,
    JSON.stringify(
      topics.map((t) => ({
        topicNumber: t.topicNumber,
        topic: t.topic,
        shortTitle: t.shortTitle,
        accent: t.accent,
        total: t.total,
        subtopics: t.subtopics.map((s) => ({
          subtopicOrder: s.subtopicOrder,
          subtopic: s.subtopic,
          count: s.count,
        })),
      })),
      null,
      2
    )
  );

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    args: ["--no-sandbox", "--disable-gpu"],
  });

  try {
    const page = await browser.newPage();

    // Force clean starts for the 3 topics that previously sat with only 1 lonely item at page bottom
    const forceTopics = new Set(["topic-8", "topic-9", "topic-19"]);
    const forceSubs = new Set();
    let analysis = null;

    for (let iter = 1; iter <= 3; iter++) {
      console.log(`Pass 1.${iter}: Measuring pagination & checking stranded headers...`);
      const html1 = buildHtml({}, true, forceTopics, forceSubs);
      await page.setContent(html1, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.pdf({
        path: pass1Pdf,
        format: "A4",
        preferCSSPageSize: true,
        printBackground: true,
      });

      execFileSync(
        "uv",
        [
          "run",
          "--with",
          "pypdf",
          "python3",
          path.join(__dirname, "postprocess_pdf.py"),
          "analyze",
          pass1Pdf,
          analysisJson,
          metaJson,
        ],
        { stdio: "inherit" }
      );

      analysis = JSON.parse(fs.readFileSync(analysisJson, "utf-8"));
      const newT = (analysis.strandedTopics || []).filter((x) => !forceTopics.has(x));
      const newS = (analysis.strandedSubtopics || []).filter((x) => !forceSubs.has(x));
      if (newT.length === 0 && newS.length === 0) break;
      for (const x of newT) forceTopics.add(x);
      for (const x of newS) forceSubs.add(x);
      console.log("Adding clean breaks for stranded:", { topics: newT, subs: newS });
    }

    console.log(`Pass 2: Rendering clean ${analysis.totalPages}-page editorial PDF...`);
    const html2 = buildHtml(
      { ...analysis.anchors, _totalPages: analysis.totalPages },
      false,
      forceTopics,
      forceSubs
    );
    await page.setContent(html2, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({
      path: pass2Pdf,
      format: "A4",
      preferCSSPageSize: true,
      printBackground: true,
    });

    console.log("Pass 2b: Rendering quiet running headers...");
    const overlayHtml = buildOverlayHtml(analysis);
    await page.setContent(overlayHtml, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({
      path: overlayPdf,
      format: "A4",
      preferCSSPageSize: true,
      printBackground: true,
      omitBackground: true,
    });
  } finally {
    await browser.close();
  }

  execFileSync(
    "uv",
    [
      "run",
      "--with",
      "pypdf",
      "python3",
      path.join(__dirname, "postprocess_pdf.py"),
      "finalize",
      pass2Pdf,
      overlayPdf,
      analysisJson,
      metaJson,
      outPdf,
    ],
    { stdio: "inherit" }
  );

  const tmpOpt = "/tmp/a2z_editorial_opt.pdf";
  execFileSync(
    "qpdf",
    ["--object-streams=generate", "--compress-streams=y", "--stream-data=compress", outPdf, tmpOpt],
    { stdio: "inherit" }
  );
  fs.copyFileSync(tmpOpt, outPdf);
  fs.copyFileSync(outPdf, path.join(ROOT, outName));

  const stat = fs.statSync(outPdf);
  console.log(`Done! ${outPdf} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
