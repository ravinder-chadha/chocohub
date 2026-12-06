#!/usr/bin/env python3
"""Download menu dish images from Pixabay into public/images/menu/."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
import time
from pathlib import Path

import requests
from PIL import Image
from io import BytesIO

ROOT = Path(__file__).resolve().parents[1]
MENU_PATH = ROOT / "src" / "data" / "menu.json"
OUT_DIR = ROOT / "public" / "images" / "menu"
MANIFEST_PATH = ROOT / "scripts" / "image-manifest.json"
FAILURES_PATH = ROOT / "scripts" / "image-failures.json"
PLACEHOLDER = OUT_DIR / "_placeholder.webp"
MAX_EDGE = 800
SLEEP_SECONDS = 0.7


def load_env_key() -> str:
    key = os.environ.get("PIXABAY_API_KEY", "").strip()
    env_file = ROOT / ".env"
    if not key and env_file.is_file():
        for line in env_file.read_text().splitlines():
            line = line.strip()
            if line.startswith("PIXABAY_API_KEY="):
                key = line.split("=", 1)[1].strip().strip('"').strip("'")
                break
    if not key:
        print(
            "Missing PIXABAY_API_KEY. Add it to .env or export it.",
            file=sys.stderr,
        )
        sys.exit(1)
    return key


def iter_items(menu: dict):
    for cat in menu.get("categories", []):
        cat_title = cat.get("title", "")
        for group in cat.get("groups", []):
            for item in group.get("items", []):
                yield cat_title, item


PREFIX_TYPE = {
    "cake": "cake",
    "dry": "cake",
    "cookie": "cookies",
    "cupcake": "cupcake",
    "brownie": "brownie",
    "blondie": "blondie",
    "cheese": "cheesecake",
    "pudding": "pudding",
    "tin": "dessert",
    "choco": "chocolate",
    "fill": "dessert",
}

CATEGORY_TYPE = {
    "Cakes": "cake",
    "Dry Cakes": "cake",
    "Cookies & Biscuits": "cookies",
    "Cupcakes & Muffins": "cupcake",
    "Brownies & Blondies": "brownie",
    "Cheesecakes": "cheesecake",
    "Puddings": "pudding",
    "Sweet Tins": "dessert box",
    "Chocolates": "chocolate",
    "Chocolate Fillings": "dessert",
}


def clean_dish_name(name: str) -> str:
    name = name.replace(" / ", " ").replace(" & ", " and ")
    return " ".join(name.split())


def slug_to_query(item_id: str) -> str:
    if "-" not in item_id:
        return item_id.replace("-", " ")
    prefix, rest = item_id.split("-", 1)
    rest_words = rest.replace("-", " ")
    type_word = PREFIX_TYPE.get(prefix, "")
    if not type_word:
        return item_id.replace("-", " ")
    if type_word in rest_words:
        return rest_words
    return f"{rest_words} {type_word}".strip()


def search_queries(cat_title: str, item: dict) -> list[str]:
    if item.get("searchQuery"):
        return [item["searchQuery"]]

    name = clean_dish_name(item.get("name", ""))
    item_id = item.get("id", "")
    type_word = CATEGORY_TYPE.get(cat_title, "")

    seen: set[str] = set()
    ordered: list[str] = []

    def add(q: str) -> None:
        q = " ".join(q.split())
        if q and q not in seen:
            seen.add(q)
            ordered.append(q)

    add(name)
    add(slug_to_query(item_id))

    if name and type_word:
        if type_word not in name.lower():
            add(f"{name} {type_word}")
        elif len(name.split()) == 1:
            add(f"{name} {type_word}")

    words = name.split()
    if len(words) > 4:
        add(" ".join(words[:4]))

    return ordered


def pixabay_search(api_key: str, query: str) -> list[dict]:
    params = {
        "key": api_key,
        "q": query,
        "image_type": "photo",
        "per_page": 5,
        "safesearch": "true",
    }
    r = requests.get("https://pixabay.com/api/", params=params, timeout=30)
    r.raise_for_status()
    return r.json().get("hits") or []


def ensure_placeholder() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    if PLACEHOLDER.is_file():
        return
    img = Image.new("RGB", (800, 800), (243, 235, 228))
    from PIL import ImageDraw

    draw = ImageDraw.Draw(img)
    draw.rectangle([40, 40, 760, 760], outline=(168, 122, 92), width=4)
    draw.text((400, 400), "Choco Hub", fill=(74, 54, 44), anchor="mm")
    img.save(PLACEHOLDER, "WEBP", quality=85)


def load_failures() -> set[str]:
    if not FAILURES_PATH.is_file():
        return set()
    data = json.loads(FAILURES_PATH.read_text())
    if isinstance(data, list):
        return set(data)
    return set(data.get("ids", []))


def save_failures(ids: set[str]) -> None:
    FAILURES_PATH.write_text(json.dumps(sorted(ids), indent=2) + "\n")


def placeholder_digest() -> str | None:
    if not PLACEHOLDER.is_file():
        return None
    return hashlib.md5(PLACEHOLDER.read_bytes()).hexdigest()


def needs_fetch(
    item_id: str,
    dest: Path,
    *,
    force: bool,
    retry_failed: bool,
    prior_failures: set[str],
    manifest_ok: set[str],
) -> bool:
    # Names stay in the signature for callers. A real file on disk is kept
    # unless --force is set, so Drive photos are not replaced by stock images.
    _ = (item_id, retry_failed, prior_failures, manifest_ok)
    if force:
        return True
    if not dest.is_file():
        return True
    digest = placeholder_digest()
    if digest is not None and hashlib.md5(dest.read_bytes()).hexdigest() == digest:
        return True
    # Keep bakery photos already saved under public/images/menu/.
    return False


def save_webp(data: bytes, dest: Path) -> None:
    img = Image.open(BytesIO(data))
    img = img.convert("RGB")
    w, h = img.size
    if max(w, h) > MAX_EDGE:
        scale = MAX_EDGE / max(w, h)
        img = img.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
    img.save(dest, "WEBP", quality=85)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Download menu images from Pixabay.")
    parser.add_argument(
        "--force",
        action="store_true",
        help="Re-download every dish image (overwrites existing files).",
    )
    parser.add_argument(
        "--only-failed",
        action="store_true",
        help="Only process ids from scripts/image-failures.json.",
    )
    parser.add_argument(
        "--no-retry-failed",
        action="store_true",
        help="Do not retry items saved in image-failures.json from a prior run.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    retry_failed = not args.no_retry_failed
    api_key = load_env_key()
    ensure_placeholder()
    menu = json.loads(MENU_PATH.read_text())
    manifest: list[dict] = []
    if MANIFEST_PATH.is_file():
        manifest = json.loads(MANIFEST_PATH.read_text())

    manifest_by_id = {m["id"]: m for m in manifest}
    manifest_ok = set(manifest_by_id)
    prior_failures = load_failures()
    if prior_failures and retry_failed:
        print(
            f"Retrying {len(prior_failures)} item(s) from last failure log "
            f"({FAILURES_PATH.name})."
        )

    updated = 0
    skipped = 0
    failed = 0
    failure_set = set(prior_failures)

    for cat_title, item in iter_items(menu):
        item_id = item["id"]
        dest = OUT_DIR / f"{item_id}.webp"

        if args.only_failed and item_id not in prior_failures:
            continue

        if not needs_fetch(
            item_id,
            dest,
            force=args.force,
            retry_failed=retry_failed,
            prior_failures=prior_failures,
            manifest_ok=manifest_ok,
        ):
            skipped += 1
            continue

        queries = search_queries(cat_title, item)
        try:
            hits: list[dict] = []
            used_query = ""
            for query in queries:
                hits = pixabay_search(api_key, query)
                time.sleep(SLEEP_SECONDS)
                if hits:
                    used_query = query
                    break

            if not hits:
                print(
                    f"No results for {item_id} (tried: {', '.join(queries)})"
                )
                failed += 1
                failure_set.add(item_id)
                continue

            hit = hits[0]
            url = hit.get("largeImageURL") or hit.get("webformatURL")
            if not url:
                failed += 1
                failure_set.add(item_id)
                continue

            img_resp = requests.get(url, timeout=60)
            img_resp.raise_for_status()
            save_webp(img_resp.content, dest)

            entry = {
                "id": item_id,
                "name": item.get("name"),
                "localPath": f"/images/menu/{item_id}.webp",
                "pixabayId": hit.get("id"),
                "pageURL": hit.get("pageURL"),
                "user": hit.get("user"),
                "query": used_query,
            }
            manifest_by_id[item_id] = entry
            failure_set.discard(item_id)
            updated += 1
            print(f"Saved {item_id} ({used_query})")
        except requests.RequestException as exc:
            print(f"Error {item_id}: {exc}", file=sys.stderr)
            failed += 1
            failure_set.add(item_id)

    manifest = sorted(manifest_by_id.values(), key=lambda x: x["id"])
    manifest_json = json.dumps(manifest, indent=2) + "\n"
    MANIFEST_PATH.write_text(manifest_json)
    (ROOT / "public" / "image-manifest.json").write_text(manifest_json)
    save_failures(failure_set)

    if failure_set:
        print(
            f"Failure log updated ({len(failure_set)} ids): "
            f"{FAILURES_PATH.name}. Re-run `npm run images` to retry."
        )
    else:
        if FAILURES_PATH.is_file():
            FAILURES_PATH.unlink()
        print("All menu images present. Failure log cleared.")

    print(f"Done. downloaded={updated} skipped={skipped} failed={failed}")


if __name__ == "__main__":
    main()