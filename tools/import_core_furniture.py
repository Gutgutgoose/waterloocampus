"""Project outdoor OSM nodes into the game's east/north frame. See README for the Overpass query.

    python tools/import_core_furniture.py export.json

Input is OSM JSON, not GeoJSON. Keep only the tags we draw, never contributor metadata.
Data © OpenStreetMap contributors, ODbL 1.0.
"""

from __future__ import annotations

import argparse
import json
from collections import Counter
from pathlib import Path

from fetch_osm import to_local

OUT = Path(__file__).resolve().parents[1] / "client/src/landmarks/ringRoadNodes.json"
COMPASS = "N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW".split()


def heading(value: str) -> float | None:
    if value in COMPASS:
        return COMPASS.index(value) * 22.5
    try:
        degrees = float(value)
    except ValueError:
        return None
    return degrees if 0 <= degrees <= 360 else None


def furniture(node: dict) -> dict | None:
    if node["type"] != "node":
        return None
    t = node.get("tags", {})
    if t.get("indoor") == "yes" or t.get("access") in ("private", "no", "permit") or t.get("level", "0") != "0":
        return None
    if not (43.46634 <= node["lat"] <= 43.47523 and -80.5481 <= node["lon"] <= -80.5384):
        return None

    e, n = to_local(node["lat"], node["lon"])
    item = {"id": node["id"], "e": e, "n": n}
    amenity = t.get("amenity")
    if amenity == "bench":
        item.update(kind="bench", back=t.get("backrest") != "no")
        if "colour" in t:
            item["colour"] = t["colour"]
        if t.get("seats") in ("2", "3", "4"):
            item["seats"] = int(t["seats"])
        direction = heading(t.get("direction", ""))
        if direction is not None:
            item["direction"] = direction
    elif t.get("leisure") == "picnic_table":
        item["kind"] = "table"
    elif amenity == "bicycle_parking" and t.get("bicycle_parking") in ("stands", "rack"):
        item["kind"] = "rack"
        if t.get("capacity", "").isdigit():
            item["capacity"] = int(t["capacity"])
    elif amenity == "waste_basket":
        item["kind"] = "bin"
    else:
        return None
    return item


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    raw = json.loads(parser.parse_args().source.read_text(encoding="utf-8"))
    if "remark" in raw:
        raise SystemExit(raw["remark"])
    items = {row["id"]: row for el in raw["elements"] if (row := furniture(el))}
    if not items:
        raise SystemExit("No matching nodes near Ring Road; existing data left intact.")
    lines = [json.dumps(items[key], separators=(",", ":")) for key in sorted(items)]
    OUT.write_text("[\n  " + ",\n  ".join(lines) + "\n]\n", encoding="utf-8")
    print(f"{OUT.name}: {dict(Counter(item['kind'] for item in items.values()))}")


if __name__ == "__main__":
    main()
