#!/usr/bin/env python3
"""
Delete all Vercel projects that have no custom/private domain.
Reads the deletion list from /tmp/vercel_to_delete.json (49 projects).
"""
import json
import os
import urllib.request
import urllib.error
import time

# Read token from env var — NEVER hardcode in this file
TOKEN = os.environ.get("VERCEL_TOKEN")
if not TOKEN:
    raise SystemExit("ERROR: set VERCEL_TOKEN env var before running this script")
HEADERS = {"Authorization": f"Bearer {TOKEN}", "Accept": "application/json"}

with open("/tmp/vercel_to_delete.json") as f:
    to_delete = json.load(f)

print(f"Deleting {len(to_delete)} projects without custom domains...\n")

success = []
failed = []

for i, p in enumerate(to_delete, 1):
    name = p["name"]
    pid = p["id"]
    # Use project name in URL (URL-encoded). Vercel accepts name or id.
    url = f"https://api.vercel.com/v9/projects/{urllib.parse.quote(name, safe='')}"
    req = urllib.request.Request(url, headers=HEADERS, method="DELETE")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            status = r.status
            body = r.read().decode()
        if status in (200, 204):
            print(f"  [{i:2d}/{len(to_delete)}] ✅ {name}")
            success.append(name)
        else:
            print(f"  [{i:2d}/{len(to_delete)}] ⚠️  {name} — status {status}: {body[:120]}")
            failed.append((name, f"HTTP {status}: {body[:120]}"))
    except urllib.error.HTTPError as e:
        body = e.read().decode()[:200]
        print(f"  [{i:2d}/{len(to_delete)}] ❌ {name} — HTTP {e.code}: {body}")
        failed.append((name, f"HTTP {e.code}: {body}"))
    except Exception as e:
        print(f"  [{i:2d}/{len(to_delete)}] ❌ {name} — {e}")
        failed.append((name, str(e)))
    # Brief pause to avoid rate limiting
    time.sleep(0.2)

print("\n" + "=" * 70)
print("DELETION COMPLETE")
print("=" * 70)
print(f"✅ Successfully deleted: {len(success)}")
print(f"❌ Failed:                {len(failed)}")
if failed:
    print("\nFailures:")
    for name, err in failed:
        print(f"  - {name}: {err[:120]}")

# Save results
with open("/tmp/vercel_delete_results.json", "w") as f:
    json.dump({"success": success, "failed": failed}, f, indent=2)
