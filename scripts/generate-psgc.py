#!/usr/bin/env python3
"""Split an official PSA PSGC workbook into a small index and per-city barangay JSON."""

import json
import re
import sys
import zipfile
from collections import defaultdict
from pathlib import Path
from xml.etree import ElementTree


ROOT = Path(__file__).resolve().parents[1] / "src" / "data" / "psgc"
MAIN_NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
REL_NS = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
PKG_REL_NS = "{http://schemas.openxmlformats.org/package/2006/relationships}"


def column_name(cell_ref):
    return re.match(r"[A-Z]+", cell_ref).group()


def read_sheet(archive, sheet_name):
    shared = []
    if "xl/sharedStrings.xml" in archive.namelist():
        strings = ElementTree.fromstring(archive.read("xl/sharedStrings.xml"))
        for item in strings.findall(f"{MAIN_NS}si"):
            shared.append(
                "".join(node.text or "" for node in item.iter(f"{MAIN_NS}t"))
            )

    workbook = ElementTree.fromstring(archive.read("xl/workbook.xml"))
    relationships = ElementTree.fromstring(
        archive.read("xl/_rels/workbook.xml.rels")
    )
    targets = {
        item.get("Id"): item.get("Target")
        for item in relationships.findall(f"{PKG_REL_NS}Relationship")
    }
    sheets = workbook.find(f"{MAIN_NS}sheets")
    sheet = next(
        (
            item
            for item in sheets
            if item.get("name", "").strip().casefold() == sheet_name.casefold()
        ),
        None,
    )
    if sheet is None:
        raise ValueError(f'The workbook does not contain a "{sheet_name}" sheet.')

    target = targets[sheet.get(REL_NS + "id")].lstrip("/")
    if not target.startswith("xl/"):
        target = f"xl/{target}"

    rows = ElementTree.fromstring(archive.read(target)).iter(f"{MAIN_NS}row")
    headers = None
    for row in rows:
        values = {}
        for cell in row.findall(f"{MAIN_NS}c"):
            value = cell.find(f"{MAIN_NS}v")
            if value is not None:
                text = value.text or ""
                if cell.get("t") == "s":
                    text = shared[int(text)]
            else:
                inline = cell.find(f"{MAIN_NS}is")
                text = (
                    "".join(node.text or "" for node in inline.iter(f"{MAIN_NS}t"))
                    if inline is not None
                    else ""
                )
            values[column_name(cell.get("r"))] = text.strip()

        if headers is None:
            headers = {
                column: re.sub(r"\s+", " ", value).strip().casefold()
                for column, value in values.items()
            }
            continue
        yield {
            headers.get(column, column): value
            for column, value in values.items()
        }


def field(row, starts_with):
    return next(
        (value for key, value in row.items() if key.startswith(starts_with)),
        "",
    )


def normalized_code(value):
    digits = re.sub(r"\D", "", value)
    return digits.zfill(10) if digits else ""


def natural_key(name):
    return [
        (0, int(part)) if part.isdigit() else (1, part.casefold())
        for part in re.split(r"(\d+)", name)
    ]


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )


