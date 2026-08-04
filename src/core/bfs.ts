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

export function runBFS(grid: GridData): SearchResult {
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

  const queue: Position[] = [start];
  const explored = new Set<string>();
  const parent = new Map<string, Position>();
  const trace: TraceStep[] = [];
  const costMap = new Map<string, number>();
  
  costMap.set(posToString(start), 0);
  
  const inQueue = new Set<string>();
  inQueue.add(posToString(start));

  let found = false;

  while (queue.length > 0) {
    // Record trace state BEFORE processing
    trace.push({
      current: null, // Will set below
      frontier: queue.slice(),
      explored: Array.from(explored).map(s => {
        const [r, c] = s.split(',').map(Number);
        return [r, c] as Position;
      })
    });

    const current = queue.shift()!;
    const currStr = posToString(current);
    
    // In BFS, a cell is explored when removed from frontier
    explored.add(currStr);
    
    // Update trace to show current processing node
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

          if (!explored.has(nextStr) && !inQueue.has(nextStr)) {
            queue.push(nextPos);
            inQueue.add(nextStr);
            parent.set(nextStr, current);
            
            const stepCost = nextCell === 'G' ? 1 : parseInt(nextCell, 10);
            costMap.set(nextStr, costMap.get(currStr)! + stepCost);
          }
        }
      }
    }
  }

  // Record final state
  trace.push({
    current: null,
    frontier: queue.slice(),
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
  let totalCost = 0;
  
  while (curr) {
    const pos = curr.split(',').map(Number) as Position;
    path.push(pos);
    const parentPos = parent.get(curr);
    
    // Calculate cost by summing up nodes on path (excluding start)
    const cellValue = grid[pos[0]][pos[1]];
    if (cellValue === 'G') {
      totalCost += 1;
    } else if (cellValue !== 'S' && cellValue !== '#') {
      totalCost += parseInt(cellValue, 10);
    }
    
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
    totalCost,
    exploredCount: explored.size,
    trace
  };
}
