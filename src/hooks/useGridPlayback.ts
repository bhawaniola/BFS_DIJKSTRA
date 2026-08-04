import { useState, useEffect, useRef, useCallback } from 'react';
import type { SearchResult, TraceStep } from '../core/types';

export function useGridPlayback(searchResult: SearchResult | null, initialSpeedMs: number = 200) {
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(initialSpeedMs);
  
  const currentTraceStep: TraceStep | null = searchResult && searchResult.trace && searchResult.trace.length > 0 
    ? searchResult.trace[currentStepIndex] 
    : null;

  const timerRef = useRef<number | null>(null);

  const stepForward = useCallback(() => {
    if (searchResult && currentStepIndex < searchResult.trace.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      setIsPlaying(false);
    }
  }, [searchResult, currentStepIndex]);

  const stepBackward = useCallback(() => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  }, [currentStepIndex]);

  const reset = useCallback(() => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, []);

  const play = useCallback(() => {
    if (searchResult && currentStepIndex < searchResult.trace.length - 1) {
      setIsPlaying(true);
    }
  }, [searchResult, currentStepIndex]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setTimeout(() => {
        stepForward();
      }, speedMs);
    }
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [isPlaying, currentStepIndex, speedMs, stepForward]);

  useEffect(() => {
    reset();
  }, [searchResult, reset]);

  return {
    currentStepIndex,
    currentTraceStep,
    isPlaying,
    speedMs,
    setSpeedMs,
    stepForward,
    stepBackward,
    play,
    pause,
    reset,
    totalSteps: searchResult?.trace.length ?? 0
  };
}
