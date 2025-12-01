
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { Club } from '../types';
import { Ruler } from 'lucide-react';

interface ClubDistancesChartProps {
  clubs: Club[];
}

export const ClubDistancesChart: React.FC<ClubDistancesChartProps> = ({ clubs }) => {
  
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-black/90 border border-amber-500/30 p-3 rounded-lg shadow-[0_0_15px_rgba(0,0,0,0.8)] backdrop-blur-md">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">{label}</p>
          <p className="text-xl font-light text-white font-mono">
            {payload[0].value} <span className="text-xs text-amber-500">m</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full bg-onyx border border-white/5 rounded-xl p-6 shadow-xl relative overflow-hidden group">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
        <Ruler size={100} strokeWidth={0.5} className="text-white" />
      </div>

      <div className="flex justify-between items-end mb-6 relative z-10">
        <div>
           <h3 className="text-xs font-bold text-amber-600 tracking-[0.2em] uppercase flex items-center gap-2">
             <Ruler size={14} /> Bag Mapping
           </h3>
           <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-widest">Stock Yardages (Carry)</p>
        </div>
      </div>

      <div className="h-64 w-full relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={clubs}
            margin={{
              top: 5,
              right: 10,
              left: -20,
              bottom: 0,
            }}
            barSize={12}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
            <XAxis 
              dataKey="name" 
              tick={{ fill: '#71717a', fontSize: 10, textTransform: 'uppercase', fontFamily: 'monospace' }} 
              axisLine={false}
              tickLine={false}
              interval={0}
              angle={-45}
              textAnchor="end"
              height={40}
            />
            <YAxis 
              tick={{ fill: '#52525b', fontSize: 10, fontFamily: 'monospace' }} 
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }} />
            <Bar dataKey="distance" radius={[4, 4, 0, 0]}>
              {clubs.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={index === 0 ? '#b45309' : '#d97706'} 
                  className="hover:opacity-80 transition-opacity cursor-pointer"
                  style={{ 
                    filter: 'drop-shadow(0px 0px 4px rgba(217, 119, 6, 0.2))' 
                  }}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
