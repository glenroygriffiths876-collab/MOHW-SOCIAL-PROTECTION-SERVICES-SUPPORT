"""Validate the guide, its evidence registers and review dates. Run from any directory."""
import argparse
import collections
import datetime as dt
import json
import pathlib
import re
import sys
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parents[1]


def read(path):
    return json.loads((ROOT / path).read_text())


def validate(today):
    guide = read("data/guide-content.json")
    verification = read("audit/verification.json")
    sources = read("audit/sources.json")
    problems, stale = [], []
    def unique(label, values):
        repeated = [key for key, n in collections.Counter(values).items() if n > 1]
        if repeated:
            problems.append(f"{label} duplicates: {repeated}")

    programmes = guide["programmes"]
    ids = {row["id"] for row in programmes}
    names = {row["name"] for row in programmes}
    unique("programme id", [row["id"] for row in programmes])
    unique("normalized programme name", [re.sub(r"[^a-z0-9]", "", row["name"].casefold()) for row in programmes])
    unique("verification id", [row["id"] for row in verification])
    unique("source id", [row["id"] for row in sources])
    source_ids = {row["id"] for row in sources}
    if ids != {r["id"] for r in verification}:
        problems.append("Verification records and directory IDs differ")
    if names != set(guide["serviceMetadata"]):
        problems.append("Orphan or missing service metadata")
    if any(c["programme"] not in names for c in guide["categories"]):
        problems.append("Orphan programme in category index")
    for row in sources:
        url = urlsplit(row["url"])
        if url.scheme not in {"https", "http"} or not url.hostname or url.username or url.password:
            problems.append(f"Invalid URL for {row['id']}")
    by_name = {p["name"]: p["id"] for p in programmes}
    if any(c.get("programmeId") != by_name.get(c["programme"]) for c in guide["categories"]):
        problems.append("Mismatched category ID")
    if {c["programmeId"] for c in guide["categories"]} != ids:
        problems.append("One or more programmes are missing from the category index")
    source_urls = {row["url"] for row in sources}
    confirmation = read("audit/confirmation.json")
    if {r["id"] for r in confirmation} != ids:
        problems.append("Incomplete confirmation register")
    evidence = {r["id"]: r for r in verification}
    for row in programmes:
        identifier, name = row["id"], row["name"]
        if not re.fullmatch(r"jm-sp-\d{4,}", identifier):
            problems.append(f"Invalid identifier {identifier}")
        register = evidence.get(identifier, {})
        if register.get("name") != name or set(register.get("sourceIds", [])) - source_ids:
            problems.append(f"Record/source mismatch for {identifier}")
        meta = guide["serviceMetadata"].get(name, {})
        if meta.get("publishedClaims", []) != register.get("publishedClaims"):
            problems.append(f"Public claims and register differ for {identifier}")
        if register.get("reviewDueOn", "") < today.isoformat():
            stale.append(f"{identifier}: record review due")
        for claim in meta.get("publishedClaims", []):
            if claim.get("sourceUrl") not in source_urls:
                problems.append(f"Unregistered source for {identifier}")
            try:
                reviewed = dt.date.fromisoformat(claim["reviewedOn"])
                expires = dt.date.fromisoformat(claim["expiresOn"])
                if not reviewed <= today or reviewed >= expires:
                    problems.append(f"Invalid review interval for {identifier}")
                if expires < today:
                    stale.append(f"{identifier}: {claim['field']}")
                if not claim.get("value") or not claim.get("sourceUrl"):
                    problems.append(f"Missing evidence for {identifier}")
            except (ValueError, KeyError) as err:
                problems.append(f"{identifier}: {err}")
    return problems, stale


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--as-of", type=dt.date.fromisoformat, default=dt.date.today())
    args = parser.parse_args()
    errors, expired = validate(args.as_of)
    for item in errors + expired:
        print(item, file=sys.stderr)
    print(f"Schema and linkage errors: {len(errors)}. Expired claims: {len(expired)}.")
    sys.exit(bool(errors or expired))
