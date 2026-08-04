export type Position = [number, number]; // [row, col]
export type GridCell = 'S' | 'G' | '#' | '1'|'2'|'3'|'4'|'5'|'6'|'7'|'8'|'9';
export type GridData = GridCell[][];

export interface ValidationResult {
  valid: boolean;
  errorCode?: 'START_COUNT' | 'GOAL_COUNT' | 'INVALID_SYMBOL' | 'INVALID_SIZE';
  message?: string;
}

export interface TraceStep {
  current: Position | null;
  frontier: Position[];
  explored: Position[];
}

export interface SearchResult {
  status: 'path_found' | 'unreachable';
  path: Position[];
  moves: number | null;
  totalCost: number | null;
  exploredCount: number;
  trace: TraceStep[];
}

export interface Scenario {
  name: string;
  grid: string[];
}
