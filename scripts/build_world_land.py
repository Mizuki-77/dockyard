#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""Generate offline Pacific-intact Miller world vector land paths for Dockyard.

Reads Natural Earth 10m Land GeoJSON from %TEMP%/ne_10m_land.geojson (or CLI arg),
clips cleanly to lon [-115, 245] and lat [-58, 80] using Sutherland-Hodgman,
retains naval battle hotspot islands at finer detail, uses split unclipped/clipped
paths to avoid duplicating polygons, and writes pure-LF src/lib/world-land-data.ts.
"""

from __future__ import annotations

import json
import math
import os
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_FILE = ROOT / "src" / "lib" / "world-land-data.ts"

VIEW_W = 1000.0
LON_MIN = -115.0
LON_MAX = 245.0  # -115 + 360
LAT_MIN = -58.0
LAT_MAX = 80.0


def miller_y(lat_deg: float) -> float:
    clamped = max(-85.0, min(85.0, lat_deg))
    return 1.25 * math.log(math.tan(math.pi / 4.0 + 0.4 * math.radians(clamped)))


MY_MIN = miller_y(LAT_MIN)
MY_MAX = miller_y(LAT_MAX)
MY_SPAN = MY_MAX - MY_MIN
VIEW_H = round(VIEW_W * MY_SPAN / (2.0 * math.pi))

HOTSPOTS = [
    # (lon_min, lon_max, lat_min, lat_max) in normalized [-115, 245] degrees
    (-6.0, 36.0, 30.0, 46.5),       # Mediterranean & Black Sea entrance
    (-11.0, 30.0, 48.0, 66.5),      # North Sea, UK, Ireland, Baltic, Denmark, Saaremaa
    (150.0, 170.0, -13.0, -4.0),    # Solomons & Coral Sea
    (98.0, 130.0, -10.0, 20.5),     # Philippines, Leyte, Samar, Java, Sumatra, Malaya
    (126.0, 146.5, 25.5, 46.0),     # Japan, Korea, Tsushima, Okinawa
    (198.0, 206.0, 18.0, 23.0),     # Hawaii
    (-62.5, -56.5, -53.2, -50.8),   # Falklands
]


def project(lat: float, lon_norm: float) -> tuple[float, float]:
    x = (lon_norm - LON_MIN) / 360.0 * VIEW_W
    y = (MY_MAX - miller_y(lat)) / MY_SPAN * VIEW_H
    return (x, y)


def clip_edge(pts: list[tuple[float, float]], inside_fn, intersect_fn) -> list[tuple[float, float]]:
    if not pts:
        return []
    out: list[tuple[float, float]] = []
    prev = pts[-1]
    prev_in = inside_fn(prev)
    for curr in pts:
        curr_in = inside_fn(curr)
        if curr_in:
            if not prev_in:
                out.append(intersect_fn(prev, curr))
            out.append(curr)
        elif prev_in:
            out.append(intersect_fn(prev, curr))
        prev = curr
        prev_in = curr_in
    return out


def intersect_lat(a: tuple[float, float], b: tuple[float, float], lat_c: float) -> tuple[float, float]:
    dy = b[1] - a[1]
    if abs(dy) < 1e-12:
        return (a[0], lat_c)
    t = (lat_c - a[1]) / dy
    return (a[0] + t * (b[0] - a[0]), lat_c)


def intersect_lon(a: tuple[float, float], b: tuple[float, float], lon_c: float) -> tuple[float, float]:
    dx = b[0] - a[0]
    if abs(dx) < 1e-12:
        return (lon_c, a[1])
    t = (lon_c - a[0]) / dx
    return (lon_c, a[1] + t * (b[1] - a[1]))


def clip_lat(ring: list[tuple[float, float]]) -> list[tuple[float, float]]:
    pts = clip_edge(ring, lambda p: p[1] >= LAT_MIN, lambda a, b: intersect_lat(a, b, LAT_MIN))
    pts = clip_edge(pts, lambda p: p[1] <= LAT_MAX, lambda a, b: intersect_lat(a, b, LAT_MAX))
    return pts


def strip_closing(ring: list[list[float]]) -> list[tuple[float, float]]:
    pts = [(float(p[0]), float(p[1])) for p in ring]
    if len(pts) >= 2 and pts[0] == pts[-1]:
        pts = pts[:-1]
    return pts


def ring_bbox_deg(pts: list[tuple[float, float]]) -> tuple[float, float, float, float]:
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return (min(xs), max(xs), min(ys), max(ys))


def in_hotspot(pts: list[tuple[float, float]]) -> bool:
    x0, x1, y0, y1 = ring_bbox_deg(pts)
    for hx0, hx1, hy0, hy1 in HOTSPOTS:
        if x1 >= hx0 and x0 <= hx1 and y1 >= hy0 and y0 <= hy1:
            return True
    return False


def signed_area(pts: list[tuple[float, float]]) -> float:
    n = len(pts)
    if n < 3:
        return 0.0
    s = 0.0
    for i in range(n):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % n]
        s += x1 * y2 - x2 * y1
    return 0.5 * s


def perp_dist_sq(p: tuple[float, float], a: tuple[float, float], b: tuple[float, float]) -> float:
    dx = b[0] - a[0]
    dy = b[1] - a[1]
    if dx == 0.0 and dy == 0.0:
        return (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2
    t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)
    if t < 0.0:
        t = 0.0
    elif t > 1.0:
        t = 1.0
    cx = a[0] + t * dx
    cy = a[1] + t * dy
    return (p[0] - cx) ** 2 + (p[1] - cy) ** 2


def dp_simplify_open(pts: list[tuple[float, float]], eps_sq: float) -> list[tuple[float, float]]:
    n = len(pts)
    if n <= 2:
        return pts[:]
    keep = [False] * n
    keep[0] = True
    keep[n - 1] = True
    stack = [(0, n - 1)]
    while stack:
        lo, hi = stack.pop()
        if hi <= lo + 1:
            continue
        a = pts[lo]
        b = pts[hi]
        max_d = -1.0
        idx = -1
        for i in range(lo + 1, hi):
            d = perp_dist_sq(pts[i], a, b)
            if d > max_d:
                max_d = d
                idx = i
        if max_d > eps_sq and idx != -1:
            keep[idx] = True
            stack.append((lo, idx))
            stack.append((idx, hi))
    return [pts[i] for i in range(n) if keep[i]]


def is_on_clip_edge(a: tuple[float, float], b: tuple[float, float]) -> bool:
    eps = 2e-3
    for lon_edge in (LON_MIN, 180.0, LON_MAX):
        if abs(a[0] - lon_edge) < eps and abs(b[0] - lon_edge) < eps:
            return True
    for lat_edge in (LAT_MIN, LAT_MAX):
        if abs(a[1] - lat_edge) < eps and abs(b[1] - lat_edge) < eps:
            return True
    return False


def is_vertex_pinned(p: tuple[float, float]) -> bool:
    eps = 2e-3
    return (
        abs(p[0] - LON_MIN) < eps
        or abs(p[0] - 180.0) < eps
        or abs(p[0] - LON_MAX) < eps
        or abs(p[1] - LAT_MIN) < eps
        or abs(p[1] - LAT_MAX) < eps
    )


def simplify_ring_keeping_edges(pts: list[tuple[float, float]], eps_deg: float) -> list[tuple[float, float]]:
    """Split closed ring at pinned clip-edge vertices, simplify each chain safely."""
    n = len(pts)
    if n < 3:
        return pts
    pinned = [i for i, p in enumerate(pts) if is_vertex_pinned(p)]
    eps_sq = eps_deg * eps_deg
    if not pinned:
        ax, ay = pts[0]
        b_idx = max(range(1, n), key=lambda i: (pts[i][0] - ax) ** 2 + (pts[i][1] - ay) ** 2)
        part1 = dp_simplify_open(pts[: b_idx + 1], eps_sq)
        part2 = dp_simplify_open(pts[b_idx:] + [pts[0]], eps_sq)
        return part1[:-1] + part2[:-1]

    # Rotate so index 0 is pinned
    start = pinned[0]
    rot = pts[start:] + pts[:start]
    out: list[tuple[float, float]] = []
    pinned_rot = [i for i, p in enumerate(rot) if is_vertex_pinned(p)] + [len(rot)]
    for k in range(len(pinned_rot) - 1):
        i0 = pinned_rot[k]
        i1 = pinned_rot[k + 1]
        p_end = rot[i1] if i1 < len(rot) else rot[0]
        seg = rot[i0:i1] + [p_end]
        # Collapse ONLY if EVERY consecutive segment in this chain lies on a clip edge
        if len(seg) <= 2 or all(is_on_clip_edge(seg[j], seg[j + 1]) for j in range(len(seg) - 1)):
            out.append(seg[0])
        else:
            simp = dp_simplify_open(seg, eps_sq)
            out.extend(simp[:-1])
    return out


def fmt_num(v: float) -> str:
    s = f"{v:.1f}"
    if s == "-0.0":
        return "0"
    if s.endswith(".0"):
        return s[:-2]
    return s


def fmt_tenths(t: int) -> str:
    if t == 0:
        return "0"
    if t % 10 == 0:
        return str(t // 10)
    sign = "-" if t < 0 else ""
    a = abs(t)
    return f"{sign}{a // 10}.{a % 10}"


def encode_rel_chain(proj_pts: list[tuple[float, float]], close: bool) -> str:
    dedup: list[tuple[int, int]] = []
    for x, y in proj_pts:
        pt = (round(x * 10.0), round(y * 10.0))
        if not dedup or pt != dedup[-1]:
            dedup.append(pt)
    if close and len(dedup) >= 2 and dedup[0] == dedup[-1]:
        dedup.pop()
    min_len = 3 if close else 2
    if len(dedup) < min_len:
        return ""
    x0, y0 = dedup[0]
    parts = [f"M{fmt_tenths(x0)} {fmt_tenths(y0)}l"]
    px, py = x0, y0
    for i in range(1, len(dedup)):
        cx, cy = dedup[i]
        dx = cx - px
        dy = cy - py
        sx = fmt_tenths(dx)
        sy = fmt_tenths(dy)
        if i > 1:
            parts.append("" if sx.startswith("-") else " ")
        parts.append(sx)
        parts.append("" if sy.startswith("-") else " ")
        parts.append(sy)
        px, py = cx, cy
    if close:
        parts.append("Z")
    return "".join(parts)


def encode_fill_ring(proj_pts: list[tuple[float, float]]) -> str:
    return encode_rel_chain(proj_pts, close=True)


def encode_coast_runs(deg_pts: list[tuple[float, float]], proj_pts: list[tuple[float, float]]) -> list[str]:
    n = len(deg_pts)
    if n < 2:
        return []
    keep = [not is_on_clip_edge(deg_pts[i], deg_pts[(i + 1) % n]) for i in range(n)]
    if not any(keep):
        return []
    if all(keep):
        f_str = encode_rel_chain(proj_pts, close=True)
        return [f_str] if f_str else []

    start = 0
    for i in range(n):
        if keep[i] and not keep[(i - 1) % n]:
            start = i
            break
    runs: list[str] = []
    i = 0
    while i < n:
        idx = (start + i) % n
        if not keep[idx]:
            i += 1
            continue
        run_pts: list[tuple[float, float]] = [proj_pts[idx]]
        while i < n and keep[(start + i) % n]:
            nxt = (start + i + 1) % n
            run_pts.append(proj_pts[nxt])
            i += 1
        r_str = encode_rel_chain(run_pts, close=False)
        if r_str:
            runs.append(r_str)
    return runs


def process_ring(
    raw_ring: list[list[float]],
    is_hole: bool,
    eps_global: float,
    eps_hotspot: float,
) -> list[tuple[list[tuple[float, float]], list[tuple[float, float]]]]:
    pts = strip_closing(raw_ring)
    if len(pts) < 3:
        return []
    if is_hole:
        x0, x1, y0, y1 = ring_bbox_deg(pts)
        if (x1 - x0) * (y1 - y0) < 2.0:
            return []

    lat_clipped = clip_lat(pts)
    if len(lat_clipped) < 3:
        return []

    halves: list[list[tuple[float, float]]] = []
    east = clip_edge(lat_clipped, lambda p: p[0] >= LON_MIN, lambda a, b: intersect_lon(a, b, LON_MIN))
    if len(east) >= 3:
        halves.append(east)
    west = clip_edge(lat_clipped, lambda p: p[0] <= LON_MIN, lambda a, b: intersect_lon(a, b, LON_MIN))
    if len(west) >= 3:
        halves.append([(p[0] + 360.0, p[1]) for p in west])

    results: list[tuple[list[tuple[float, float]], list[tuple[float, float]]]] = []
    for h in halves:
        hot = in_hotspot(h)
        min_area = 0.05 if hot else 1.2
        if is_hole:
            min_area = 0.6
        eps = eps_hotspot if hot else eps_global

        raw_proj = [project(p[1], p[0]) for p in h]
        area = abs(signed_area(raw_proj))
        if area < min_area:
            continue

        simp = simplify_ring_keeping_edges(h, eps)
        if len(simp) < 3:
            continue
        proj = [project(p[1], p[0]) for p in simp]
        if abs(signed_area(proj)) < (0.03 if hot else 0.7):
            continue
        results.append((simp, proj))
    return results


def build_paths(geojson_path: pathlib.Path, eps_global: float, eps_hotspot: float):
    data = json.loads(geojson_path.read_text(encoding="utf-8"))
    polygons: list[list[list[list[float]]]] = []
    for feat in data.get("features", []):
        geom = feat.get("geometry") or {}
        gtype = geom.get("type")
        coords = geom.get("coordinates") or []
        if gtype == "Polygon":
            polygons.append(coords)
        elif gtype == "MultiPolygon":
            polygons.extend(coords)

    unclip_subpaths: list[str] = []
    clip_fill_subpaths: list[str] = []
    clip_coast_subpaths: list[str] = []
    max_dx = 0.0
    ext_count = 0
    hole_count = 0
    americas_check = {"na": 0, "sa": 0, "gl": 0}

    for poly in polygons:
        if not poly:
            continue
        for r_idx, raw_ring in enumerate(poly):
            is_hole = r_idx > 0
            chunks = process_ring(raw_ring, is_hole, eps_global, eps_hotspot)
            for deg_pts, proj_pts in chunks:
                f_str = encode_fill_ring(proj_pts)
                if not f_str:
                    continue
                for i in range(len(proj_pts) - 1):
                    dx = abs(proj_pts[i + 1][0] - proj_pts[i][0])
                    if dx > max_dx:
                        max_dx = dx
                if not is_hole:
                    xs = [p[0] for p in deg_pts]
                    ys = [p[1] for p in deg_pts]
                    area_deg = abs(signed_area(deg_pts))
                    if area_deg > 100 and min(xs) < -60 and max(ys) > 35:
                        americas_check["na"] += 1
                    if area_deg > 100 and min(xs) < -55 and min(ys) < -20:
                        americas_check["sa"] += 1
                    if area_deg > 100 and min(xs) < -30 and max(ys) > 70:
                        americas_check["gl"] += 1
                n = len(deg_pts)
                has_edge = any(is_on_clip_edge(deg_pts[i], deg_pts[(i + 1) % n]) for i in range(n))
                if has_edge:
                    clip_fill_subpaths.append(f_str)
                    clip_coast_subpaths.extend(encode_coast_runs(deg_pts, proj_pts))
                else:
                    unclip_subpaths.append(f_str)
                if is_hole:
                    hole_count += 1
                else:
                    ext_count += 1

    return (
        "".join(unclip_subpaths),
        "".join(clip_fill_subpaths),
        "".join(clip_coast_subpaths),
        ext_count,
        hole_count,
        max_dx,
        americas_check,
    )


def check_coast_jumps(coast_d: str) -> float:
    import re
    num_re = re.compile(r"-?(?:\d+\.?\d*|\.\d+)")
    max_dx = 0.0
    for subpath in coast_d.split("M"):
        if not subpath:
            continue
        if "l" in subpath:
            head, tail = subpath.split("l", 1)
            tail = tail.rstrip("Z")
            deltas = [float(x) for x in num_re.findall(tail)]
            for i in range(0, len(deltas) - 1, 2):
                dx = abs(deltas[i])
                if dx > max_dx:
                    max_dx = dx
        else:
            body = subpath.rstrip("Z")
            coords = [tuple(map(float, pair.split(" "))) for pair in body.split("L") if pair]
            for i in range(len(coords) - 1):
                dx = abs(coords[i + 1][0] - coords[i][0])
                if dx > max_dx:
                    max_dx = dx
    return max_dx


def write_ts(unclip_d: str, clip_fill_d: str, clip_coast_d: str) -> None:
    content = f"""// Auto-generated by scripts/build_world_land.py from Natural Earth 10m Land.
