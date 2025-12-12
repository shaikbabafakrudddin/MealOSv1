import React, { useState, useEffect } from 'react';
import { Timer, Play, Pause, RotateCcw, AlertTriangle } from 'lucide-react';

interface TimerData {
  label: string;
  durationSec: number;
}

interface TimerBoardProps {
  timers: TimerData[];
}

interface ActiveTimerState {
  id: number;
  timeLeft: number;
  isActive: boolean;
  isFinished: boolean;
}

const TimerBoard: React.FC<TimerBoardProps> = ({ timers }) => {
  const [timerStates, setTimerStates] = useState<ActiveTimerState[]>(
    timers.map((_, idx) => ({
      id: idx,
      timeLeft: _.durationSec,
      isActive: false,
      isFinished: false
    }))
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTimerStates(prev => prev.map(t => {
        if (t.isActive && t.timeLeft > 0) {
          const newTime = t.timeLeft - 1;
          // Play sound on finish
          if (newTime === 0) {
             // Simple beep
             const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
             const osc = ctx.createOscillator();
             osc.type = 'square';
             osc.frequency.setValueAtTime(440, ctx.currentTime);
             osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
             osc.connect(ctx.destination);
             osc.start();
             osc.stop(ctx.currentTime + 0.5);
             return { ...t, timeLeft: 0, isActive: false, isFinished: true };
          }
          return { ...t, timeLeft: newTime };
        }
        return t;
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const toggleTimer = (idx: number) => {
    setTimerStates(prev => prev.map(t => {
      if (t.id === idx) {
        return { ...t, isActive: !t.isActive };
      }
      return t;
    }));
  };

  const resetTimer = (idx: number) => {
    setTimerStates(prev => prev.map(t => {
      if (t.id === idx) {
        return { ...t, isActive: false, timeLeft: timers[idx].durationSec, isFinished: false };
      }
      return t;
    }));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="mt-6 mb-4 rounded-lg overflow-hidden border border-chef-accent/50 bg-black/40 backdrop-blur-sm">
      <div className="bg-chef-accent/10 border-b border-chef-accent/30 p-2 px-4 flex items-center justify-between">
         <div className="flex items-center gap-2 text-chef-accent font-mono text-sm font-bold tracking-widest">
            <Timer size={16} />
            CHRONO-LINK COMMAND CENTER
         </div>
         <div className="text-[10px] text-chef-accent/70 uppercase">
             Sync Enabled
         </div>
      </div>
      
      <div className="p-4 grid gap-3 grid-cols-1 sm:grid-cols-2">
        {timers.map((timer, idx) => {
           const state = timerStates[idx];
           const progress = (state.timeLeft / timer.durationSec) * 100;
           
           return (
             <div key={idx} className={`relative p-3 rounded bg-chef-800/80 border transition-all ${state.isFinished ? 'border-chef-alert bg-chef-alert/10' : state.isActive ? 'border-chef-success bg-chef-success/5' : 'border-chef-700'}`}>
                
                {/* Progress Bar Background */}
                <div className="absolute bottom-0 left-0 h-1 bg-chef-700 w-full">
                    <div 
                      className={`h-full transition-all duration-1000 ${state.isFinished ? 'bg-chef-alert' : 'bg-chef-success'}`} 
                      style={{ width: `${progress}%` }}
                    />
                </div>

                <div className="flex items-center justify-between mb-2">
                   <span className="font-mono text-sm text-gray-300 font-bold truncate pr-2">{timer.label}</span>
                   <span className={`font-mono text-xl font-bold tracking-tighter ${state.isFinished ? 'text-chef-alert animate-pulse' : state.isActive ? 'text-white' : 'text-gray-500'}`}>
                      {formatTime(state.timeLeft)}
                   </span>
                </div>

                <div className="flex justify-end gap-2">
                   <button 
                     onClick={() => resetTimer(idx)}
                     className="p-1.5 rounded hover:bg-chef-700 text-gray-500 hover:text-white transition-colors"
                     title="Reset"
                   >
                      <RotateCcw size={14} />
                   </button>
                   <button 
                     onClick={() => toggleTimer(idx)}
                     disabled={state.isFinished && state.timeLeft === 0}
                     className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider transition-all ${
                        state.isActive 
                           ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/50' 
                           : 'bg-chef-accent/20 text-chef-accent border border-chef-accent/50 hover:bg-chef-accent hover:text-black'
                     }`}
                   >
                      {state.isActive ? <Pause size={12} /> : <Play size={12} />}
                      {state.isActive ? 'Halt' : 'Engage'}
                   </button>
                </div>
             </div>
           );
        })}
      </div>
    </div>
  );
};

export default TimerBoard;