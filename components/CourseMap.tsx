
import React from 'react';
import { Flag, Navigation, CircleDot, Wifi, Wind } from 'lucide-react';

interface CourseMapProps {
  distance: number;
  isLive?: boolean;
  gpsAccuracy?: number;
  windSpeed?: number;
  relativeWindAngle?: number; // Degrees: 0 = Tailwind (From behind), 180 = Headwind (In face), 90 = From Right
}

export const CourseMap: React.FC<CourseMapProps> = ({ 
  distance, 
  isLive = false, 
  gpsAccuracy = 0,
  windSpeed = 0,
  relativeWindAngle = 0
}) => {
  
  const getSignalStatus = (acc: number) => {
    // High Accuracy (Green)
    if (acc > 0 && acc <= 6) return { 
      borderColor: 'border-emerald-500/50', 
      textColor: 'text-emerald-500',
      dotColor: 'bg-emerald-500',
      label: 'PRECISE',
      shadow: 'shadow-[0_0_30px_rgba(16,185,129,0.2)]',
      gradient: 'from-emerald-500/20 to-emerald-900/5',
      ring: 'border-emerald-500/30'
    };
    // Medium Accuracy (Yellow)
    if (acc > 6 && acc <= 15) return { 
      borderColor: 'border-amber-500/50', 
      textColor: 'text-amber-500',
      dotColor: 'bg-amber-500',
      label: 'GOOD',
      shadow: 'shadow-[0_0_30px_rgba(245,158,11,0.2)]',
      gradient: 'from-amber-500/20 to-amber-900/5',
      ring: 'border-amber-500/30'
    };
    // Low Accuracy (Red) - or default 0/null
    return { 
      borderColor: 'border-red-500/50', 
      textColor: 'text-red-500',
      dotColor: 'bg-red-500',
      label: 'WEAK',
      shadow: 'shadow-[0_0_30px_rgba(239,68,68,0.2)]',
      gradient: 'from-red-500/20 to-red-900/5',
      ring: 'border-red-500/30'
    };
  };

  const signal = getSignalStatus(gpsAccuracy);
  const hasSignal = isLive && gpsAccuracy > 0;

  // --- Trajectory Physics Calculation ---
  // Center of the SVG is (50, 50). Start point is (50, 100). Pin is (50, 50).
  // Calculate deviation based on wind.
  
  // Convert angle to radians
  const rad = (relativeWindAngle * Math.PI) / 180;
  
  // Calculate wind vector components relative to the shot
  // relativeWindAngle: 0 = Wind from back (Tailwind), 180 = From front (Headwind), 90 = From Right
  // Lateral Force: sin(rad). Positive = From Right (pushes Left). Negative = From Left (pushes Right).
  // NOTE: SVG X increases to right. Pushing Left means X decreases.
  const lateralForce = Math.sin(rad); 
  const headwindForce = Math.cos(rad); // 1 = Tailwind, -1 = Headwind

  // Scale factors
  const curveIntensity = (windSpeed / 30) * 40; // Max deviation at ~30kph
  const distanceEffect = (windSpeed / 30) * 15; // Max distance loss/gain

  // End Point Calculation
  // X: 50 (Center) - (Lateral Force * Intensity). If Wind from Right (Lat=1), x should go Left (<50).
  const endX = 50 - (lateralForce * curveIntensity);
  
  // Y: 50 (Center) - (Headwind Force * DistanceEffect). 
  // If Tailwind (Head=1), goes further (Y decreases -> 35). If Headwind (Head=-1), falls short (Y increases -> 65).
  const endY = 50 - (headwindForce * distanceEffect);

  // Control Point for Bezier Curve (simulates apex)
  const cpX = 50 - (lateralForce * curveIntensity * 0.5);
  const cpY = 75; // Apex height roughly halfway

  return (
    <div className="relative w-full aspect-square max-w-sm mx-auto my-8">
      {/* Central Tactical View */}
      <div className="absolute inset-0 flex items-center justify-center">
        {/* The Green - Abstract Blueprint */}
        <div className={`w-56 h-56 rounded-full border transition-all duration-1000 flex items-center justify-center relative backdrop-blur-sm bg-black/40 ${hasSignal ? `${signal.borderColor} ${signal.shadow}` : 'border-zinc-800'}`}>
           
           {/* Dynamic Background Tint for Signal - Breathing Gradient */}
           {hasSignal && (
             <>
               <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${signal.gradient} opacity-30 animate-pulse transition-all duration-1000`}></div>
               {/* Expanding Sonar Ring */}
               <div className={`absolute -inset-2 rounded-full border ${signal.ring} opacity-20 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]`}></div>
             </>
           )}

           {/* Decorative Rings */}
           <div className="absolute inset-0 rounded-full border border-dashed border-zinc-800 opacity-50 animate-[spin_60s_linear_infinite]"></div>
           <div className="absolute w-40 h-40 rounded-full border border-white/5"></div>
           
           {/* Crosshairs */}
           <div className="absolute inset-0 flex items-center justify-center opacity-20">
             <div className="w-full h-px bg-amber-900/50"></div>
             <div className="h-full w-px bg-amber-900/50"></div>
           </div>

           {/* Flight Path Visualization Overlay */}
           <div className="absolute inset-0 z-0 opacity-80 pointer-events-none">
              <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
                <defs>
                  <marker id="arrowhead" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
                    <path d="M0,0 L0,4 L4,2 z" fill="#d97706" />
                  </marker>
                  <linearGradient id="flightGradient" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#d97706" stopOpacity="0" />
                    <stop offset="100%" stopColor="#fbbf24" stopOpacity="1" />
                  </linearGradient>
                </defs>
                
                {/* Target Line (Straight to Pin) */}
                <line x1="50" y1="100" x2="50" y2="50" stroke="#52525b" strokeWidth="0.5" strokeDasharray="2 2" opacity="0.5" />
                
                {/* Predicted Curve */}
                <path 
                  d={`M 50 100 Q ${cpX} ${cpY} ${endX} ${endY}`} 
                  fill="none" 
                  stroke="url(#flightGradient)" 
                  strokeWidth="1.5" 
                  markerEnd="url(#arrowhead)"
                  className="drop-shadow-[0_0_4px_rgba(245,158,11,0.5)]"
                />

                {/* Wind Indicator Icon on Path */}
                {windSpeed > 10 && (
                   <g transform={`translate(${endX}, ${endY - 5})`}>
                      <text x="0" y="0" textAnchor="middle" fontSize="3" fill="#d97706" className="font-mono font-bold tracking-widest uppercase">
                         Wind {windSpeed}kph
                      </text>
                   </g>
                )}
              </svg>
           </div>

           {/* Pulse Radar if Live */}
           {isLive && (
             <div className={`absolute w-full h-full rounded-full border-t transition-colors duration-1000 animate-[spin_3s_linear_infinite] ${hasSignal ? signal.borderColor : 'border-amber-500/20'}`}></div>
           )}

           {/* The Pin - Gold Icon */}
           <div className="relative z-10 flex flex-col items-center">
             <Flag className="w-6 h-6 text-amber-500 fill-amber-500/20 drop-shadow-[0_0_15px_rgba(245,158,11,0.4)]" strokeWidth={1.5} />
             <div className="w-px h-6 bg-amber-500/50"></div>
             <div className="w-2 h-0.5 bg-amber-500/50 rounded-full"></div>
           </div>
        </div>
      </div>

      {/* Main Yardage Readout */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pt-28 text-center z-20">
        <div className="text-6xl font-extralight text-white tracking-tighter leading-none">{Math.round(distance)}</div>
        <div className="text-[9px] text-amber-600 font-bold uppercase tracking-[0.3em] mt-2">Meters to Pin</div>
      </div>

      {/* Front/Back Markers */}
      <div className="absolute bottom-0 left-0 p-4 border-l border-b border-zinc-800 rounded-bl-2xl">
        <div className="text-[8px] text-zinc-600 font-bold uppercase tracking-widest mb-1">Front</div>
        <div className="text-xl font-light text-zinc-400">{Math.round(distance * 0.95)}</div>
      </div>
      
      <div className="absolute bottom-0 right-0 p-4 text-right border-r border-b border-zinc-800 rounded-br-2xl">
        <div className="text-[8px] text-zinc-600 font-bold uppercase tracking-widest mb-1">Back</div>
        <div className="text-xl font-light text-zinc-400">{Math.round(distance * 1.08)}</div>
      </div>
      
      {/* GPS Status Indicator */}
      <div className="absolute top-0 right-0 flex flex-col items-end gap-2">
        <div className={`flex items-center gap-2 text-[9px] px-3 py-1.5 rounded border transition-all uppercase tracking-widest ${
          isLive 
            ? 'text-amber-500 border-amber-900/30 bg-amber-900/5' 
            : 'text-zinc-600 border-zinc-800 bg-black'
        }`}>
          {isLive ? (
            <>
              <CircleDot className="w-3 h-3 animate-pulse" />
              Tracking
            </>
          ) : (
            <>
              <Navigation className="w-3 h-3" />
              Static
            </>
          )}
        </div>

        {hasSignal && (
          <div className="flex items-center gap-2 animate-fade-in group">
             <div className={`text-[8px] uppercase tracking-widest transition-colors duration-500 ${signal.textColor} opacity-80 flex items-center gap-1.5`}>
                <Wifi size={10} />
                Signal {signal.label}
             </div>
             <div className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${signal.dotColor}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${signal.dotColor}`}></span>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
