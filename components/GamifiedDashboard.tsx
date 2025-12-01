import React from 'react';
import { Trophy, Target, TrendingUp, Flag, Activity, Crown, Star } from 'lucide-react';
import { UserStats } from '../types';

interface GamifiedDashboardProps {
  stats: UserStats;
  liveDistanceWalked?: number;
}

export const GamifiedDashboard: React.FC<GamifiedDashboardProps> = ({ stats, liveDistanceWalked = 0 }) => {
  const xpPercentage = (stats.xp / stats.xpToNextLevel) * 100;

  // Mock Data for graphs/trends since we don't have historical data structure yet
  const recentScores = [78, 75, 82, 74, 76];
  const strokesGained = "+1.2";

  return (
    <div className="space-y-6 w-full max-w-4xl mx-auto">
      
      {/* "The Black Card" - Golf Identity - Refined */}
      <div className="relative overflow-hidden rounded-xl bg-onyx-matte border border-white/5 shadow-2xl group transition-transform duration-700 hover:scale-[1.01]">
        {/* Subtle noise texture overlay */}
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>
        
        <div className="p-10 relative z-10 flex flex-col md:flex-row justify-between items-end gap-8">
            
            {/* Left: Player ID */}
            <div className="flex-1">
               <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full border border-zinc-700 bg-black flex items-center justify-center shadow-lg">
                      <Crown size={18} className="text-amber-600" />
                  </div>
                  <div>
                    <div className="text-[10px] tracking-[0.3em] font-bold text-zinc-500 uppercase mb-1">Current Index</div>
                    <div className="text-6xl font-serif text-white tracking-tighter italic tabular-nums leading-none">
                        {stats.handicap}
                    </div>
                  </div>
               </div>
               
               {/* Progress Bar - Ultra Thin */}
               <div className="space-y-3 max-w-md">
                 <div className="flex justify-between items-end">
                    <div className="text-[9px] text-zinc-600 font-bold tracking-[0.2em] uppercase">Tour Status: Level {stats.level}</div>
                    <div className="text-[10px] text-zinc-500 font-mono">{stats.xp} / {stats.xpToNextLevel} PTS</div>
                 </div>
                 <div className="h-[2px] w-full bg-zinc-800 relative rounded-full overflow-hidden">
                    <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-amber-800 via-amber-600 to-amber-400 shadow-[0_0_10px_rgba(217,119,6,0.5)]"
                    style={{ width: `${xpPercentage}%` }}
                    ></div>
                 </div>
               </div>
            </div>

            {/* Right: Recent Form (Sparkline) */}
            <div className="flex-shrink-0 text-right">
                <div className="text-[9px] text-zinc-600 font-bold tracking-[0.2em] uppercase mb-3">Last 5 Rounds</div>
                <div className="flex items-end gap-3 h-16">
                    {recentScores.map((score, i) => {
                        const height = Math.max(20, 100 - (score - 60) * 4); // simple normalization
                        return (
                            <div key={i} className="flex flex-col items-center gap-2 group/bar cursor-default">
                                <span className="text-[9px] text-zinc-500 opacity-0 group-hover/bar:opacity-100 transition-all duration-300 transform translate-y-2 group-hover/bar:translate-y-0">{score}</span>
                                <div 
                                    className={`w-4 rounded-sm transition-all duration-500 ${i === recentScores.length - 1 ? 'bg-amber-500 shadow-[0_0_15px_rgba(217,119,6,0.4)]' : 'bg-zinc-800 hover:bg-zinc-700'}`} 
                                    style={{ height: `${height}%` }}
                                ></div>
                            </div>
                        )
                    })}
                </div>
                <div className="text-[10px] text-emerald-500 mt-3 flex items-center justify-end gap-1.5 font-medium tracking-wide">
                    <TrendingUp size={12} /> Trending Down (Improving)
                </div>
            </div>
        </div>
      </div>

      {/* Pro Stats Grid - STRICT GOLF METRICS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/5 border border-white/5 rounded-xl overflow-hidden backdrop-blur-sm">
        
        {/* Driving Accuracy */}
        <div className="bg-black/80 p-6 hover:bg-zinc-900/80 transition-colors flex flex-col justify-between h-36 group">
          <div className="flex justify-between items-start">
             <span className="text-[9px] text-zinc-500 group-hover:text-zinc-300 uppercase tracking-widest font-bold transition-colors">Fairways</span>
             <Flag size={14} className="text-zinc-700 group-hover:text-amber-600 transition-colors" />
          </div>
          <div>
            <div className="text-3xl font-light text-white tracking-tighter tabular-nums">
              58<span className="text-sm text-zinc-600 font-serif italic ml-1">%</span>
            </div>
            <div className="text-[9px] text-zinc-600 mt-1 font-medium">Driving Acc.</div>
          </div>
        </div>

        {/* GIR */}
        <div className="bg-black/80 p-6 hover:bg-zinc-900/80 transition-colors flex flex-col justify-between h-36 group">
          <div className="flex justify-between items-start">
             <span className="text-[9px] text-zinc-500 group-hover:text-zinc-300 uppercase tracking-widest font-bold transition-colors">G.I.R.</span>
             <Target size={14} className="text-zinc-700 group-hover:text-amber-600 transition-colors" />
          </div>
          <div>
            <div className="text-3xl font-light text-white tracking-tighter tabular-nums">
              {stats.greenInRegulation}<span className="text-sm text-zinc-600 font-serif italic ml-1">%</span>
            </div>
            <div className="text-[9px] text-zinc-600 mt-1 font-medium">Greens Hit</div>
          </div>
        </div>

        {/* Strokes Gained */}
        <div className="bg-black/80 p-6 hover:bg-zinc-900/80 transition-colors flex flex-col justify-between h-36 group">
          <div className="flex justify-between items-start">
             <span className="text-[9px] text-zinc-500 group-hover:text-zinc-300 uppercase tracking-widest font-bold transition-colors">SG: Total</span>
             <Activity size={14} className="text-zinc-700 group-hover:text-emerald-500 transition-colors" />
          </div>
          <div>
            <div className="text-3xl font-light text-emerald-500 tracking-tighter tabular-nums drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]">
              {strokesGained}
            </div>
            <div className="text-[9px] text-zinc-600 mt-1 font-medium">vs. 10 Hcp</div>
          </div>
        </div>

        {/* Putting */}
        <div className="bg-black/80 p-6 hover:bg-zinc-900/80 transition-colors flex flex-col justify-between h-36 group">
          <div className="flex justify-between items-start">
             <span className="text-[9px] text-zinc-500 group-hover:text-zinc-300 uppercase tracking-widest font-bold transition-colors">Putting</span>
             <Trophy size={14} className="text-zinc-700 group-hover:text-amber-600 transition-colors" />
          </div>
          <div>
            <div className="text-3xl font-light text-white tracking-tighter tabular-nums">
              1.8<span className="text-sm text-zinc-600 font-serif italic ml-1">avg</span>
            </div>
            <div className="text-[9px] text-zinc-600 mt-1 font-medium">Putts per Hole</div>
          </div>
        </div>

      </div>
    </div>
  );
};