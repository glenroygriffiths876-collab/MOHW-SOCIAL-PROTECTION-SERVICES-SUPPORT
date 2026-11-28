"""Check transport availability only; write results without editing the directory."""
import concurrent.futures
import datetime as dt
import json
import pathlib
import sys
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]


def check(url):
    try:
        request = urllib.request.Request(url, headers={"User-Agent": "SocialSupportHub-source-review/1.0"})
        with urllib.request.urlopen(request, timeout=20) as response:
            content = response.read(16384).lower()
            issue = "suspension page" if b"account suspended" in content else ""
            return {"url": url, "http": response.status, "destination": response.url, "issue": issue}
    except (OSError, ValueError) as err:
        return {"url": url, "issue": str(err)}


if __name__ == "__main__":
    urls = sorted({row["url"] for row in json.loads((ROOT / "audit/sources.json").read_text())})
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(check, urls))
    print(json.dumps({"checkedAt": dt.datetime.now(dt.timezone.utc).isoformat(), "results": results}, indent=2))
    sys.exit(any(row["issue"] for row in results))
