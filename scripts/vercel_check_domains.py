#!/usr/bin/env python3
"""
Check all Vercel projects for custom/private domains.
Projects with ONLY the default .vercel.app subdomain → candidates for deletion.
Projects with ANY custom domain → SKIP.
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

def api_get(url):
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        return {"error": e.code, "body": e.read().decode()[:200]}
    except Exception as e:
        return {"error": str(e)}

# Get all projects
print("Fetching all projects...")
data = api_get("https://api.vercel.com/v9/projects?limit=100")
projects = data.get("projects", [])
print(f"Found {len(projects)} projects. Checking domains for each...\n")

to_delete = []
to_keep = []
errors = []

for i, p in enumerate(projects, 1):
    name = p["name"]
    pid = p["id"]
    # Get domains for this project
    ddata = api_get(f"https://api.vercel.com/v9/projects/{pid}/domains?limit=100")
    if "error" in ddata:
        errors.append((name, pid, ddata))
        continue
    domains = ddata.get("domains", [])
    # Categorize: a "custom" domain is anything that doesn't end in .vercel.app
    custom = [d for d in domains if not d.get("name", "").endswith(".vercel.app")]
    vercel_subdomains = [d for d in domains if d.get("name", "").endswith(".vercel.app")]
    
    if custom:
        to_keep.append({
            "name": name, "id": pid,
            "custom": [d["name"] for d in custom],
            "vercel": [d["name"] for d in vercel_subdomains],
        })
    else:
        to_delete.append({
            "name": name, "id": pid,
            "vercel": [d["name"] for d in vercel_subdomains],
            "has_no_domains": len(domains) == 0,
        })
    
    # Progress
    if i % 10 == 0 or i == len(projects):
        print(f"  ...checked {i}/{len(projects)}")

print("\n" + "=" * 70)
print("SUMMARY")
print("=" * 70)
print(f"\n🟢 KEEP — have custom/private domain ({len(to_keep)}):")
for p in to_keep:
    customs = ", ".join(p["custom"])
    print(f"  - {p['name']:35s}  custom: {customs}")

print(f"\n🔴 DELETE — only default .vercel.app subdomain or no domain ({len(to_delete)}):")
for p in to_delete:
    if p["has_no_domains"]:
        print(f"  - {p['name']:35s}  (no domains)")
    else:
        print(f"  - {p['name']:35s}  vercel: {', '.join(p['vercel'])}")

if errors:
    print(f"\n⚠️  ERRORS ({len(errors)}):")
    for name, pid, err in errors:
        print(f"  - {name} ({pid}): {err}")

# Save the deletion list for the next step
with open("/tmp/vercel_to_delete.json", "w") as f:
    json.dump(to_delete, f, indent=2)
print(f"\n→ Deletion list saved to /tmp/vercel_to_delete.json ({len(to_delete)} projects)")
