"""Rejoue des preuves publiques archivées, en lecture seule."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import sys
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://agriclimax.vercel.app"
RUN = "2026-11-27T18:00:00Z"
DAY = "2026-11-28"
SAMPLE = {
    "28342": "Beauce",
    "71187": "Charollais",
    "33128": "Côtes du Bordelais",
    "29102": "Crozon",
    "06249": "Littoral niçois",
    "06250": "Alpes niçoises",
    "73229": "Maurienne",
    "2A258": "Littoral corse",
    "2B260": "Montagne corse",
}


def read(endpoint: str, **query: str) -> tuple[dict, dict]:
    url = f"{ORIGIN}{endpoint}?{urlencode(query)}"
    try:
        with urlopen(url, timeout=45) as response:
            raw = response.read()
            return json.loads(raw), {
                "url": url,
                "status": response.status,
                "bytes": len(raw),
                "sha256": sha256(raw).hexdigest(),
            }
    except HTTPError as exc:
        if exc.code != 404:
            raise
        return {}, {"url": url, "status": 404}


def edition(day: str) -> dict:
    data, receipt = read("/api/journal/edition", date=day)
    assert data["date"] == day
    briefing = data["briefing"]
    return {
        **receipt,
        "date": day,
        "id": data["edition_id"],
        "content_sha256": data["content_sha256"],
        "validity": briefing["validity"],
        "facts": [fact for fact in briefing["national"]["facts"] if
                  "phenomene=frost" in fact["href"] or "phenomene=dry" in fact["href"]],
        "reanalysis": [{
            key: row[key] for key in (
                "indicator", "rule_version", "period", "unit", "maximum", "evaluable_pra",
                "total_pra", "provenance", "data_freshness", "quality_flags", "territories",
            )
        } for row in briefing["agro_field"]],
    }


def forecast(code: str) -> dict:
    data, receipt = read(
        "/api/operational", experimental="weather", run=RUN,
        date=DAY, variable="temperature_min", pra=f"pra:{code}",
    )
    rows = data.get("rows", [])
    assert len(rows) <= 1
    row = rows[0] if rows else None
    if row:
        assert row["pra_id"] == f"pra:{code}" and row["valid_date"] == DAY
        assert row["nature"] == "forecast" and row["variable"] == "temperature_min"
    quality = data.get("coverage_quality", {})
    return {
        **receipt, "pra": f"pra:{code}", "label": SAMPLE[code],
        "run": data.get("run"), "row": row, "coverage_quality": quality,
    }


def main() -> None:
    with ThreadPoolExecutor(max_workers=4) as workers:
        editions = list(workers.map(edition, [f"2026-11-{day}" for day in range(25, 29)]))
        forecasts = list(workers.map(forecast, SAMPLE))
    result = {"editions": editions, "forecasts": forecasts}
    outfile = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "work/agro07/replay.json"
    outfile.parent.mkdir(parents=True, exist_ok=True)
    outfile.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
