"""Fail on broken interactions, uncaught exceptions, overflow or WCAG findings."""
import json
import sys

with open(sys.argv[1], encoding="utf-8") as stream:
    results = json.load(stream)["results"]
errors = []
for result in results:
    issues = [c["check"] for c in result["checks"] if not c["passed"]]
    issues.extend(result["page_errors"])
    for scan in result["scans"]:
        if scan["overflow"] > 0 or scan["violations"]:
            issues.append(scan["view"])
    errors.extend(f"{result['viewport']}: {issue}" for issue in issues)
print("\n".join(errors) or "Rendered checks passed")
sys.exit(bool(errors) or not results)