// Pacific-intact Miller Cylindrical projection (lon -115..245, lat -58..80).
// Do not edit manually; re-run `python -X utf8 scripts/build_world_land.py`.

export const ATLAS_VIEW_W = {int(VIEW_W)};
export const ATLAS_VIEW_H = {int(VIEW_H)};
export const ATLAS_LON_MIN = {int(LON_MIN)};
export const ATLAS_LAT_MIN = {int(LAT_MIN)};
export const ATLAS_LAT_MAX = {int(LAT_MAX)};

const MY_MAX = {MY_MAX:.10f};
const MY_SPAN = {MY_SPAN:.10f};

export function millerY(latDeg: number): number {{
  const c = Math.max(-85, Math.min(85, latDeg));
  return 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * ((c * Math.PI) / 180)));
}}

export function normalizeAtlasLon(lonDeg: number): number {{
  let v = ((((lonDeg + 180) % 360) + 360) % 360) - 180;
  if (v < ATLAS_LON_MIN) v += 360;
  return v;
}}

export function projectLatLon(latDeg: number, lonDeg: number): [number, number] {{
  const lon = normalizeAtlasLon(lonDeg);
  const x = ((lon - ATLAS_LON_MIN) / 360) * ATLAS_VIEW_W;
  const y = ((MY_MAX - millerY(latDeg)) / MY_SPAN) * ATLAS_VIEW_H;
  return [x, y];
}}

