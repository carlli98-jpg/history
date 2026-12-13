#!/usr/bin/env python3
"""
Clean and repair figures-index.json anomalies while preserving exact JSON schema.

Usage:
  1. Preview what will be fixed without modifying files:
     python3 scripts/fix_figures_index.py public/data/history --dry-run

  2. Apply fixes in place (creates a .bak backup of figures-index.json first):
     python3 scripts/fix_figures_index.py public/data/history
"""

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

ERA_BOUNDS = {
    "p1": (-20000, -771),
    "p2": (-770, -221),
    "p3": (-221, 220),
    "p4": (220, 907),
    "p5": (907, 1368),
    "p6": (1368, 1644),
    "p7": (1644, 1912),
    "p8": (1911, 1949),
    "p9": (1937, 1976),
    "p10": (1978, 2008),
    "p11": (2008, 2026),
}

# Match non-person titles ONLY outside parenthetical disambiguations like "Lu Zhi (Han dynasty)"
NON_PERSON_RE = re.compile(
    r"\b(history of|dynasty|empire|kingdom|republic|war|battle|treaty|revolution|movement|culture|period|era)\b",
    re.IGNORECASE,
)


def strip_parens(text: str) -> str:
    """Remove parenthetical disambiguations such as '(Han dynasty)' before non-person checks."""
    return re.sub(r"\s*\([^)]*\)", "", text or "").strip()


def is_non_person_label(text: str) -> bool:
    base = strip_parens(text)
    return bool(base and NON_PERSON_RE.search(base))


def main():
    parser = argparse.ArgumentParser(description="Fix anomalies in figures-index.json")
    parser.add_argument("data_dir", type=Path, help="Path to public/data/history")
    parser.add_argument("--dry-run", action="store_true", help="Print stats without saving changes")
    args = parser.parse_args()

    fig_path = args.data_dir / "figures-index.json"
    if not fig_path.exists():
        print(f"Error: {fig_path} not found")
        sys.exit(1)

    with fig_path.open("r", encoding="utf-8") as f:
        data = json.load(f)

    # Build entry lookup map from all slices so we can verify era & appearance years
    entry_lookup = {}
    for p in args.data_dir.glob("*.json"):
        if p.name.startswith(("p", "dd-")):
            with p.open("r", encoding="utf-8") as sf:
                sdata = json.load(sf)
            for e in sdata.get("entries", []):
                if e.get("id"):
                    entry_lookup[e["id"]] = e

    figures = data.get("figures", [])
    stats = {
        "total_scanned": len(figures),
        "fixed_lifespan_order": 0,
        "cleared_wide_span_years": 0,
        "fixed_non_person_en_label": 0,
        "pruned_out_of_era_ids": 0,
        "recomputed_first_last_year": 0,
    }

    for fig in figures:
        label = fig.get("label") or {}
        label_zh = (label.get("zh") or "").strip()
        label_en = (label.get("en") or "").strip()
        wiki = fig.get("wiki") or {}

        birth = fig.get("birthYear")
        death = fig.get("deathYear")

        # 1. If birthYear and deathYear are swapped (death < birth), swap them
        if isinstance(birth, int) and isinstance(death, int) and death < birth:
            fig["birthYear"], fig["deathYear"] = death, birth
            birth, death = fig["birthYear"], fig["deathYear"]
            stats["fixed_lifespan_order"] += 1

        # 2. If lifespan is > 120 years, it's likely a merged entity or bad parse -> clear invalid birth/death
        if isinstance(birth, int) and isinstance(death, int) and (death - birth > 120):
            fig["birthYear"] = None
            fig["deathYear"] = None
            birth, death = None, None
            stats["cleared_wide_span_years"] += 1

        # 3. Fix non-person English labels (ignoring valid parenthetical disambiguations)
        if is_non_person_label(label_en):
            en_slug = (wiki.get("en") or "").replace("_", " ").strip()
            if en_slug and not is_non_person_label(en_slug):
                label["en"] = en_slug
            else:
                label["en"] = label_zh
            fig["label"] = label
            stats["fixed_non_person_en_label"] += 1

        # 4. Prune eraIds where the figure's deathYear is > 50 years before the era started,
        #    or birthYear is after the era ended (unless an appearance in that era explicitly matches)
        era_ids = list(fig.get("eraIds") or [])
        appearances = list(fig.get("appearances") or [])
        app_by_era = {}
        for app in appearances:
            eid = app.get("entryId")
            er = entry_lookup.get(eid)
            e_id = er.get("eraId") if er and er.get("eraId") else app.get("sliceId")
            if e_id:
                app_by_era.setdefault(e_id, []).append(app)

        clean_era_ids = []
        for eid in era_ids:
            bounds = ERA_BOUNDS.get(eid)
            if not bounds:
                clean_era_ids.append(eid)
                continue
            start_y, end_y = bounds
            era_apps = app_by_era.get(eid, [])
            has_matching_app_year = False
            for a in era_apps:
                ay = a.get("sortYear")
                if isinstance(ay, int) and (start_y - 30) <= ay <= (end_y + 30):
                    has_matching_app_year = True
                    break

            if isinstance(death, int) and death < start_y - 50 and not has_matching_app_year:
                stats["pruned_out_of_era_ids"] += 1
                continue
            if isinstance(birth, int) and birth > end_y and not has_matching_app_year:
                stats["pruned_out_of_era_ids"] += 1
                continue
            clean_era_ids.append(eid)

        if clean_era_ids != era_ids:
            fig["eraIds"] = clean_era_ids

        # 5. Recompute firstYear / lastYear from remaining appearances if span is > 150 years
        first_y = fig.get("firstYear")
        last_y = fig.get("lastYear")
        if isinstance(first_y, int) and isinstance(last_y, int) and (last_y - first_y > 150):
            valid_years = [
                a["sortYear"]
                for a in appearances
                if isinstance(a.get("sortYear"), int)
                and (a.get("sliceId") in clean_era_ids or not clean_era_ids)
            ]
            if valid_years:
                fig["firstYear"] = min(valid_years)
                fig["lastYear"] = max(valid_years)
                stats["recomputed_first_last_year"] += 1

    print("=== Figures Index Fix Summary ===")
    for k, v in stats.items():
        print(f"  {k}: {v}")

    if args.dry_run:
        print("Dry run complete; no files written.")
        return

    backup_path = fig_path.with_suffix(".json.bak")
    shutil.copy2(fig_path, backup_path)
    with fig_path.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"Backup saved to: {backup_path}")
    print(f"Updated file saved to: {fig_path}")


if __name__ == "__main__":
    main()
