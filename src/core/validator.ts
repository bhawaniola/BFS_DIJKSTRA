import type { GridData, ValidationResult } from './types';

export function validateGrid(grid: GridData): ValidationResult {
  if (!grid || grid.length < 2 || grid.length > 20) {
    return { valid: false, errorCode: 'INVALID_SIZE', message: 'Grid rows must be between 2 and 20.' };
  }
  
  let startCount = 0;
  let goalCount = 0;
  
  for (let r = 0; r < grid.length; r++) {
    const row = grid[r];
    if (row.length < 2 || row.length > 20) {
      return { valid: false, errorCode: 'INVALID_SIZE', message: 'Grid columns must be between 2 and 20.' };
    }
    for (let c = 0; c < row.length; c++) {
      const cell = row[c];
      if (cell === 'S') startCount++;
      else if (cell === 'G') goalCount++;
      else if (cell === '#') {}
      else if (cell >= '1' && cell <= '9') {}
      else {
        return { valid: false, errorCode: 'INVALID_SYMBOL', message: `Invalid symbol '${cell}' at [${r}, ${c}]. Allowed symbols are S, G, #, 1-9.` };
      }
    }
  }
  
  if (startCount !== 1) {
    return { valid: false, errorCode: 'START_COUNT', message: 'Grid must contain exactly one start (S).' };
  }
  if (goalCount !== 1) {
    return { valid: false, errorCode: 'GOAL_COUNT', message: 'Grid must contain exactly one goal (G).' };
  }
  
  return { valid: true };
}

export function parseGridStrings(rows: string[]): GridData {
  return rows.map(row => row.split('') as any[]);
}
