import React, { useState, useEffect } from 'react';
import { SCENARIOS } from './core/scenarios';
import { parseGridStrings, validateGrid } from './core/validator';
import { runBFS } from './core/bfs';
import { runDijkstra } from './core/dijkstra';
import type { GridData, SearchResult } from './core/types';
import { useGridPlayback } from './hooks/useGridPlayback';
import { Grid } from './components/Grid';

function App() {
  const [selectedScenario, setSelectedScenario] = useState<keyof typeof SCENARIOS>('weighted_choice');
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<'BFS' | 'DIJKSTRA'>('BFS');
  
  const [gridInputText, setGridInputText] = useState<string>(SCENARIOS['weighted_choice'].join('\n'));
  const [gridData, setGridData] = useState<GridData>([]);
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const playback = useGridPlayback(searchResult, 100);

  // Load scenario when selected
  useEffect(() => {
    setGridInputText(SCENARIOS[selectedScenario].join('\n'));
  }, [selectedScenario]);

  // Re-run validation and algorithm when grid text or algorithm changes
  useEffect(() => {
    const lines = gridInputText.split('\n').filter(l => l.trim() !== '');
    if (lines.length === 0) {
      setErrorMsg('Grid cannot be empty');
      setSearchResult(null);
      setGridData([]);
      return;
    }
    const rawGrid = parseGridStrings(lines);
    setGridData(rawGrid);
    
    const validation = validateGrid(rawGrid);
    if (!validation.valid) {
      setErrorMsg(validation.message || 'Invalid Grid');
      setSearchResult(null);
      return;
    }
    
    setErrorMsg(null);
    
    try {
      const result = selectedAlgorithm === 'BFS' ? runBFS(rawGrid) : runDijkstra(rawGrid);
      setSearchResult(result);
    } catch (err: any) {
      setErrorMsg(err.message);
      setSearchResult(null);
    }
  }, [gridInputText, selectedAlgorithm]);

  const handleSpeedChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    playback.setSpeedMs(Number(e.target.value));
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl w-full flex flex-col lg:flex-row gap-6 lg:h-[80vh]">
        
        <div className="w-full lg:w-1/3 xl:w-1/4 flex flex-col gap-4 bg-gray-900 p-5 rounded-xl border border-gray-800 shadow-xl overflow-y-auto shrink-0">
          <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Robot Grid Lab</h1>
          
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-400">Scenario</label>
            <select 
              className="bg-gray-800 border border-gray-700 rounded p-2 text-white outline-none focus:border-blue-500"
              value={selectedScenario}
              onChange={(e) => setSelectedScenario(e.target.value as keyof typeof SCENARIOS)}
            >
              {Object.keys(SCENARIOS).map(key => (
                <option key={key} value={key}>{key}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-400">Algorithm</label>
            <div className="flex gap-2">
              <button 
                className={`flex-1 py-2 rounded text-sm font-medium transition-colors ${selectedAlgorithm === 'BFS' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                onClick={() => setSelectedAlgorithm('BFS')}
              >
                BFS
              </button>
              <button 
                className={`flex-1 py-2 rounded text-sm font-medium transition-colors ${selectedAlgorithm === 'DIJKSTRA' ? 'bg-emerald-600 text-white shadow-md' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                onClick={() => setSelectedAlgorithm('DIJKSTRA')}
              >
                Dijkstra
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2 flex-1 min-h-[150px]">
            <label className="text-sm font-semibold text-gray-400">Edit Grid</label>
            <textarea 
              className="w-full flex-1 bg-gray-800 border border-gray-700 rounded p-2 text-white font-mono text-sm resize-none outline-none focus:border-blue-500"
              value={gridInputText}
              onChange={(e) => setGridInputText(e.target.value)}
              spellCheck={false}
            />
          </div>

          {errorMsg ? (
            <div className="mt-2 p-4 bg-red-900/40 border border-red-500/50 rounded-lg text-red-200 shadow-inner">
              <h3 className="font-bold mb-1 text-red-300">Validation Error</h3>
              <p className="text-sm">{errorMsg}</p>
            </div>
          ) : (
            <div className="mt-2 flex flex-col gap-4 flex-1">
              <div className="bg-gray-800/80 p-4 rounded-xl border border-gray-700/50 shadow-inner flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-300">Playback</span>
                  <select className="bg-gray-900 border border-gray-600 rounded p-1 text-xs text-white" value={playback.speedMs} onChange={handleSpeedChange}>
                    <option value={300}>Slow</option>
                    <option value={100}>Normal</option>
                    <option value={20}>Fast</option>
                    <option value={0}>Instant</option>
                  </select>
                </div>
                
                <div className="flex gap-2 justify-center">
                  <button onClick={playback.reset} className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs font-medium transition-colors flex-1">Reset</button>
                  <button onClick={playback.stepBackward} disabled={playback.isPlaying || playback.currentStepIndex === 0} className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-1">Back</button>
                  {playback.isPlaying ? (
                    <button onClick={playback.pause} className="p-2 bg-amber-600 hover:bg-amber-500 rounded-lg font-bold text-xs shadow-md transition-colors flex-1">Pause</button>
                  ) : (
                    <button onClick={playback.play} disabled={playback.currentStepIndex >= playback.totalSteps - 1} className="p-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-bold text-xs shadow-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-1">Play</button>
                  )}
                  <button onClick={playback.stepForward} disabled={playback.isPlaying || playback.currentStepIndex >= playback.totalSteps - 1} className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-1">Step</button>
                </div>
                
                <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden mt-1 shadow-inner">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-200" 
                    style={{ width: `${playback.totalSteps > 1 ? (playback.currentStepIndex / (playback.totalSteps - 1)) * 100 : 0}%` }}
                  />
                </div>
              </div>

              <div className="bg-gray-800/80 p-4 rounded-xl border border-gray-700/50 shadow-inner flex-1 flex flex-col justify-center">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Results Summary</h3>
                <div className="flex justify-between items-center py-2 border-b border-gray-700/50">
                  <span className="text-gray-300 text-sm">Status</span>
                  <span className={`text-sm font-mono font-bold ${searchResult?.status === 'path_found' ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {searchResult?.status === 'unreachable' ? 'Unreachable' : searchResult ? 'Path Found' : '...'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-700/50">
                  <span className="text-gray-300 text-sm">Total Moves</span>
                  <span className="text-sm font-mono font-medium">{searchResult?.moves ?? '-'}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-700/50">
                  <span className="text-gray-300 text-sm">Total Cost</span>
                  <span className="text-sm font-mono font-medium">{searchResult?.totalCost ?? '-'}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-300 text-sm">Explored Cells</span>
                  <span className="text-sm font-mono font-medium">{searchResult?.exploredCount ?? '-'}</span>
                </div>
              </div>
              
              <div className="mt-auto">
                 <div className="flex gap-4 text-xs justify-center items-center text-gray-400">
                    <div className="flex items-center gap-1"><div className="w-3 h-3 bg-blue-400 rounded-sm"></div> Frontier</div>
                    <div className="flex items-center gap-1"><div className="w-3 h-3 bg-green-400 rounded-sm"></div> Explored</div>
                    <div className="flex items-center gap-1"><div className="w-3 h-3 bg-yellow-400 rounded-sm"></div> Path</div>
                 </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 bg-gray-900 rounded-xl border border-gray-800 shadow-xl overflow-hidden relative flex items-center justify-center p-2 sm:p-4 min-h-[50vh]">
          {!errorMsg && gridData.length > 0 && (
            <Grid 
              grid={gridData} 
              traceStep={playback.currentTraceStep}
              finalPath={(!playback.isPlaying && playback.currentStepIndex === playback.totalSteps - 1 && searchResult?.status === 'path_found') ? searchResult.path : null}
            />
          )}
        </div>

      </div>
    </div>
  );
}

export default App;
