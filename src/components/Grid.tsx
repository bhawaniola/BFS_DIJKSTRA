import React from 'react';
import type { GridData, TraceStep, Position } from '../core/types';

interface GridProps {
  grid: GridData;
  traceStep: TraceStep | null;
  finalPath: Position[] | null;
}

export const Grid: React.FC<GridProps> = ({ grid, traceStep, finalPath }) => {
  if (!grid || grid.length === 0) return null;

  const rows = grid.length;
  const cols = grid[0].length;

  const isFrontier = (r: number, c: number) => {
    return traceStep?.frontier.some(p => p[0] === r && p[1] === c);
  };

  const isExplored = (r: number, c: number) => {
    return traceStep?.explored.some(p => p[0] === r && p[1] === c);
  };

  const isPath = (r: number, c: number) => {
    return finalPath?.some(p => p[0] === r && p[1] === c);
  };

  const isCurrent = (r: number, c: number) => {
    return traceStep?.current && traceStep.current[0] === r && traceStep.current[1] === c;
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-2 sm:p-4 bg-gray-800 rounded-lg overflow-auto">
      <div 
        className="grid gap-[1px] sm:gap-1 w-full max-h-full"
        style={{
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          aspectRatio: `${cols} / ${rows}`
        }}
      >
        {grid.map((row, r) => (
          row.map((cell, c) => {
            let bgColor = "bg-white"; 
            let textColor = "text-gray-800";
            
            if (cell === '#') bgColor = "bg-gray-600";
            else if (cell === 'S') { bgColor = "bg-purple-500"; textColor = "text-white font-bold"; }
            else if (cell === 'G') { bgColor = "bg-red-500"; textColor = "text-white font-bold"; }
            
            if (isPath(r, c) && cell !== 'S' && cell !== 'G') bgColor = "bg-yellow-400";
            else if (isCurrent(r, c) && cell !== 'S' && cell !== 'G') bgColor = "bg-pink-400";
            else if (isExplored(r, c) && cell !== 'S' && cell !== 'G') bgColor = "bg-green-400";
            else if (isFrontier(r, c) && cell !== 'S' && cell !== 'G') bgColor = "bg-blue-400";

            return (
              <div
                key={`${r}-${c}`}
                className={`flex items-center justify-center rounded-sm transition-colors duration-100 shadow-sm border border-black/10 ${bgColor} ${textColor} text-[10px] sm:text-xs md:text-sm lg:text-base font-semibold min-h-[1.5rem]`}
              >
                {cell !== '#' ? cell : ''}
              </div>
            );
          })
        ))}
      </div>
    </div>
  );
};
