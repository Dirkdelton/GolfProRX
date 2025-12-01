import React, { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { BioMetrics } from '../types';

interface BioMonitorProps {
  onUpdate?: (metrics: BioMetrics) => void;
}

export const BioMonitor: React.FC<BioMonitorProps> = ({ onUpdate }) => {
  const [data, setData] = useState<{ time: number; hr: number }[]>([]);
  const [metrics, setMetrics] = useState<BioMetrics>({
    heartRate: 75,
    hrv: 45,
    focusScore: 88,
    stressLevel: 'LOW'
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => {
        const variation = Math.floor(Math.random() * 5) - 2;
        const newHr = Math.max(60, Math.min(180, prev.heartRate + variation));
        
        let stress: 'LOW' | 'MODERATE' | 'HIGH' = 'LOW';
        if (newHr > 100) stress = 'MODERATE';
        if (newHr > 130) stress = 'HIGH';

        const newMetrics = {
          heartRate: newHr,
          hrv: Math.max(20, Math.min(100, prev.hrv + (Math.random() * 4 - 2))),
          focusScore: Math.max(0, Math.min(100, stress === 'HIGH' ? prev.focusScore - 2 : prev.focusScore + 1)),
          stressLevel: stress
        };
        
        if (onUpdate) onUpdate(newMetrics);
        return newMetrics;
      });

      setData(prev => {
        const newData = [...prev, { time: Date.now(), hr: metrics.heartRate }];
        if (newData.length > 30) newData.shift();
        return newData;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [metrics.heartRate, onUpdate]);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6 px-1">
        <h3 className="text-zinc-500 font-medium flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase">
          <Activity className="w-3 h-3 text-amber-600" /> Biometrics
        </h3>
        <span className={`text-[9px] tracking-widest px-2 py-0.5 border uppercase ${
          metrics.stressLevel === 'HIGH' ? 'text-red-400 border-red-900/50' :
          metrics.stressLevel === 'MODERATE' ? 'text-orange-400 border-orange-900/50' :
          'text-emerald-500/80 border-emerald-900/30'
        }`}>
          {metrics.stressLevel}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-px bg-zinc-800/50 border border-zinc-800 rounded-lg overflow-hidden mb-6">
        <div className="bg-black/80 p-4 text-center">
          <div className="text-[9px] text-zinc-600 tracking-widest uppercase mb-1">Heart</div>
          <div className="text-xl font-light text-white tabular-nums">{metrics.heartRate} <span className="text-[8px] text-zinc-600 align-top">BPM</span></div>
        </div>
        <div className="bg-black/80 p-4 text-center">
          <div className="text-[9px] text-zinc-600 tracking-widest uppercase mb-1">Var</div>
          <div className="text-xl font-light text-blue-300/90 tabular-nums">{metrics.hrv.toFixed(0)} <span className="text-[8px] text-zinc-600 align-top">MS</span></div>
        </div>
        <div className="bg-black/80 p-4 text-center">
          <div className="text-[9px] text-zinc-600 tracking-widest uppercase mb-1">Focus</div>
          <div className="text-xl font-light text-amber-500/90 tabular-nums">{metrics.focusScore} <span className="text-[8px] text-zinc-600 align-top">%</span></div>
        </div>
      </div>

      <div className="h-12 w-full opacity-60">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#d97706" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#d97706" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area 
              type="monotone" 
              dataKey="hr" 
              stroke="#d97706" 
              strokeWidth={1}
              fillOpacity={1} 
              fill="url(#colorHr)" 
              isAnimationActive={false}
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};