def build(workbook_path, output_root=ROOT):
    workbook_path = Path(workbook_path)
    output_root = Path(output_root)
    previous_manifest = output_root / "provinces-cities.json"
    previous_files = set()
    if previous_manifest.is_file():
        old_index = json.loads(previous_manifest.read_text(encoding="utf-8"))
        previous_files = {
            city["barangayFile"]
            for area in old_index.get("areas", [])
            for city in area.get("cities", [])
        }
    with zipfile.ZipFile(workbook_path) as archive:
        rows = []
        for row in read_sheet(archive, "PSGC"):
            code = normalized_code(field(row, "10-digit psgc"))
            if len(code) != 10:
                continue
            rows.append(
                {
                    "code": code,
                    "name": re.sub(r"\s+", " ", field(row, "name")).strip(),
                    "level": field(row, "geographic level").strip(),
                }
            )

    regions = {row["code"][:2]: row for row in rows if row["level"] == "Reg"}
    provinces = {row["code"][:5]: row for row in rows if row["level"] == "Prov"}
    for row in rows:
        if not row["level"] and row["name"] == "Special Geographic Area":
            provinces[row["code"][:5]] = row

    cities = {
        row["code"][:7]: row
        for row in rows
        if row["level"] in ("City", "Mun")
    }
    submunicipalities = {
        row["code"][:7]: row for row in rows if row["level"] == "SubMun"
    }
    barangays = defaultdict(list)

    for row in rows:
        if row["level"] != "Bgy":
            continue
        parent_code = row["code"][:7]
        if parent_code in submunicipalities:
            parent_prefix = parent_code[:5]
            parent_code = next(
                (
                    code
                    for code, city in cities.items()
                    if code.startswith(parent_prefix) and code[5:7] == "00"
                ),
                "",
            )
        if parent_code not in cities:
            raise ValueError(
                f'Barangay "{row["name"]}" ({row["code"]}) has no city/municipality.'
            )
        barangays[parent_code].append(
            {"code": row["code"], "name": row["name"]}
        )

    area_groups = {}
    city_groups = defaultdict(list)
    for city_code, city in cities.items():
        province = provinces.get(city["code"][:5])
        if province:
            group_code = province["code"]
            group_name = province["name"]
            group_kind = "province"
        else:
            region = regions.get(city["code"][:2])
            if region is None:
                raise ValueError(f'No region found for "{city["name"]}".')
            group_code = region["code"]
            group_name = region["name"]
            group_kind = "region"

        area_groups[group_code] = {
            "code": group_code,
            "name": group_name,
            "kind": group_kind,
        }
        city_groups[group_code].append(
            {
                "code": city["code"],
                "name": city["name"],
                "type": "city" if city["level"] == "City" else "municipality",
            }
        )

    region_order = {code: index for index, code in enumerate(regions)}
    province_order = {row["code"]: index for index, row in enumerate(rows)}
    areas = sorted(
        area_groups.values(),
        key=lambda area: (
            region_order.get(area["code"][:2], 999),
            0 if area["kind"] == "province" else 1,
            province_order.get(area["code"], 999),
            natural_key(area["name"]),
        ),
    )

    for area in areas:
        area["cities"] = sorted(
            city_groups[area["code"]], key=lambda city: natural_key(city["name"])
        )
        for city in area["cities"]:
            city["barangayFile"] = f"barangays/{city['code']}.json"
            items = sorted(
                barangays[city["code"][:7]],
                key=lambda item: natural_key(item["name"]),
            )
            write_json(
                output_root / city["barangayFile"],
                {"cityCode": city["code"], "barangays": items},
            )

    release = re.search(r"(\dQ-\d{4})", workbook_path.name, re.IGNORECASE)
    metadata = {
        "source": "Philippine Statistics Authority (PSA), Philippine Standard Geographic Code",
        "sourceUrl": "https://psa.gov.ph/classification/psgc",
        "publication": release.group(1).upper() if release else workbook_path.stem,
        "areas": areas,
    }
    write_json(output_root / "provinces-cities.json", metadata)
    current_files = {
        city["barangayFile"]
        for area in areas
        for city in area["cities"]
    }
    barangay_directory = (output_root / "barangays").resolve()
    for relative_path in previous_files - current_files:
        stale_file = (output_root / relative_path).resolve()
        if stale_file.parent == barangay_directory and stale_file.is_file():
            stale_file.unlink()

    print(
        f"Wrote {len(areas)} province/region groups, "
        f"{len(cities)} cities/municipalities, "
        f"{sum(map(len, barangays.values()))} barangays to {output_root}"
    )


if __name__ == "__main__":
    if len(sys.argv) not in (2, 3):
        sys.exit(
            "Usage: python scripts/generate-psgc.py "
            "path/to/PSGC-3Q-2026-Publication-Datafile.xlsx [output-dir]"
        )
    build(
        sys.argv[1],
        Path(sys.argv[2]) if len(sys.argv) == 3 else ROOT,
    )
