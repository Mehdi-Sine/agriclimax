#!/usr/bin/env python3
"""Check an approved object-by-object cleanup manifest and optionally apply it."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

from opti01_objects import file_digest, inventory, KEY, SHA256


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path)
    parser.add_argument("current_inventory", type=Path)
    parser.add_argument("backup_root", type=Path)
    parser.add_argument("--remote", help="rclone profile for the reviewed Supabase project")
    parser.add_argument("--execute", metavar="APPROVED_MANIFEST_SHA256")
    args = parser.parse_args()
    raw = args.manifest.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    manifest = json.loads(raw)
    if manifest["bucket"] != "pra-climate-archives":
        raise ValueError("Bucket inattendu")
    current = {row["key"]: row for row in inventory(args.current_inventory)}
    root = args.backup_root.resolve(strict=True)
    ready = []
    seen = set()
    for entry in manifest["objects"]:
        key, size = entry["key"], entry["bytes"]
        if (not KEY.fullmatch(key) or any(part in {".", ".."} for part in key.split("/"))
                or key in seen or not key.startswith(("forecast-native/", "candidates/"))):
            raise ValueError(f"Clé invalide ou protégée : {key}")
        seen.add(key)
        if type(size) is not int or size < 0:
            raise ValueError(f"Taille invalide : {key}")
        for field in ("reason", "dependency_evidence", "restore", "etag", "updated_at"):
            if not isinstance(entry[field], str) or not entry[field].strip():
                raise ValueError(f"Justificatif absent : {key} ({field})")
        if not SHA256.fullmatch(entry["sha256"]) or file_digest(root, key, size) != entry["sha256"]:
            raise ValueError(f"Empreinte de la sauvegarde invalide : {key}")
        observed = current.get(key)
        if observed is None:
            continue
        if any(observed[field] != entry[field] for field in ("bytes", "etag", "updated_at")):
            raise ValueError(f"Objet modifié depuis l’approbation : {key}")
        ready.append(entry)
    print(json.dumps({"manifest_sha256": digest, "objects": len(ready),
                      "bytes": sum(row["bytes"] for row in ready),
                      "already_absent": len(seen) - len(ready), "simulation": args.execute is None},
                     ensure_ascii=False), flush=True)
    if args.execute is None:
        return
    if args.execute != digest or not re.fullmatch(r"[A-Za-z0-9_-]+", args.remote or ""):
        raise ValueError("Empreinte d’approbation ou profil rclone invalide")
    for entry in ready:
        subprocess.run(["rclone", "deletefile",
                        f"{args.remote}:pra-climate-archives/{entry['key']}"], check=True)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, OSError, subprocess.CalledProcessError) as error:
        sys.exit(str(error))
