"""Rebuild the bounded AGRO-07B corpus and its display summary (openpyxl 3.1)."""
import argparse
import csv
from datetime import date, datetime
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
from statistics import median
from urllib.request import urlopen
from zipfile import ZipFile

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]
DATAVERSE = "https://entrepot.recherche.data.gouv.fr/api/access/datafile/"
SOURCES = {
    "vers": (DATAVERSE + "168558", "4d1c43339f0e4e063f6ec19c3949dead905354dbf0e0d440932dfe3a5646b07b", "https://doi.org/10.15454/1OJHVS"),
    "fer": (DATAVERSE + "168705", "a62618ebec575d73725c287a4acea366e0475c9867a6c9aa228aabd3caf1f91e", "https://doi.org/10.15454/JFVDNX"),
    "vine": ("https://cp.copernicus.org/articles/8/1403/2012/cp-8-1403-2012-supplement.zip", "ea777c1d6b0603cc845e50c60ec535b39214740599a2e8dfab1189e9ebcc3994", "https://doi.org/10.5194/cp-8-1403-2012"),
}
CROPS = {
    ("Triticum", "aestivum"): "wheat",
    ("Brassica", "napus"): "oilseed-rape",
    ("Hordeum", "vulgare"): "barley",
    ("Zea", "mays"): "maize",
    ("Helianthus", "annuus"): "sunflower",
}
FIELDS = (
    "production", "campaign", "date", "stage", "scale", "zone", "spatial_support",
    "kind", "sample_size", "variety", "sowing_date", "device", "treatment",
    "value", "unit", "source", "source_row", "license", "confidence", "limits", "acquired",
)
ACQUIRED = "2026-11-28"


def load(key, cache):
    url, digest, _ = SOURCES[key]
    path = cache / (key + (".zip" if key == "vine" else ".xlsx"))
    if not path.exists():
        with urlopen(url, timeout=30) as response:
            data = response.read(1_000_001)
        if len(data) > 1_000_000 or sha256(data).hexdigest() != digest:
            raise ValueError(f"Unexpected download for {url}")
        path.write_bytes(data)
    data = path.read_bytes()
    if sha256(data).hexdigest() != digest:
        raise ValueError(f"Unexpected SHA-256 for {path}")
    if key == "vine":
        with ZipFile(BytesIO(data)) as archive:
            data = archive.read("Supplement.xlsx")
    return load_workbook(BytesIO(data), read_only=True, data_only=True)


def phetec(workbook, key):
    data = [
        (number, row) for number, row in enumerate(workbook["Données"].values, 1)
        if isinstance(row[0], datetime)
    ]
    sowings = {}
    for _, row in data:
        if row[8] == 0:
            identity = (row[1], row[5].strip(), row[6], row[7], row[12])
            sowings.setdefault(identity, []).append(row[0].date())
    for number, row in data:
        when = row[0].date()
        genus, species = row[5].strip(), row[6]
        crop = CROPS[genus, species]
        if row[21] != "LO 2.0" or not isinstance(row[8], int):
            raise ValueError(f"Unexpected PHETEC row {number}")
        identity = (row[1], genus, species, row[7], row[12])
        candidates = [
            item for item in sowings.get(identity, [])
            if 0 <= (when - item).days <= 365
        ]
        sowing = candidates[0] if len(candidates) == 1 else None
        campaign = None
        if sowing:
            campaign = sowing.year + int(crop in {"wheat", "oilseed-rape", "barley"} and sowing.month >= 8)
        yield dict(
            production=crop, campaign=campaign, date=when.isoformat(),
            stage=f"{row[8]:02d}", scale=row[9], zone=row[1], spatial_support="site et dispositif source",
            kind="relevé de dispositif, agrégation inconnue", sample_size=row[48],
            variety=row[7], sowing_date=sowing.isoformat() if sowing else None,
            device=row[12], treatment=row[13], source=SOURCES[key][2], source_row=f"Données!{number}",
            license="etalab-2.0", confidence="date et stade consignés",
            limits="Effectif et protocole de franchissement inconnus. Campagne et semis appariés sous condition.",
            acquired=ACQUIRED,
        )


