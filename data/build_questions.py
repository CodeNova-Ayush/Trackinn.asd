#!/usr/bin/env python3
"""
Normalize community Striver A2Z JSON datasets into a single canonical questions.json.

Inputs (local JSON files, never scrapes takeuforward.org):
  - eminence_sheet.json : E-m-i-n-e-n-c-e/a2z-tracker/web/src/data/sheet.json (495 items, 20 steps)
  - geckguy_data.json   : geckguy/striver-a2z-sheet/site/data.json (optional, for platform difficulties)

Outputs:
  - questions.json
  - data/source_meta.json
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any


def slugify(text: str) -> str:
    s = text.lower().strip()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-") or "item"


def extract_lc_slug(url: str) -> str | None:
    if not url:
        return None
    m = re.search(r"leetcode\.com/problems/([^/?#]+)", url)
    return m.group(1).lower() if m else None


def clean_url(url: str | None) -> str | None:
    if not url or not isinstance(url, str):
        return None
    u = url.strip()
    return u if u.startswith(("http://", "https://")) else None


def main() -> None:
    parser = argparse.ArgumentParser(description="Build canonical questions.json")
    parser.add_argument("--eminence", default="/tmp/eminence.json", help="Path to eminence sheet.json")
    parser.add_argument("--geckguy", default="/tmp/geckguy.json", help="Path to geckguy data.json (optional)")
    parser.add_argument("--out", default="questions.json", help="Output questions.json path")
    parser.add_argument("--meta", default="data/source_meta.json", help="Output metadata JSON path")
    args = parser.parse_args()

    em_path = Path(args.eminence)
    em_data = json.loads(em_path.read_text(encoding="utf-8"))
    steps: list[str] = em_data["steps"]
    raw_items: list[dict[str, Any]] = em_data["items"]

    # Optional cross-reference for real platform difficulty (LeetCode / GfG / Codolio)
    gk_by_lc: dict[str, dict[str, Any]] = {}
    gk_by_title: dict[str, dict[str, Any]] = {}
    gk_path = Path(args.geckguy)
    if gk_path.exists():
        gk_data = json.loads(gk_path.read_text(encoding="utf-8"))
        for p in gk_data.get("problems", []):
            lc_slug = (p.get("lcSlug") or "").lower().strip()
            if lc_slug:
                gk_by_lc[lc_slug] = p
            tkey = re.sub(r"[^a-z0-9]+", "", (p.get("title") or "").lower())
            if tkey and tkey not in gk_by_title:
                gk_by_title[tkey] = p

    # Build normalized items preserving exact Topic > Subtopic > Question order
    questions: list[dict[str, Any]] = []
    seen_ids: set[str] = set()
    subtopic_order_map: dict[tuple[int, str], int] = {}
    topic_counts: Counter[int] = Counter()
    diff_source_counts: Counter[str] = Counter()
    diff_counts: Counter[str] = Counter()
    duplicate_source_ids: list[dict[str, Any]] = []
    source_id_seen: dict[int, int] = defaultdict(int)

    for idx, it in enumerate(raw_items, start=1):
        step_num = int(it["step"])
        topic_name = steps[step_num - 1].strip()
        subtopic_name = (it.get("sub") or "General").strip()
        title = (it.get("title") or "").strip()
        kind = (it.get("kind") or "practice").strip().lower()
        src_id = int(it["id"])

        key_sub = (step_num, subtopic_name)
        if key_sub not in subtopic_order_map:
            subtopic_order_map[key_sub] = sum(1 for (sn, _) in subtopic_order_map if sn == step_num) + 1
        sub_order = subtopic_order_map[key_sub]

        topic_counts[step_num] += 1
        topic_q_order = topic_counts[step_num]

        # Stable unique ID: handle duplicate source IDs deterministically
        source_id_seen[src_id] += 1
        if source_id_seen[src_id] > 1:
            duplicate_source_ids.append(
                {"sourceId": src_id, "step": step_num, "topic": topic_name, "subtopic": subtopic_name, "title": title}
            )
            stable_id = f"a2z-s{step_num:02d}-{src_id}-{slugify(subtopic_name)[:16]}"
        else:
            stable_id = f"a2z-s{step_num:02d}-{src_id}"

        if stable_id in seen_ids:
            stable_id = f"{stable_id}-{topic_q_order}"
        seen_ids.add(stable_id)

        lc_url = clean_url(it.get("lc"))
        gfg_url = clean_url(it.get("gfg"))
        tuf_url = clean_url(it.get("tuf"))
        article_url = clean_url(it.get("article"))
        video_url = clean_url(it.get("yt"))

        # Preferred practice link: LeetCode > GeeksforGeeks > takeUforward
        if lc_url:
            practice_link = lc_url
            practice_platform = "LeetCode"
        elif gfg_url:
            practice_link = gfg_url
            practice_platform = "GeeksforGeeks"
        else:
            practice_link = tuf_url
            practice_platform = "takeUforward"

        # Difficulty resolution: real platform difficulty from geckguy if available,
        # else fall back to eminence's mapped TUF tier label (Easy/Medium/Hard).
        lc_slug = extract_lc_slug(lc_url or "")
        matched_gk = gk_by_lc.get(lc_slug) if lc_slug else None
        if not matched_gk:
            tkey = re.sub(r"[^a-z0-9]+", "", title.lower())
            matched_gk = gk_by_title.get(tkey)

        gk_diff = (matched_gk.get("difficulty") or "").strip().capitalize() if matched_gk else ""
        gk_src = (matched_gk.get("difficultySource") or "").strip().lower() if matched_gk else ""
        em_diff = (it.get("diff") or "").strip().capitalize()

        if kind == "learning":
            difficulty = "Concept"
            difficulty_source = "learning-item"
        elif gk_diff in {"Easy", "Medium", "Hard"}:
            difficulty = gk_diff
            difficulty_source = gk_src or "platform"
        elif em_diff in {"Easy", "Medium", "Hard"}:
            difficulty = em_diff
            difficulty_source = "tuf-tier"
        else:
            difficulty = "Unrated"
            difficulty_source = "none"

        diff_counts[difficulty] += 1
        diff_source_counts[difficulty_source] += 1

        # Alternate practice links (preserved cleanly without inventing anything)
        alt_practice_links: dict[str, str] = {}
        if lc_url:
            alt_practice_links["leetcode"] = lc_url
        if gfg_url:
            alt_practice_links["gfg"] = gfg_url
        if tuf_url:
            alt_practice_links["tuf"] = tuf_url

        tags = [str(x).strip() for x in (it.get("tags") or []) if str(x).strip()]
        patterns = [str(x).strip() for x in (it.get("patterns") or []) if str(x).strip()]
        duration = (it.get("dur") or "").strip() or None

        questions.append(
            {
                "id": stable_id,
                "sourceId": src_id,
                "order": idx,
                "topicNumber": step_num,
                "topic": topic_name,
                "subtopicOrder": sub_order,
                "subtopic": subtopic_name,
                "topicQuestionOrder": topic_q_order,
                "title": title,
                "kind": kind,
                "difficulty": difficulty,
                "difficultySource": difficulty_source,
                "duration": duration,
                "tags": tags,
                "patterns": patterns,
                "practiceLink": practice_link,
                "practicePlatform": practice_platform,
                "articleLink": article_url,
                "videoLink": video_url,
                "links": alt_practice_links,
            }
        )

    assert len(questions) == len(seen_ids), "IDs must be globally unique"

    # Write questions.json
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(questions, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    # Build summary metadata
    topic_summary = []
    for step_num, topic_name in enumerate(steps, start=1):
        t_qs = [q for q in questions if q["topicNumber"] == step_num]
        sub_names = list(dict.fromkeys(q["subtopic"] for q in t_qs))
        dc = Counter(q["difficulty"] for q in t_qs)
        topic_summary.append(
            {
                "topicNumber": step_num,
                "topic": topic_name,
                "total": len(t_qs),
                "practice": sum(1 for q in t_qs if q["kind"] == "practice"),
                "learning": sum(1 for q in t_qs if q["kind"] == "learning"),
                "subtopics": len(sub_names),
                "difficultySplit": {
                    "Easy": dc.get("Easy", 0),
                    "Medium": dc.get("Medium", 0),
                    "Hard": dc.get("Hard", 0),
                    "Concept": dc.get("Concept", 0),
                },
            }
        )

    meta = {
        "generatedAt": dt.date.today().isoformat(),
        "totalQuestions": len(questions),
        "totalPractice": sum(1 for q in questions if q["kind"] == "practice"),
        "totalLearning": sum(1 for q in questions if q["kind"] == "learning"),
        "totalTopics": len(steps),
        "uniqueIds": len(seen_ids),
        "duplicateSourceIdsResolved": duplicate_source_ids,
        "difficultyCounts": dict(diff_counts),
        "difficultySources": dict(diff_source_counts),
        "linkCoverage": {
            "practiceLink": sum(1 for q in questions if q["practiceLink"]),
            "leetcode": sum(1 for q in questions if q["links"].get("leetcode")),
            "gfg": sum(1 for q in questions if q["links"].get("gfg")),
            "tuf": sum(1 for q in questions if q["links"].get("tuf")),
            "articleLink": sum(1 for q in questions if q["articleLink"]),
            "videoLink": sum(1 for q in questions if q["videoLink"]),
        },
        "sources": {
            "primaryStructure": "https://github.com/E-m-i-n-e-n-c-e/a2z-tracker (web/src/data/sheet.json)",
            "difficultyCrossCheck": "https://github.com/geckguy/striver-a2z-sheet (site/data.json — MIT code, platform difficulties from LeetCode/GfG/Codolio)",
            "sheetAttribution": "Striver's A2Z DSA Sheet by takeUforward (https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet)",
        },
        "topics": topic_summary,
    }

    meta_path = Path(args.meta)
    meta_path.parent.mkdir(parents=True, exist_ok=True)
    meta_path.write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(f"Wrote {len(questions)} questions ({len(seen_ids)} unique IDs) to {out_path}")
    print(f"Difficulty split: {dict(diff_counts)}")
    print(f"Difficulty sources: {dict(diff_source_counts)}")
    print(f"Link coverage: {meta['linkCoverage']}")
    print(f"Duplicate source IDs resolved: {len(duplicate_source_ids)}")


if __name__ == "__main__":
    main()