export const WORLD_LAND_UNCLIPPED_D = {json.dumps(unclip_d)};

export const WORLD_LAND_CLIPPED_FILL_D = {json.dumps(clip_fill_d)};

export const WORLD_LAND_CLIPPED_COAST_D = {json.dumps(clip_coast_d)};
"""
    OUT_FILE.write_bytes(content.encode("utf-8"))


def main() -> int:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass

    default_geo = pathlib.Path(os.environ.get("TEMP", "/tmp")) / "ne_10m_land.geojson"
    geo_path = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else default_geo
    if not geo_path.is_file():
        print(
            f"ERROR: Natural Earth 10m Land GeoJSON not found at {geo_path}",
            file=sys.stderr,
        )
        return 1

    # HD detail (~4.5 km in battle hotspots) using compact relative path encoding (budget <= 250 KB raw)
    candidates = [
        (0.28, 0.045),
        (0.34, 0.055),
        (0.42, 0.065),
        (0.50, 0.080),
    ]
    chosen = None
    for eps_g, eps_h in candidates:
        u_d, cf_d, cc_d, ext_n, hole_n, ring_dx, am = build_paths(geo_path, eps_g, eps_h)
        est_bytes = len(u_d) + len(cf_d) + len(cc_d) + 960
        print(
            f"try eps=({eps_g},{eps_h}): ext={ext_n}, holes={hole_n}, "
            f"u={len(u_d)//1024}KB cf={len(cf_d)//1024}KB cc={len(cc_d)//1024}KB "
            f"est={est_bytes//1024}KB americas={am}"
        )
        chosen = (u_d, cf_d, cc_d, ext_n, hole_n, ring_dx, am, eps_g, eps_h)
        if est_bytes <= 250_000:
            break

    u_d, cf_d, cc_d, ext_n, hole_n, ring_dx, am, eps_g, eps_h = chosen
    if am["na"] < 1 or am["sa"] < 1 or am["gl"] < 1:
        print(f"ERROR: missing major landmass(es): {am}", file=sys.stderr)
        return 1
    coast_dx = max(check_coast_jumps(u_d), check_coast_jumps(cc_d))
    if coast_dx > 200.0:
        print(f"ERROR: wraparound jump detected: max |dx| = {coast_dx:.1f}", file=sys.stderr)
        return 1

    write_ts(u_d, cf_d, cc_d)
    sz = OUT_FILE.stat().st_size
    print(
        f"Wrote {OUT_FILE.relative_to(ROOT).as_posix()}: {sz:,} bytes ({sz/1024:.1f} KB) | "
        f"view={int(VIEW_W)}x{int(VIEW_H)} | eps=({eps_g},{eps_h}) | "
        f"ext={ext_n} holes={hole_n} | americas={am} | "
        f"max ring |dx|={ring_dx:.1f}, max coast |dx|={coast_dx:.1f}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