def vendanges(workbook):
    sheet = workbook["S2. GHD-RCS"]
    areas = {"Als": "Alsace", "Bor": "Bordeaux", "Bur": "Bourgogne", "Lan": "Languedoc"}
    abbreviations = next(sheet.iter_rows(min_row=3, max_row=3, values_only=True))
    for number, row in enumerate(sheet.iter_rows(min_row=4, values_only=True), 4):
        if not isinstance(row[0], int) or not 2002 <= row[0] <= 2006:
            continue
        for code, area in areas.items():
            column = abbreviations.index(code)
            value = row[column]
            if not isinstance(value, (int, float)):
                continue
            yield dict(
                production="vine", campaign=row[0], stage="Vendanges", scale="GHD-RCS",
                zone=area, spatial_support="série composite de bassin", kind="statistique régionale",
                value=value, unit="jours après le 31 août", source=SOURCES["vine"][2],
                source_row=f"S2. GHD-RCS!L{number}C{column + 1}", license="CC-BY-3.0",
                confidence="valeur composite publiée",
                limits="Indice ajusté, valeurs fractionnaires possibles. Date individuelle, effectif et cépage inconnus.",
                acquired=ACQUIRED,
            )


def summarize(rows):
    specs = {
        ("wheat", "55"): ("wheat", "Mi-épiaison · BBCH 55"),
        ("oilseed-rape", "65"): ("oilseed-rape", "Pleine floraison · BBCH 65"),
        ("barley", "55"): ("winter-barley", "Mi-épiaison · BBCH 55"),
        ("maize", "09"): ("grain-maize", "Levée du maïs · BBCH 09 · débouché inconnu"),
        ("sunflower", "00"): ("sunflower", "Semis · code source BBCH 00"),
        ("vine", "Vendanges"): ("vine", "Indice composite de vendanges"),
    }
    result = {}
    for (production, stage), (key, label) in specs.items():
        sample = [row for row in rows if (row["production"], row["stage"]) == (production, stage) and row["campaign"]]
        if production == "barley":
            sample = [row for row in sample if row["sowing_date"] and int(row["sowing_date"][5:7]) >= 8]
        sections = []
        for zone in sorted({row["zone"] for row in sample}):
            records = [row for row in sample if row["zone"] == zone]
            years = sorted({row["campaign"] for row in records})
            entries = []
            for year in years:
                subset = [row for row in records if row["campaign"] == year]
                if production == "vine":
                    display = f'{subset[0]["value"]:.1f}'
                else:
                    dates = sorted({row["date"] for row in subset})
                    display = " au ".join([dates[0], dates[-1]] if len(dates) > 1 else dates)
                entries.append({"year": year, "display": display, "count": len(subset)})
            if production == "vine":
                values = [row["value"] for row in records]
                interval = f"{min(values):.1f} à {max(values):.1f} j après le 31 août"
                center = f"{median(values):.1f} j après le 31 août"
            else:
                # A leap-year anchor keeps the same month/day aligned across campaigns.
                values = sorted(date.fromisoformat(row["date"]).replace(year=2000).toordinal() for row in records)
                interval = " au ".join(date.fromordinal(value).strftime("%d/%m") for value in (values[0], values[-1]))
                midpoint = median(values)
                center = " au ".join(
                    date.fromordinal(value).strftime("%d/%m")
                    for value in sorted({int(midpoint), int(midpoint + 0.5)})
                )
            sections.append(dict(zone=zone, label=label, interval=interval, median=center,
                                 entries=entries, source=records[0]["source"]))
        result[key] = sections
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path, help="Directory for the three source files")
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    rows = [
        *phetec(load("vers", args.cache), "vers"),
        *phetec(load("fer", args.cache), "fer"),
        *vendanges(load("vine", args.cache)),
    ]
    with (ROOT / "docs/codex/AGRO-07/evidence/observations.csv").open("w", newline="", encoding="utf-8") as output:
        writer = csv.DictWriter(output, fieldnames=FIELDS, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    (ROOT / "apps/web/features/seasonality/history.json").write_text(
        json.dumps(summarize(rows), ensure_ascii=False, indent=2) + "\n", encoding="utf-8",
    )


if __name__ == "__main__":
    main()
