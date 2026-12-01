#!/usr/bin/env python3
"""Summarize two private metadata snapshots for the administrative report."""

import argparse
from datetime import datetime
import json
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("previous", type=Path)
    parser.add_argument("current", type=Path)
    parser.add_argument("--usage", type=Path, help="File with confirmed provider usage and quotas")
    args = parser.parse_args()
    previous = json.loads(args.previous.read_text(encoding="utf-8-sig"))
    current = json.loads(args.current.read_text(encoding="utf-8-sig"))
    days = (datetime.fromisoformat(current["observed_at"]) -
            datetime.fromisoformat(previous["observed_at"])).total_seconds() / 86400
    if not 6 <= days <= 8:
        parser.error("Les relevés doivent être espacés de six à huit jours.")

    def levels(snapshot):
        return {
            "database_bytes": snapshot["database_bytes"],
            "storage_bytes": None if snapshot["storage"]["missing_sizes"] else snapshot["storage"]["bytes"],
            "storage_objects": snapshot["storage"]["objects"],
            "journal_indexes": snapshot["storage"]["journal_indexes"],
            "journal_bytes": None if snapshot["storage"]["missing_sizes"] else snapshot["storage"]["journal_bytes"],
        }

    growth = {}
    baseline = levels(previous)
    for name, value in levels(current).items():
        old = baseline[name]
        if value is None or old is None:
            growth[name] = None
            continue
        delta = value - old
        growth[name] = {
            "current": value,
            "observed_delta": delta,
            "estimated_delta_1d": round(delta / days),
            "estimated_delta_7d": round(delta * 7 / days),
            "estimated_level_30d": round(value + max(delta, 0) * 30 / days),
            "estimated_delta_365d": round(delta * 365 / days),
            "estimated_level_365d": round(value + max(delta, 0) * 365 / days),
        }

    quota_status = None
    if args.usage:
        quota_status = {}
        usage = json.loads(args.usage.read_text(encoding="utf-8-sig"))
        for resource, item in usage.items():
            value, quota = item["value"], item["quota"]
            if value < 0 or quota <= 0:
                parser.error(f"Valeur ou quota invalide pour {resource}")
            ratio = value / quota
            threshold = next((limit for limit in (95, 85, 70) if value * 100 >= quota * limit), None)
            quota_status[resource] = {
                **item, "ratio": ratio, "remaining": quota - value, "threshold_percent": threshold,
            }
    retention_review = None
    if "retention_review" in current:
        observed_at = datetime.fromisoformat(current["observed_at"])
        candidates = current["retention_review"]
        retention_review = {
            "status": "dependency_review_required",
            "windows_days": {
                str(window): [candidate for candidate in candidates
                              if (observed_at - datetime.fromisoformat(candidate["last_updated"])).days >= window]
                for window in (7, 14, 30)
            },
        }

    print(json.dumps({"window_days": days, "metrics": growth, "openai": current["editorial_7d"],
                      "confirmed_provider_usage": quota_status, "retention_review": retention_review},
                     ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
