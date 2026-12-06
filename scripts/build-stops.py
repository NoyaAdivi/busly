"""Build stops.json: every bus stop in Israel that has a stop code, from OpenStreetMap.

Busly uses this saved list for "stops near me" when the live Overpass servers are busy.
Run by .github/workflows/stops.yml every week. Standard library only.
"""
import json
import sys
import time
import urllib.parse
import urllib.request
from datetime import date

SERVERS = [
    "https://overpass-api.de/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
]
# Israel bounding box (south, west, north, east)
QUERY = '[out:json][timeout:300];node["highway"="bus_stop"]["ref"~"^[0-9]{1,6}$"](29.45,34.2,33.35,35.95);out body;'
MIN_STOPS = 10000  # a smaller answer means something went wrong, so keep the old file


def fetch(server):
    body = urllib.parse.urlencode({"data": QUERY}).encode()
    req = urllib.request.Request(server, data=body, headers={"User-Agent": "Busly stops builder (github.com/NoyaAdivi/busly)"})
    with urllib.request.urlopen(req, timeout=360) as res:
        return json.loads(res.read().decode("utf-8"))


def main():
    data = None
    for attempt in range(3):
        for server in SERVERS:
            try:
                print(f"trying {server} (round {attempt + 1})")
                data = fetch(server)
                if isinstance(data.get("elements"), list) and len(data["elements"]) >= MIN_STOPS:
                    break
                print(f"  too few stops: {len(data.get('elements') or [])}")
                data = None
            except Exception as e:  # busy server, HTML error page, timeout...
                print(f"  failed: {e}")
                data = None
        if data:
            break
        time.sleep(60)
    if not data:
        sys.exit("no server gave a full answer, keeping the old stops.json")

    seen = {}
    for e in data["elements"]:
        tags = e.get("tags", {})
        code = int(tags["ref"])
        name = tags.get("name:he") or tags.get("name") or ""
        # one entry per stop code (the first one wins)
        seen.setdefault(code, [code, round(e["lat"], 5), round(e["lon"], 5), name])

    stops = sorted(seen.values())
    updated = date.today().isoformat()
    try:  # keep the old date when nothing changed, so the repo isn't touched for nothing
        with open("stops.json", encoding="utf-8") as f:
            old = json.load(f)
        if old.get("stops") == stops:
            updated = old.get("updated", updated)
    except (OSError, ValueError):
        pass
    out = {"updated": updated, "source": "OpenStreetMap contributors, ODbL", "stops": stops}
    with open("stops.json", "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(f"saved {len(stops)} stops")


if __name__ == "__main__":
    main()
