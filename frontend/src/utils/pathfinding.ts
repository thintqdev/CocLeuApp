
interface Point {
  x: number;
  y: number;
}

interface Zone {
  id: number;
  x: number;
  y: number;
  width: number;
  length: number;
  type: string;
}

const GRID_SIZE = 0.25; // Nới lưới lên 25cm (4 cells/meter) để giảm tải và dễ lách hơn

function getZoneBounds(zone: Zone) {
  // Use Round to map closest grid cells, reduces artificial bloating of obstacles
  const left = Math.round(zone.x / GRID_SIZE);
  const top = Math.round(zone.y / GRID_SIZE);
  const right = Math.round((zone.x + zone.width) / GRID_SIZE);
  const bottom = Math.round((zone.y + zone.length) / GRID_SIZE);
  return { left, top, right, bottom };
}

function buildGrid(rows: number, cols: number, zones: Zone[]): number[][] {
  const grid: number[][] = Array(rows).fill(0).map(() => Array(cols).fill(0));

  // Pass 1: Mark Obstacles
  zones.forEach(zone => {
    const isWalkable = ['PATH', 'LOBBY', 'EMPTY'].includes(zone.type);
    if (!isWalkable) {
      const { left, top, right, bottom } = getZoneBounds(zone);
      for (let r = top; r < bottom; r++) {
        for (let c = left; c < right; c++) {
          if (r >= 0 && r < rows && c >= 0 && c < cols) {
            grid[r][c] = 1;
          }
        }
      }
    }
  });

  // Pass 2: Mark Explicit Paths (Overlay)
  zones.forEach(zone => {
    const isWalkable = ['PATH', 'LOBBY'].includes(zone.type);
    if (isWalkable) {
      const { left, top, right, bottom } = getZoneBounds(zone);
      for (let r = top; r < bottom; r++) {
        for (let c = left; c < right; c++) {
          if (r >= 0 && r < rows && c >= 0 && c < cols) {
            grid[r][c] = 0; 
          }
        }
      }
    }
  });
  
  return grid;
}

function findBestAccessPoint(zone: Zone, targetCenter: Point, grid: number[][], rows: number, cols: number): Point {
  const { left, top, right, bottom } = getZoneBounds(zone);
  
  const candidates: Point[] = [];
  
  // Helper to add valid candidates (checked against grid)
  const tryAdd = (x: number, y: number) => {
    if (x >= 0 && x < cols && y >= 0 && y < rows) {
      if (grid[y][x] === 0) candidates.push({ x, y });
    }
  };

  // Scan boundary + 1 layer out
  for (let c = left; c < right; c++) { tryAdd(c, top - 1); tryAdd(c, bottom); }
  for (let r = top; r < bottom; r++) { tryAdd(left - 1, r); tryAdd(right, r); }

  // Fallback: If no free neighbors, accept blocked borders (we will drill later)
  if (candidates.length === 0) {
      const forceAdd = (x: number, y: number) => {
        if (x >= 0 && x < cols && y >= 0 && y < rows) candidates.push({ x, y });
      };
      for (let c = left; c < right; c++) { forceAdd(c, top - 1); forceAdd(c, bottom); }
      for (let r = top; r < bottom; r++) { forceAdd(left - 1, r); forceAdd(right, r); }
      
      if (candidates.length === 0) return { x: Math.round((left+right)/2), y: Math.round((top+bottom)/2) };
  }

  // Optimize: Find candidate closest to target
  return candidates.reduce((closest, curr) => {
    const distCurr = Math.abs(curr.x - targetCenter.x) + Math.abs(curr.y - targetCenter.y);
    const distClosest = Math.abs(closest.x - targetCenter.x) + Math.abs(closest.y - targetCenter.y);
    return distCurr < distClosest ? curr : closest;
  });
}

// Drill function: Connect blocked point to nearest Open Space
function connectToOpenSpace(node: Point, grid: number[][], rows: number, cols: number) {
  if (grid[node.y] && grid[node.y][node.x] === 0) return; // Already free

  const queue: { pt: Point, path: Point[] }[] = [{ pt: node, path: [node] }];
  const visited = new Set<string>();
  visited.add(`${node.x},${node.y}`);

  let bestPath: Point[] | null = null;

  while(queue.length > 0) {
      const { pt, path } = queue.shift()!;
      
      if(path.length > 15) continue; // Limit drilling distance (3-4 meters)

      if (grid[pt.y][pt.x] === 0) {
          bestPath = path;
          break;
      }

      const neighbors = [
          {x: pt.x+1, y: pt.y}, {x: pt.x-1, y: pt.y}, {x: pt.x, y: pt.y+1}, {x: pt.x, y: pt.y-1}
      ];
      for(const n of neighbors) {
          if(n.x>=0 && n.x<cols && n.y>=0 && n.y<rows && !visited.has(`${n.x},${n.y}`)) {
              visited.add(`${n.x},${n.y}`);
              queue.push({ pt: n, path: [...path, n] });
          }
      }
  }

  if (bestPath) {
      bestPath.forEach(p => grid[p.y][p.x] = 0);
  } else {
      // Emergency: Force clear specific spot
      grid[node.y][node.x] = 0;
  }
}

