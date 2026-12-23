#!/usr/bin/env python3
"""
Post-processing helper for Striver's A2Z DSA Sheet — Detailed Question Guide PDF:
  1. mode 'analyze': Extracts exact page numbers for every Topic, Subtopic, and first
                     Question Card; flags any stranded Topic/Subtopic headings; maps
                     every content page (3..N) to its active Topic + Subtopic header.
  2. mode 'finalize': Merges transparent Inter running-header overlay onto Pass-2 PDF,
                      injects hierarchical Topic -> Subtopic PDF bookmarks, compresses
                      duplicate font streams, and counts external URI vs internal links.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from pypdf import PdfReader, PdfWriter


def analyze(pdf_path: str, out_json: str, topics_meta_path: str) -> None:
    reader = PdfReader(pdf_path)
    meta = json.loads(Path(topics_meta_path).read_text(encoding="utf-8"))
    total_pages = len(reader.pages)

    anchors: dict[str, int] = {}
    page_events: dict[int, list[tuple[int, str]]] = {}

    marker_re = re.compile(r"\[\[M:([a-zA-Z0-9\-]+)\]\]")
    sub_re = re.compile(r"\[\[S:(\d+)\|([^\]]+)\]\]")

    for page_idx, page in enumerate(reader.pages, start=1):
        txt = page.extract_text() or ""
        for m in marker_re.finditer(txt):
            aid = m.group(1)
            if aid not in anchors:
                anchors[aid] = page_idx
        for sm in sub_re.finditer(txt):
            tn = int(sm.group(1))
            slabel = sm.group(2).strip()
            page_events.setdefault(page_idx, []).append((tn, slabel))

    meta_by_num = {int(t["topicNumber"]): t for t in meta}
    first_content_page = anchors.get("topic-1", 3)

    page_headers: dict[str, dict] = {}
    current_tn = int(meta[0]["topicNumber"]) if meta else 1
    current_sub = ""

    for p in range(1, total_pages + 1):
        if p < first_content_page:
            page_headers[str(p)] = {
                "show": False,
                "topic": "",
                "subtopic": "",
                "accent": "#3D5A80",
            }
            continue

        evs = page_events.get(p, [])
        if evs:
            first_tn, first_sub = evs[0]
            if not current_sub or (
                first_tn != current_tn and anchors.get(f"topic-{first_tn}") == p
            ):
                display_tn, display_sub = first_tn, first_sub
            else:
                display_tn, display_sub = current_tn, current_sub
            current_tn, current_sub = evs[-1]
        else:
            display_tn, display_sub = current_tn, current_sub

        t_info = meta_by_num.get(display_tn, {"shortTitle": "", "accent": "#3D5A80"})
        page_headers[str(p)] = {
            "show": True,
            "topic": f"{display_tn:02d}  {t_info['shortTitle']}",
            "subtopic": display_sub,
            "accent": t_info["accent"],
        }

    stranded_subs: list[str] = []
    stranded_topics: list[str] = []
    for aid, sp in sorted(anchors.items()):
        if aid.startswith("sub-"):
            qp = anchors.get("q1-" + aid[4:])
            if qp and qp > sp:
                stranded_subs.append(aid)
        elif aid.startswith("topic-"):
            tn = aid.split("-", 1)[1]
            s1_p = anchors.get(f"sub-{tn}-1")
            q1_p = anchors.get(f"q1-{tn}-1")
            if (s1_p and s1_p > sp) or (q1_p and q1_p > sp):
                stranded_topics.append(aid)

    result = {
        "totalPages": total_pages,
        "anchors": anchors,
        "pageHeaders": page_headers,
        "strandedSubtopics": stranded_subs,
        "strandedTopics": stranded_topics,
    }
    Path(out_json).write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")
    print(
        f"Analyzed {total_pages} pages, {len(anchors)} anchors, "
        f"{len(stranded_topics)} stranded topics, {len(stranded_subs)} stranded subtopics."
    )


def finalize(
    pass2_pdf: str,
    overlay_pdf: str,
    analysis_json: str,
    topics_meta_path: str,
    out_pdf: str,
) -> None:
    analysis = json.loads(Path(analysis_json).read_text(encoding="utf-8"))
    meta = json.loads(Path(topics_meta_path).read_text(encoding="utf-8"))
    anchors: dict[str, int] = analysis["anchors"]

    overlay_reader = PdfReader(overlay_pdf)
    writer = PdfWriter(clone_from=pass2_pdf)

    assert len(writer.pages) == len(overlay_reader.pages), (
        f"Page count mismatch: body={len(writer.pages)}, overlay={len(overlay_reader.pages)}"
    )

    for i in range(len(writer.pages)):
        writer.pages[i].merge_page(overlay_reader.pages[i])

    writer.add_metadata(
        {
            "/Title": "Striver’s A2Z DSA Sheet — Executive Reference Edition (495 Questions)",
            "/Author": "Curated Study Edition (Original Curriculum by takeUforward / Striver)",
            "/Subject": "495 DSA problems across 20 topics and 84 subtopics, with priority practice links (LeetCode, GeeksforGeeks, takeUforward) and verified company logos from Arrays onward.",
            "/Keywords": "DSA, Algorithms, Data Structures, Striver A2Z, LeetCode, GeeksforGeeks, Interview Prep, Reference Guide",
            "/Creator": "Playwright · HTML/CSS · Inter · pypdf",
        }
    )

    # Set clean viewer preferences so PDF readers display the document title
    from pypdf.generic import BooleanObject, DictionaryObject, NameObject
    writer._root_object[NameObject("/ViewerPreferences")] = DictionaryObject(
        {NameObject("/DisplayDocTitle"): BooleanObject(True)}
    )
    writer._root_object[NameObject("/PageLayout")] = NameObject("/SinglePage")

    def page_idx(key: str) -> int | None:
        p = anchors.get(key)
        if p and 1 <= p <= len(writer.pages):
            return p - 1
        return None

    writer.add_outline_item(title="Cover", page_number=0)
    toc_idx = page_idx("toc")
    if toc_idx is not None:
        writer.add_outline_item(title="Contents (All 20 Topics)", page_number=toc_idx)

    for t in meta:
        tn = int(t["topicNumber"])
        t_idx = page_idx(f"topic-{tn}")
        if t_idx is None:
            continue
        t_bm = writer.add_outline_item(
            title=f"{tn:02d}. {t['topic']} ({t['total']})",
            page_number=t_idx,
        )
        for sub in t["subtopics"]:
            s_idx = page_idx(f"sub-{tn}-{sub['subtopicOrder']}")
            if s_idx is not None:
                writer.add_outline_item(
                    title=f"{tn}.{sub['subtopicOrder']} {sub['subtopic']} ({sub['count']})",
                    page_number=s_idx,
                    parent=t_bm,
                )

    writer.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)

    out_path = Path(out_pdf)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with out_path.open("wb") as f:
        writer.write(f)

    total_links = 0
    uri_links = 0
    internal_links = 0
    for p in writer.pages:
        annots = p.get("/Annots")
        if not annots:
            continue
        for a_ref in annots:
            a = a_ref.get_object()
            if a.get("/Subtype") == "/Link":
                total_links += 1
                action = a.get("/A")
                if action and action.get("/S") == "/URI":
                    uri_links += 1
                else:
                    internal_links += 1

    print(
        f"Finalized {out_pdf}: {len(writer.pages)} pages, "
        f"{total_links} clickable links ({uri_links} external URLs, {internal_links} internal jumps), "
        f"full Topic→Subtopic bookmarks."
    )


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit("Usage: postprocess_pdf.py <analyze|finalize> ...")
    mode = sys.argv[1]
    if mode == "analyze":
        analyze(sys.argv[2], sys.argv[3], sys.argv[4])
    elif mode == "finalize":
        finalize(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5], sys.argv[6])
    else:
        raise SystemExit(f"Unknown mode: {mode}")


if __name__ == "__main__":
    main()
