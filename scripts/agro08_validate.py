"""Valide les sélections réellement rejouées et leur enveloppe UTF-8."""
import json
from pathlib import Path
import sys

from jsonschema import Draft202012Validator, FormatChecker

ROOT = Path(__file__).resolve().parents[1]
SCHEMA = ROOT / "contracts/jsonschema/agronomic-selection-2.schema.json"
DEFAULT = ROOT / "docs/codex/AGRO-08/evidence/qualification.json"


def main() -> None:
    schema = json.loads(SCHEMA.read_text())
    Draft202012Validator.check_schema(schema)
    validator = Draft202012Validator(schema, format_checker=FormatChecker())
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT
    reports = json.loads(source.read_text())["reports"]
    for report in reports:
        selection = report["selection"]
        validator.validate(selection)
        size = len(json.dumps(selection, ensure_ascii=False, separators=(",", ":")).encode())
        assert size == report["selectionBytes"] <= 4096
        fact_ids = {fact["id"] for fact in report["briefingFacts"]}
        for entry in selection["situations"]:
            assert entry["weatherFactId"] in fact_ids
            assert entry["matchedPra"] <= entry["weatherEvaluablePra"]
        assert len(report["counts"]) == 2
        for production in report["counts"]:
            assert sum(production["counts"].values()) == 713
    print(f"{len(reports)} sélections conformes au schéma et au budget.")


if __name__ == "__main__":
    main()