export const getAccessPoint = (
  floorWidth: number,
  floorLength: number,
  zones: Zone[],
  zoneId: number,
  targetZoneId?: number | null
): { x: number, y: number } | null => {
  const cols = Math.ceil(floorWidth / GRID_SIZE) + 4;
  const rows = Math.ceil(floorLength / GRID_SIZE) + 4;
  const grid = buildGrid(rows, cols, zones);

  const zone = zones.find(z => z.id === zoneId);
  if (!zone) return null;

  let targetCenter: Point;
  if (targetZoneId) {
    const tZone = zones.find(z => z.id === targetZoneId);
    if (tZone) {
      const tBounds = getZoneBounds(tZone);
      targetCenter = { x: (tBounds.left + tBounds.right) / 2, y: (tBounds.top + tBounds.bottom) / 2 };
    } else {
      targetCenter = { x: cols / 2, y: rows / 2 }; 
    }
  } else {
    targetCenter = { x: cols / 2, y: rows / 2 };
  }

  const pt = findBestAccessPoint(zone, targetCenter, grid, rows, cols);
  
  return {
    x: pt.x * GRID_SIZE + GRID_SIZE/2,
    y: pt.y * GRID_SIZE + GRID_SIZE/2
  };
};

export const findPath = (
  floorWidth: number,
  floorLength: number,
  zones: Zone[],
  startZoneId: number,
  endZoneId: number
): Point[] => {
  const cols = Math.ceil(floorWidth / GRID_SIZE) + 4;
  const rows = Math.ceil(floorLength / GRID_SIZE) + 4;
  const grid = buildGrid(rows, cols, zones);

  const startZone = zones.find(z => z.id === startZoneId);
  const endZone = zones.find(z => z.id === endZoneId);
  if (!startZone || !endZone) return [];

  const tBounds = getZoneBounds(endZone);
  const endCenter = { x: (tBounds.left + tBounds.right) / 2, y: (tBounds.top + tBounds.bottom) / 2 };

  const sBounds = getZoneBounds(startZone);
  const startCenter = { x: (sBounds.left + sBounds.right) / 2, y: (sBounds.top + sBounds.bottom) / 2 };

  const startNode = findBestAccessPoint(startZone, endCenter, grid, rows, cols);
  const endNode = findBestAccessPoint(endZone, startCenter, grid, rows, cols);

  // Apply Drill to escape blocked zones
  connectToOpenSpace(startNode, grid, rows, cols);
  connectToOpenSpace(endNode, grid, rows, cols);

  // A* Algorithm
  const openSet: Point[] = [startNode];
  const cameFrom = new Map<string, Point>();
  const gScore = new Map<string, number>();
  gScore.set(`${startNode.x},${startNode.y}`, 0);
  const fScore = new Map<string, number>();
  fScore.set(`${startNode.x},${startNode.y}`, heuristic(startNode, endNode));
  const explored = new Set<string>();

  while (openSet.length > 0) {
    openSet.sort((a: Point, b: Point) => {
      const fA = fScore.get(`${a.x},${a.y}`) || Infinity;
      const fB = fScore.get(`${b.x},${b.y}`) || Infinity;
      return fA - fB;
    });

    const current = openSet.shift()!;
    if (current.x === endNode.x && current.y === endNode.y) {
      return reconstructPath(cameFrom, current, GRID_SIZE);
    }
    
    // Safety break
    if (explored.size > 5000) break; // Grid 9600 cells?

    explored.add(`${current.x},${current.y}`);

    const neighbors = [
      { x: current.x + 1, y: current.y }, { x: current.x - 1, y: current.y },
      { x: current.x, y: current.y + 1 }, { x: current.x, y: current.y - 1 }
    ];

    for (const n of neighbors) {
      if (n.x < 0 || n.x >= cols || n.y < 0 || n.y >= rows) continue;
      if (grid[n.y][n.x] === 1) continue; // STRICT OBSTACLE CHECK
      
      const nKey = `${n.x},${n.y}`;
      if (explored.has(nKey)) continue;

      const tentativeGScore = (gScore.get(`${current.x},${current.y}`) || Infinity) + 1;
      if (tentativeGScore < (gScore.get(nKey) || Infinity)) {
        cameFrom.set(nKey, current);
        gScore.set(nKey, tentativeGScore);
        fScore.set(nKey, tentativeGScore + heuristic(n, endNode));
        if (!openSet.some(p => p.x === n.x && p.y === n.y)) openSet.push(n);
      }
    }
  }

  // Final Fallback: Manhattan Path (Last Resort)
  // If A* failed, we assume connectivity issue. We draw a 'flight' path.
  // This satisfies user request "dọc ngang cũng được".
  const fallback = [
      startNode,
      { x: startNode.x, y: endNode.y }, // Corner L-shape
      endNode
  ];
  return fallback.map(p => ({ x: p.x * GRID_SIZE + GRID_SIZE/2, y: p.y * GRID_SIZE + GRID_SIZE/2 }));
};

function heuristic(a: Point, b: Point) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function reconstructPath(cameFrom: Map<string, Point>, current: Point, gridSize: number): Point[] {
  const totalPath = [current];
  let curr = current;
  while (cameFrom.has(`${curr.x},${curr.y}`)) {
    curr = cameFrom.get(`${curr.x},${curr.y}`)!;
    totalPath.unshift(curr);
  }
  return totalPath.map(p => ({ x: p.x * gridSize + gridSize/2, y: p.y * gridSize + gridSize/2 }));
}
