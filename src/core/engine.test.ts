import { describe, it, expect } from 'vitest';
import { SCENARIOS } from './scenarios';
import { parseGridStrings, validateGrid } from './validator';
import { runBFS } from './bfs';
import { runDijkstra } from './dijkstra';

describe('Robot Grid Search Engine Tests', () => {
  describe('weighted_choice scenario', () => {
    const rawGrid = parseGridStrings(SCENARIOS['weighted_choice']);
    
    it('BFS prefers fewer moves through expensive terrain', () => {
      const result = runBFS(rawGrid);
      expect(result.status).toBe('path_found');
      expect(result.moves).toBe(8);
      expect(result.totalCost).toBe(64);
      expect(result.exploredCount).toBe(16);
      
      const expectedPathStr = JSON.stringify([[0,0], [0,1], [0,2], [0,3], [0,4],[0,5], [0,6], [0,7], [0,8]]);
      expect(JSON.stringify(result.path)).toBe(expectedPathStr);
    });

    it('Dijkstra prefers a longer low-cost route', () => {
      const result = runDijkstra(rawGrid);
      expect(result.status).toBe('path_found');
      expect(result.moves).toBe(10);
      expect(result.totalCost).toBe(10);
      expect(result.exploredCount).toBe(12);

      const expectedPathStr = JSON.stringify([[0,0], [1,0], [1,1], [1,2], [1,3],[1,4], [1,5], [1,6], [1,7], [1,8],[0,8]]);
      expect(JSON.stringify(result.path)).toBe(expectedPathStr);
    });
  });

  describe('equal_cost_tie scenario', () => {
    const rawGrid = parseGridStrings(SCENARIOS['equal_cost_tie']);
    
    it('BFS breaks ties using up, right, down, left', () => {
      const result = runBFS(rawGrid);
      expect(result.status).toBe('path_found');
      expect(result.moves).toBe(4);
      expect(result.totalCost).toBe(4);
      expect(result.exploredCount).toBe(9);
      
      const expectedPathStr = JSON.stringify([[0,0], [0,1], [0,2], [1,2], [2,2]]);
      expect(JSON.stringify(result.path)).toBe(expectedPathStr);
    });

    it('Dijkstra breaks ties using insertion order and first predecessor', () => {
      const result = runDijkstra(rawGrid);
      expect(result.status).toBe('path_found');
      expect(result.moves).toBe(4);
      expect(result.totalCost).toBe(4);
      expect(result.exploredCount).toBe(9);
      
      const expectedPathStr = JSON.stringify([[0,0], [0,1], [0,2], [1,2], [2,2]]);
      expect(JSON.stringify(result.path)).toBe(expectedPathStr);
    });
  });

  describe('unreachable scenario', () => {
    const rawGrid = parseGridStrings(SCENARIOS['unreachable']);
    
    it('BFS stops and returns unreachable', () => {
      const result = runBFS(rawGrid);
      expect(result.status).toBe('unreachable');
      expect(result.moves).toBeNull();
      expect(result.totalCost).toBeNull();
      expect(result.exploredCount).toBe(5);
      expect(result.path).toEqual([]);
    });

    it('Dijkstra stops and returns unreachable', () => {
      const result = runDijkstra(rawGrid);
      expect(result.status).toBe('unreachable');
      expect(result.moves).toBeNull();
      expect(result.totalCost).toBeNull();
      expect(result.exploredCount).toBe(5);
      expect(result.path).toEqual([]);
    });
  });

  describe('Validation Rules', () => {
    it('invalid_multiple_starts rejects multiple S markers', () => {
      const rawGrid = parseGridStrings(SCENARIOS['invalid_multiple_starts']);
      const result = validateGrid(rawGrid);
      expect(result.valid).toBe(false);
      expect(result.errorCode).toBe('START_COUNT');
      expect(result.message).toContain('exactly one start');
    });

    it('invalid_symbol rejects unknown characters like X', () => {
      const rawGrid = parseGridStrings(SCENARIOS['invalid_symbol']);
      const result = validateGrid(rawGrid);
      expect(result.valid).toBe(false);
      expect(result.errorCode).toBe('INVALID_SYMBOL');
      expect(result.message).toContain('Allowed symbols');
    });
  });
});
