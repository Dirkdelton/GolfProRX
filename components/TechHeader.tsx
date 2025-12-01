import React, { useState, useEffect } from 'react';
import { Wind, Wifi, Loader2, Thermometer, Clock, CloudSun, ChevronLeft, Droplets, Navigation, MapPin } from 'lucide-react';
import { WeatherCondition } from '../types';

interface TechHeaderProps {
  weather: WeatherCondition | null;
  loading: boolean;
}

export const TechHeader: React.FC<TechHeaderProps> = ({ weather, loading }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit',
    });
  };
  
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      day: 'numeric',
      month: 'long'
    });
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto mb-10 border-b border-zinc-900 pb-6 flex items-end justify-between">
      {/* Date/Time Left */}
      <div>
         <div className="text-[9px] text-zinc-600 uppercase tracking-[0.2em] mb-1 font-bold">Local Time</div>
         <div className="flex items-baseline gap-3">
            <h1 className="text-5xl font-light text-white tracking-tighter tabular-nums leading-none">
              {formatTime(time)}
            </h1>
            <span className="text-xs font-serif italic text-zinc-500">{formatDate(time)}</span>
         </div>
      </div>

      {/* Weather Right - Minimalist */}
      <div className="text-right">
        {loading ? (
             <div className="flex items-center gap-2 text-zinc-700">
               <Loader2 className="animate-spin" size={12} />
               <span className="text-[9px] uppercase tracking-widest">Acquiring Satellites...</span>
             </div>
        ) : weather ? (
          <div className="flex flex-col items-end animate-fade-in">
             <div className="flex items-center gap-3 mb-1">
                <span className="text-2xl font-light text-zinc-200 tabular-nums">{weather.temp}°</span>
                <div className="w-px h-4 bg-zinc-800"></div>
                <div className="flex items-center gap-1.5">
                   <Wind size={12} className="text-zinc-500" />
                   <span className="text-sm font-mono text-zinc-400">{weather.windSpeed}</span>
                   <span className="text-[8px] text-zinc-600 font-bold uppercase">KPH</span>
                </div>
             </div>
             <div className="flex items-center gap-2 text-[9px] text-zinc-500 uppercase tracking-widest">
                <MapPin size={10} /> {weather.condition} &bull; {weather.windDirection}
             </div>
          </div>
        ) : (
          <span className="text-[9px] text-red-900 uppercase tracking-widest">Telemetry Offline</span>
        )}
      </div>
    </div>
  );
};

interface ActiveRoundHUDProps {
  courseName: string;
  weather: WeatherCondition | null;
  loading: boolean;
  onBack: () => void;
}

export const ActiveRoundHUD: React.FC<ActiveRoundHUDProps> = ({ courseName, weather, loading, onBack }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="w-full relative z-30 pointer-events-none">
        {/* Top Gradient Overlay */}
        <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-black via-black/90 to-transparent"></div>
        
        <div className="relative px-6 pt-6 flex justify-between items-start pointer-events-auto">
            <button 
              onClick={onBack} 
              className="flex items-center gap-2 text-[9px] uppercase tracking-widest text-zinc-500 hover:text-white transition-colors group"
            >
              <div className="w-8 h-8 rounded-full border border-zinc-800 flex items-center justify-center bg-black/50 backdrop-blur group-hover:border-zinc-600">
                 <ChevronLeft size={14} />
              </div>
              <span className="hidden sm:inline">Abort Round</span>
            </button>

            {/* Central Info */}
            <div className="flex flex-col items-center">
                <h2 className="text-gold-metallic font-serif italic text-lg tracking-wide mb-1">{courseName}</h2>
                <div className="flex items-center gap-4 text-[9px] text-zinc-500 uppercase tracking-widest bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/5">
                   <div className="flex items-center gap-1.5">
                      <Clock size={10} /> {formatTime(time)}
                   </div>
                   <div className="w-px h-2 bg-zinc-700"></div>
                   <div className="flex items-center gap-1.5">
                      {loading ? <Loader2 size={10} className="animate-spin" /> : 
                       <>
                         <Thermometer size={10} /> {weather?.temp}°
                       </>}
                   </div>
                </div>
            </div>

            <div className="w-8"></div> {/* Spacer */}
        </div>
    </div>
  );
}