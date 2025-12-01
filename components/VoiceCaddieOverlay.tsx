
import React, { useEffect, useRef, useState } from 'react';
import { Mic, X, Radio, Volume2, AlertTriangle, MicOff } from 'lucide-react';
import { LiveCaddieController } from '../services/liveCaddieService';
import { Course, Hole, Club, BioMetrics, WeatherCondition, ShotLog } from '../types';

interface VoiceCaddieOverlayProps {
  course: Course;
  hole: Hole;
  distToPin: number;
  clubs: Club[];
  weather: WeatherCondition | null;
  bio: BioMetrics;
  shotLogs: ShotLog[];
  onClose: () => void;
}

export const VoiceCaddieOverlay: React.FC<VoiceCaddieOverlayProps> = ({
  course, hole, distToPin, clubs, weather, bio, shotLogs, onClose
}) => {
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'listening' | 'speaking' | 'permission-denied'>('connecting');
  const [volume, setVolume] = useState(0);
  const controllerRef = useRef<LiveCaddieController | null>(null);

  useEffect(() => {
    const controller = new LiveCaddieController();
    controllerRef.current = controller;

    controller.onStatusChange = (s) => setStatus(s);
    controller.onVolumeChange = (v) => setVolume(Math.min(1, v * 5)); 

    controller.connect(course, hole, distToPin, clubs, weather, bio, shotLogs);

    return () => {
      controller.disconnect();
    };
  }, []);

  const handleClose = () => {
    controllerRef.current?.disconnect();
    onClose();
  };

  const outerScale = 1 + (status === 'listening' ? volume : (status === 'speaking' ? 0.2 : 0));
  const innerScale = 1 + (status === 'listening' ? volume * 0.5 : (status === 'speaking' ? 0.4 : 0));

  if (status === 'permission-denied') {
      return (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/95 backdrop-blur-xl animate-fade-in text-center p-8">
            <MicOff size={48} className="text-red-500 mb-6" />
            <h2 className="text-2xl text-white font-light mb-2">Microphone Access Denied</h2>
            <p className="text-zinc-400 mb-8 max-w-xs leading-relaxed">
                To use the AI Voice Caddie, please allow microphone access in your browser settings.
            </p>
            <button onClick={handleClose} className="px-8 py-3 rounded-lg bg-zinc-800 text-white hover:bg-zinc-700 transition-colors uppercase tracking-widest text-xs font-bold">
                Close
            </button>
        </div>
      );
  }

  return (
    <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/90 backdrop-blur-xl animate-fade-in">
      <div className="absolute top-0 left-0 w-full h-full bg-luxury-grain opacity-20 pointer-events-none"></div>

      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start z-30">
        <div className="flex flex-col">
            <span className="text-[10px] text-amber-500 uppercase tracking-[0.3em] flex items-center gap-2">
                <Radio size={12} className={status === 'listening' || status === 'speaking' ? "animate-pulse" : ""} /> Live Uplink
            </span>
            <h2 className="text-2xl text-white font-light tracking-tight mt-1">AI Caddie <span className="font-serif italic text-gold-metallic">Pro</span></h2>
            <div className="text-xs text-zinc-500 mt-1">{course.name} &bull; Hole {hole.number}</div>
        </div>
        <button onClick={handleClose} className="p-3 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors">
            <X size={24} />
        </button>
      </div>

      {/* Main Visualizer */}
      <div className="relative w-64 h-64 flex items-center justify-center z-20">
         {/* Status Text */}
         <div className="absolute -top-16 text-center w-full">
            <div className={`text-sm uppercase tracking-[0.2em] font-medium transition-colors duration-300 ${
                status === 'listening' ? 'text-emerald-400' :
                status === 'speaking' ? 'text-amber-500' :
                status === 'connecting' ? 'text-zinc-500 animate-pulse' : 'text-red-500'
            }`}>
                {status === 'connecting' ? 'ESTABLISHING LINK...' : 
                 status === 'listening' ? 'LISTENING' : 
                 status === 'speaking' ? 'SPEAKING' : 'DISCONNECTED'}
            </div>
         </div>

         {/* Core */}
         <div 
            className={`relative z-20 w-24 h-24 rounded-full flex items-center justify-center transition-all duration-200 shadow-[0_0_40px_rgba(0,0,0,0.5)] ${
                status === 'speaking' ? 'bg-amber-500' : 'bg-black border border-amber-500/50'
            }`}
            style={{ transform: `scale(${innerScale})` }}
         >
            {status === 'speaking' ? (
                <Volume2 size={32} className="text-black" />
            ) : (
                <Mic size={32} className={status === 'listening' ? 'text-emerald-500' : 'text-zinc-600'} />
            )}
         </div>

         {/* Ripples */}
         <div 
            className={`absolute z-10 w-full h-full rounded-full border border-dashed transition-all duration-100 ease-out ${
                status === 'speaking' ? 'border-amber-500/30 bg-amber-500/10' : 
                status === 'listening' ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-zinc-800'
            }`}
            style={{ transform: `scale(${outerScale})` }}
         ></div>
         
         <div 
            className="absolute z-0 w-[150%] h-[150%] rounded-full border border-zinc-800/50 opacity-50"
            style={{ transform: `scale(${1 + (volume * 0.2)})` }}
         ></div>
      </div>

      {/* Suggested Commands */}
      <div className="absolute bottom-12 text-center w-full px-8 z-30">
        <h4 className="text-[10px] text-zinc-600 uppercase tracking-widest mb-4">Suggested Commands</h4>
        <div className="flex flex-wrap justify-center gap-3">
             {["What's my yardage?", "Read the wind", "Which club?", "Green hazards?", "Help me focus"].map((cmd, i) => (
                 <span key={i} className="px-3 py-1.5 rounded-full border border-zinc-800 bg-black/40 text-xs text-zinc-400 font-light">
                    "{cmd}"
                 </span>
             ))}
        </div>
      </div>
    </div>
  );
};
