"""Generate src/data/floorplan.json with coherent corridor graph, 40 outlets, and 5 vacant units."""

from __future__ import annotations

import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "data" / "floorplan.json"


def generate() -> None:
    units: list[dict] = []

    # 45 unit slots arranged in clean unobstructed perimeter, spine, and north anchor zones
    west_z = [4.6, -1.0, -3.6, -6.2, -8.8, -11.4, -14.0, -16.6, -19.2, -21.8, -24.4, -27.0]
    east_z = [4.6, -1.0, -3.6, -6.2, -8.8, -11.4, -14.0, -16.6, -19.2, -21.8, -24.4, -27.0]
    spine_z = [0.5, -2.1, -7.2, -9.8, -16.0, -18.6, -24.0, -26.4]
    north_x = [-5.6, -2.8, 0.0, 2.8, 5.6]

    raw_slots: list[dict] = []
    for z in west_z:
        raw_slots.append({"x": -10.2, "z": z, "w": 2.0, "d": 2.2, "facing": "east", "corridorX": -6.5, "zone": "West Arcade"})
    for z in east_z:
        raw_slots.append({"x": 10.2, "z": z, "w": 2.0, "d": 2.2, "facing": "west", "corridorX": 6.5, "zone": "East Arcade"})
    for z in spine_z:
        raw_slots.append({"x": -3.7, "z": z, "w": 2.1, "d": 2.1, "facing": "east", "corridorX": 0.0, "zone": "Central Concourse West"})
    for z in spine_z:
        raw_slots.append({"x": 3.7, "z": z, "w": 2.1, "d": 2.1, "facing": "west", "corridorX": 0.0, "zone": "Central Concourse East"})
    for x in north_x:
        raw_slots.append({"x": x, "z": -29.2, "w": 2.2, "d": 2.0, "facing": "south", "corridorZ": -27.2, "zone": "North Culinary Anchor"})

    # Designate 5 prime vacant commercial units cleanly distributed across zones:
    # indices 11 (West North corner), 22 (East Atrium), 30 (West Spine Atrium), 38 (East Spine), 42 (North Anchor Center)
    vacant_indices = {10, 22, 30, 38, 42}

    nodes: dict[str, dict] = {}
    edges: list[dict] = []

    def add_node(nid: str, x: float, z: float, kind: str, label: str = "") -> None:
        nodes[nid] = {"id": nid, "x": round(x, 2), "y": 1.05, "z": round(z, 2), "kind": kind, "label": label}

    def add_edge(a: str, b: str, accessible: bool = True) -> None:
        na, nb = nodes[a], nodes[b]
        dist = round(math.hypot(na["x"] - nb["x"], na["z"] - nb["z"]), 3)
        edges.append({"from": a, "to": b, "weight": dist, "accessible": accessible})

    # Spine intersections along Z: entrances + cross-aisles
    z_crosses = [
        ("foyer", 3.5),
        ("bridge", -4.5),
        ("atrium_s", -13.0),
        ("atrium_n", -21.5),
        ("north", -27.4),
    ]
    # Entrances
    add_node("n_ent_main", 0.0, 6.5, "entrance", "Grand Central Portal (Bay 3)")
    add_node("n_ent_west", -11.4, 1.6, "entrance", "West Step-Free Ramp Entry")
    add_node("n_ent_east", 11.4, 1.6, "entrance", "East Concourse Entry")

    for tag, zc in z_crosses:
        add_node(f"n_w_{tag}", -6.5, zc, "corridor", f"West Arcade @ {tag}")
        add_node(f"n_c_{tag}", 0.0, zc, "corridor", f"Central Concourse @ {tag}")
        add_node(f"n_e_{tag}", 6.5, zc, "corridor", f"East Arcade @ {tag}")
        add_edge(f"n_w_{tag}", f"n_c_{tag}")
        add_edge(f"n_c_{tag}", f"n_e_{tag}")

    # Vertical corridor links
    for i in range(len(z_crosses) - 1):
        t1, _ = z_crosses[i]
        t2, _ = z_crosses[i + 1]
        add_edge(f"n_w_{t1}", f"n_w_{t2}")
        add_edge(f"n_c_{t1}", f"n_c_{t2}")
        add_edge(f"n_e_{t1}", f"n_e_{t2}")

    # Connect entrances & amenities
    add_edge("n_ent_main", "n_c_foyer")
    add_node("n_w_entry_jct", -6.5, 1.6, "corridor", "West Entry Junction")
    add_node("n_e_entry_jct", 6.5, 1.6, "corridor", "East Entry Junction")
    add_edge("n_ent_west", "n_w_entry_jct")
    add_edge("n_w_entry_jct", "n_w_foyer")
    add_edge("n_w_entry_jct", "n_w_bridge")
    add_edge("n_ent_east", "n_e_entry_jct")
    add_edge("n_e_entry_jct", "n_e_foyer")
    add_edge("n_e_entry_jct", "n_e_bridge")

    # Facilities
    add_node("n_fac_concierge", 0.0, 1.8, "facility", "Central Station Concierge")
    add_edge("n_fac_concierge", "n_c_foyer")
    add_node("n_fac_dining_s", 0.0, -8.8, "facility", "Heritage Courtyard Commons")
    add_edge("n_fac_dining_s", "n_c_bridge")
    add_edge("n_fac_dining_s", "n_c_atrium_s")
    add_node("n_fac_stage", 0.0, -14.5, "facility", "The Concourse Cultural Deck")
    add_edge("n_fac_stage", "n_c_atrium_s")
    add_node("n_fac_dining_n", 0.0, -18.5, "facility", "Clerestory Atrium Seating")
    add_edge("n_fac_dining_n", "n_fac_stage")
    add_edge("n_fac_dining_n", "n_c_atrium_n")
    add_node("n_fac_restroom_w", -9.2, -28.8, "facility", "West Accessible Restrooms")
    add_edge("n_fac_restroom_w", "n_w_north")
    add_node("n_fac_restroom_e", 9.2, -28.8, "facility", "East Restrooms & Family Lounge")
    add_edge("n_fac_restroom_e", "n_e_north")

    # Attach each unit booth to the nearest walkable corridor spine cleanly
    outlet_num = 1
    vacant_num = 1
    for idx, slot in enumerate(raw_slots):
        is_vacant = idx in vacant_indices
        if is_vacant:
            unit_code = f"V{vacant_num:02d}"
            object_name = f"Vacant_{unit_code}"
            vacant_num += 1
        else:
            unit_code = f"A{outlet_num:02d}"
            object_name = f"Outlet_{unit_code}"
            outlet_num += 1

        # Determine corridor anchor node
        if "corridorX" in slot:
            cx = slot["corridorX"]
            cz = slot["z"]
            node_id = f"n_unit_{unit_code}"
            add_node(node_id, cx, cz, "unit_front", unit_code)
            # Link to nearest two z_crosses along that X lane
            col = "w" if cx < -2 else ("e" if cx > 2 else "c")
            best = sorted(z_crosses, key=lambda item: abs(item[1] - cz))[:2]
            for tag, _ in best:
                add_edge(node_id, f"n_{col}_{tag}")
            cam_offset_x = 4.2 if slot["facing"] == "east" else -4.2
            cam_pos = [round(slot["x"] + cam_offset_x, 2), 4.8, round(slot["z"] + 2.8, 2)]
        else:
            cx = slot["x"]
            cz = slot["corridorZ"]
            node_id = f"n_unit_{unit_code}"
            add_node(node_id, cx, cz, "unit_front", unit_code)
            add_edge(node_id, "n_c_north")
            if cx < -1.5:
                add_edge(node_id, "n_w_north")
            elif cx > 1.5:
                add_edge(node_id, "n_e_north")
            cam_pos = [round(slot["x"], 2), 5.0, round(slot["z"] + 5.2, 2)]

        units.append({
            "unitId": unit_code,
            "objectName": object_name,
            "kind": "vacant" if is_vacant else "outlet",
            "zone": slot["zone"],
            "floor": "Ground Concourse",
            "position": [slot["x"], 1.05, slot["z"]],
            "size": [slot["w"], 2.9, slot["d"]],
            "facing": slot["facing"],
            "nodeId": node_id,
            "cameraPosition": cam_pos,
            "cameraTarget": [slot["x"], 2.3, slot["z"]],
        })

    # Seating islands inside central atrium (250 seats total across 14 table clusters)
    seating_clusters = [
        {"id": "seat_01", "x": -1.3, "z": -7.8, "seats": 18},
        {"id": "seat_02", "x": 1.3, "z": -7.8, "seats": 18},
        {"id": "seat_03", "x": -1.3, "z": -10.5, "seats": 18},
        {"id": "seat_04", "x": 1.3, "z": -10.5, "seats": 18},
        {"id": "seat_05", "x": -1.4, "z": -16.2, "seats": 22},
        {"id": "seat_06", "x": 1.4, "z": -16.2, "seats": 22},
        {"id": "seat_07", "x": -1.4, "z": -19.2, "seats": 22},
        {"id": "seat_08", "x": 1.4, "z": -19.2, "seats": 22},
        {"id": "seat_09", "x": -6.5, "z": -10.4, "seats": 14},
        {"id": "seat_10", "x": 6.5, "z": -10.4, "seats": 14},
        {"id": "seat_11", "x": -6.5, "z": -17.5, "seats": 16},
        {"id": "seat_12", "x": 6.5, "z": -17.5, "seats": 16},
        {"id": "seat_13", "x": -1.3, "z": -24.4, "seats": 15},
        {"id": "seat_14", "x": 1.3, "z": -24.4, "seats": 15},
    ]

    data = {
        "meta": {
            "complexBounds": {"minX": -12.0, "maxX": 12.0, "minZ": -30.5, "maxZ": 6.5},
            "totalUnits": len(units),
            "outletCount": outlet_num - 1,
            "vacantCount": vacant_num - 1,
            "totalSeats": sum(s["seats"] for s in seating_clusters),
            "isConceptual": True,
        },
        "corridors": [
            {"name": "Central Grand Concourse", "x": 0.0, "zStart": 6.5, "zEnd": -27.8, "width": 4.2},
            {"name": "West Arcade", "x": -6.5, "zStart": 5.0, "zEnd": -28.0, "width": 2.8},
            {"name": "East Arcade", "x": 6.5, "zStart": 5.0, "zEnd": -28.0, "width": 2.8},
            {"name": "Foyer Cross-Walk", "z": 3.5, "xStart": -8.8, "xEnd": 8.8, "width": 2.2},
            {"name": "Pavilion Bridge", "z": -4.5, "xStart": -8.8, "xEnd": 8.8, "width": 2.2},
            {"name": "Atrium South Promenade", "z": -13.0, "xStart": -8.8, "xEnd": 8.8, "width": 2.4},
            {"name": "Atrium North Promenade", "z": -21.5, "xStart": -8.8, "xEnd": 8.8, "width": 2.4},
            {"name": "North Culinary Lane", "z": -27.4, "xStart": -8.8, "xEnd": 8.8, "width": 2.2},
        ],
        "units": units,
        "seating": seating_clusters,
        "graph": {"nodes": list(nodes.values()), "edges": edges},
    }

    OUT.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(f"Floorplan generated: {outlet_num - 1} outlets, {vacant_num - 1} vacant units, {data['meta']['totalSeats']} seats, {len(nodes)} nodes, {len(edges)} edges.")


if __name__ == "__main__":
    generate()
