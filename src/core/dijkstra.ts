import type { GridData, Position, SearchResult, TraceStep } from './types';

const DIRS = [
  [-1, 0], // up
  [0, 1],  // right
  [1, 0],  // down
  [0, -1]  // left
];

function posToString(p: Position): string {
  return `${p[0]},${p[1]}`;
}

interface PQElement {
  pos: Position;
  cost: number;
  insertOrder: number;
}

export function runDijkstra(grid: GridData): SearchResult {
  const rows = grid.length;
  const cols = grid[0].length;
  let start: Position | null = null;
  let goal: Position | null = null;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 'S') start = [r, c];
      if (grid[r][c] === 'G') goal = [r, c];
    }
  }

  if (!start || !goal) throw new Error("Start or goal not found");

  const pq: PQElement[] = [];
  let insertCounter = 0;
  
  pq.push({ pos: start, cost: 0, insertOrder: insertCounter++ });
  
  const explored = new Set<string>();
  const parent = new Map<string, Position>();
  const bestCost = new Map<string, number>();
  bestCost.set(posToString(start), 0);
  
  const trace: TraceStep[] = [];
  let found = false;

  while (pq.length > 0) {
    // Sort logic for Priority Queue (Dijkstra)
    pq.sort((a, b) => {
      if (a.cost !== b.cost) return a.cost - b.cost;
      return a.insertOrder - b.insertOrder;
    });

    const frontierPositions = pq.map(e => e.pos);
    
    trace.push({
      current: null,
      frontier: frontierPositions,
      explored: Array.from(explored).map(s => {
        const [r, c] = s.split(',').map(Number);
        return [r, c] as Position;
      })
    });

    const currentElem = pq.shift()!;
    const current = currentElem.pos;
    const currStr = posToString(current);
    
    // Skip stale entries
    if (explored.has(currStr)) continue;

    explored.add(currStr);
    trace[trace.length - 1].current = current;

    if (current[0] === goal[0] && current[1] === goal[1]) {
      found = true;
      break;
    }

    for (const [dr, dc] of DIRS) {
      const nr = current[0] + dr;
      const nc = current[1] + dc;

      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        const nextCell = grid[nr][nc];
        if (nextCell !== '#') {
          const nextPos: Position = [nr, nc];
          const nextStr = posToString(nextPos);
          
          let stepCost = 0;
          if (nextCell === 'G') stepCost = 1;
          else if (nextCell !== 'S') stepCost = parseInt(nextCell, 10);
          
          const newCost = currentElem.cost + stepCost;

          if (!explored.has(nextStr)) {
            const currentBest = bestCost.get(nextStr) ?? Infinity;
            // Only update if strictly less (keep first predecessor for equal cost ties)
            if (newCost < currentBest) {
              bestCost.set(nextStr, newCost);
              parent.set(nextStr, current);
              pq.push({ pos: nextPos, cost: newCost, insertOrder: insertCounter++ });
            }
          }
        }
      }
    }
  }

  // Record final state
  trace.push({
    current: null,
    frontier: pq.map(e => e.pos),
    explored: Array.from(explored).map(s => {
      const [r, c] = s.split(',').map(Number);
      return [r, c] as Position;
    })
  });

  if (!found) {
    return {
      status: 'unreachable',
      path: [],
      moves: null,
      totalCost: null,
      exploredCount: explored.size,
      trace
    };
  }

  const path: Position[] = [];
  let curr = posToString(goal);
  
  while (curr) {
    const pos = curr.split(',').map(Number) as Position;
    path.push(pos);
    const parentPos = parent.get(curr);
    
    if (parentPos) {
      curr = posToString(parentPos);
    } else {
      break;
    }
  }
  
  path.reverse();

  return {
    status: 'path_found',
    path,
    moves: path.length - 1,
    totalCost: bestCost.get(posToString(goal))!,
    exploredCount: explored.size,
    trace
  };
}
