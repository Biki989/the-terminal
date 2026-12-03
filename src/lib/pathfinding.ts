import floorplan from "@/data/floorplan.json";

export interface NavNode {
  id: string;
  x: number;
  y: number;
  z: number;
  kind: string;
  label: string;
}

export interface RouteResult {
  found: boolean;
  distanceMetres: number;
  estimatedMinutes: number;
  nodeIds: string[];
  waypoints: [number, number, number][];
  directions: string[];
}

const nodeMap = new Map<string, NavNode>();
for (const n of floorplan.graph.nodes) {
  nodeMap.set(n.id, n as NavNode);
}

const adj = new Map<string, Array<{ to: string; weight: number; accessible: boolean }>>();
for (const n of floorplan.graph.nodes) {
  adj.set(n.id, []);
}
for (const e of floorplan.graph.edges) {
  adj.get(e.from)?.push({ to: e.to, weight: e.weight, accessible: e.accessible });
  adj.get(e.to)?.push({ to: e.from, weight: e.weight, accessible: e.accessible });
}

/**
 * Compute shortest walkable route along verified corridors via Dijkstra's algorithm.
 * Never cuts through walls, booths, or seating obstacles.
 */
export function findWalkableRoute(
  startNodeId: string,
  targetNodeId: string,
  accessibleOnly = false
): RouteResult {
  if (!nodeMap.has(startNodeId) || !nodeMap.has(targetNodeId)) {
    return {
      found: false,
      distanceMetres: 0,
      estimatedMinutes: 0,
      nodeIds: [],
      waypoints: [],
      directions: ["Selected navigation node is unavailable."],
    };
  }

  const dist = new Map<string, number>();
  const prev = new Map<string, string | null>();
  const unvisited = new Set<string>(nodeMap.keys());

  for (const id of unvisited) {
    dist.set(id, id === startNodeId ? 0 : Infinity);
    prev.set(id, null);
  }

  while (unvisited.size > 0) {
    let curr: string | null = null;
    let bestD = Infinity;
    for (const id of unvisited) {
      const d = dist.get(id) ?? Infinity;
      if (d < bestD) {
        bestD = d;
        curr = id;
      }
    }
    if (curr === null || bestD === Infinity || curr === targetNodeId) {
      break;
    }
    unvisited.delete(curr);

    for (const edge of adj.get(curr) ?? []) {
      if (accessibleOnly && !edge.accessible) continue;
      if (!unvisited.has(edge.to)) continue;
      const alt = bestD + edge.weight;
      if (alt < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, alt);
        prev.set(edge.to, curr);
      }
    }
  }

  const totalDist = dist.get(targetNodeId) ?? Infinity;
  if (!Number.isFinite(totalDist)) {
    return {
      found: false,
      distanceMetres: 0,
      estimatedMinutes: 0,
      nodeIds: [],
      waypoints: [],
      directions: ["No unobstructed corridor path found."],
    };
  }

  const pathIds: string[] = [];
  let step: string | null = targetNodeId;
  while (step) {
    pathIds.unshift(step);
    step = prev.get(step) ?? null;
  }

  const waypoints: [number, number, number][] = pathIds.map((id) => {
    const n = nodeMap.get(id)!;
    return [n.x, n.y + 0.14, n.z];
  });

  const directions: string[] = [];
  for (let i = 0; i < pathIds.length; i++) {
    const n = nodeMap.get(pathIds[i])!;
    if (i === 0) {
      directions.push(`Start at ${n.label || n.id}`);
    } else if (i === pathIds.length - 1) {
      directions.push(`Arrive at Unit ${n.label || n.id}`);
    } else if (n.kind === "corridor" && i % 2 === 1) {
      directions.push(`Continue along ${n.label.replace(" @ ", " — ")}`);
    }
  }

  const roundedDist = Math.round(totalDist * 10) / 10;
  return {
    found: true,
    distanceMetres: roundedDist,
    estimatedMinutes: Math.max(1, Math.ceil(roundedDist / 65)),
    nodeIds: pathIds,
    waypoints,
    directions,
  };
}

export function getNodeById(nodeId: string): NavNode | undefined {
  return nodeMap.get(nodeId);
}
