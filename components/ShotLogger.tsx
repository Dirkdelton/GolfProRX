
import React, { useState } from 'react';
import { Save, X, Target, Crosshair, Zap, CheckCircle, Wifi, Loader2, Triangle, Sliders } from 'lucide-react';
import { Club, ShotLog, ShotResult } from '../types';
import { SimulatorService } from '../services/simulatorService';

interface ShotLoggerProps {
  clubs: Club[];
  holeNumber: number;
  onSave: (log: Omit<ShotLog, 'id' | 'timestamp'>) => void;
  onClose: () => void;
}

const RESULTS: ShotResult[] = ['Fairway', 'GIR', 'Rough', 'Sand', 'Recovery', 'Penalty'];

export const ShotLogger: React.FC<ShotLoggerProps> = ({ clubs, holeNumber, onSave, onClose }) => {
  const [selectedClub, setSelectedClub] = useState<string>(clubs[0]?.name || 'Driver');
  const [distance, setDistance] = useState<number>(180); // Meters default
  const [ballSpeed, setBallSpeed] = useState<number>(230); // KPH default
  const [result, setResult] = useState<ShotResult>('Fairway');
  const [syncEnabled, setSyncEnabled] = useState(true);
  const [status, setStatus] = useState<'idle' | 'syncing' | 'success'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const handleSave = async () => {
    if (syncEnabled) {
        setStatus('syncing');
        setStatusMessage('Initializing Uplink...');
        
        try {
          // Stage 1: Handshake
          await new Promise(resolve => setTimeout(resolve, 600));
          setStatusMessage('Authenticating with Garmin Connect™...');
          
          // Stage 2: Upload
          await new Promise(resolve => setTimeout(resolve, 800));
          await SimulatorService.syncToGarminCloud({ holeNumber, club: selectedClub, distance, ballSpeed, result, timestamp: Date.now(), id: 'temp' });
          
          // Stage 3: Success
          setStatus('success');
          setStatusMessage('Data Successfully Integrated');
          
          setTimeout(() => {
              onSave({ holeNumber, club: selectedClub, distance, ballSpeed, result });
          }, 1000);
        } catch (e) { 
            setStatus('idle'); 
            setStatusMessage('Sync Failed - Retrying Local Save');
            setTimeout(() => onSave({ holeNumber, club: selectedClub, distance, ballSpeed, result }), 500);
        }
    } else {
        onSave({ holeNumber, club: selectedClub, distance, ballSpeed, result });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in p-4">
      <div className="w-full sm:max-w-md bg-[#050505] border border-zinc-800 sm:rounded-xl rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header - Technical */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-900 bg-zinc-950">
          <div className="flex items-center gap-3">
             <div className="w-1 h-8 bg-amber-600 rounded-full"></div>
             <div>
                <div className="text-[9px] text-zinc-500 uppercase tracking-[0.3em] font-bold">Manual Entry</div>
                <div className="text-zinc-200 font-serif italic text-lg">Hole {holeNumber}</div>
             </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-zinc-900 text-zinc-600 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
            
            {/* 1. Instrument Panel - Club */}
            <div className="space-y-3">
                <label className="text-[9px] text-zinc-600 uppercase tracking-widest font-bold flex items-center gap-2">
                    <Target size={10} /> Selection
                </label>
                <div className="grid grid-cols-4 gap-2">
                    {clubs.map(club => (
                        <button
                            key={club.name}
                            onClick={() => setSelectedClub(club.name)}
                            className={`py-2.5 rounded-sm border transition-all text-[10px] font-medium uppercase tracking-wider ${
                                selectedClub === club.name 
                                    ? 'bg-amber-900/20 text-amber-500 border-amber-600/50' 
                                    : 'bg-zinc-950 text-zinc-600 border-zinc-900 hover:border-zinc-800 hover:text-zinc-400'
                            }`}
                        >
                            {club.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* 2. Sliders - Audio Fader Style */}
            <div className="space-y-8 px-2">
                {/* Distance Fader */}
                <div className="space-y-4">
                    <div className="flex justify-between items-end">
                        <label className="text-[9px] text-zinc-600 uppercase tracking-widest font-bold">Distance</label>
                        <div className="text-2xl font-light text-white tabular-nums leading-none">
                            {distance}<span className="text-xs text-zinc-600 font-serif italic ml-1">m</span>
                        </div>
                    </div>
                    <div className="relative h-6 flex items-center">
                        <input 
                            type="range" min="10" max="320" step="1"
                            value={distance}
                            onChange={(e) => setDistance(Number(e.target.value))}
                            className="w-full z-20 opacity-0 absolute inset-0 cursor-pointer"
                        />
                         {/* Custom Track Visuals */}
                        <div className="w-full h-[1px] bg-zinc-800 absolute top-1/2 left-0 z-0"></div>
                        <div className="h-[1px] bg-amber-600 absolute top-1/2 left-0 z-0" style={{ width: `${(distance / 320) * 100}%` }}></div>
                        <div 
                            className="w-4 h-4 bg-black border border-amber-500 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.3)] absolute top-1/2 -translate-y-1/2 z-10 pointer-events-none transition-all"
                            style={{ left: `calc(${(distance / 320) * 100}% - 8px)` }}
                        ></div>
                    </div>
                </div>

                {/* Speed Fader */}
                <div className="space-y-4">
                    <div className="flex justify-between items-end">
                        <label className="text-[9px] text-zinc-600 uppercase tracking-widest font-bold">Ball Speed</label>
                        <div className="text-2xl font-light text-white tabular-nums leading-none">
                            {ballSpeed}<span className="text-xs text-zinc-600 font-serif italic ml-1">km/h</span>
                        </div>
                    </div>
                    <div className="relative h-6 flex items-center">
                        <input 
                            type="range" min="80" max="350" step="1"
                            value={ballSpeed}
                            onChange={(e) => setBallSpeed(Number(e.target.value))}
                            className="w-full z-20 opacity-0 absolute inset-0 cursor-pointer"
                        />
                        <div className="w-full h-[1px] bg-zinc-800 absolute top-1/2 left-0 z-0"></div>
                        <div className="h-[1px] bg-zinc-400 absolute top-1/2 left-0 z-0" style={{ width: `${((ballSpeed - 80) / 270) * 100}%` }}></div>
                        <div 
                            className="w-4 h-4 bg-black border border-zinc-400 rounded-full absolute top-1/2 -translate-y-1/2 z-10 pointer-events-none transition-all"
                            style={{ left: `calc(${((ballSpeed - 80) / 270) * 100}% - 8px)` }}
                        ></div>
                    </div>
                </div>
            </div>

            {/* 3. Outcome - Minimalist Buttons */}
            <div className="space-y-3">
                <label className="text-[9px] text-zinc-600 uppercase tracking-widest font-bold">Lie / Result</label>
                <div className="grid grid-cols-3 gap-px bg-zinc-900 border border-zinc-900 rounded-lg overflow-hidden">
                    {RESULTS.map(r => (
                        <button
                            key={r}
                            onClick={() => setResult(r)}
                            className={`py-3 text-[9px] font-bold uppercase tracking-widest transition-all ${
                                result === r
                                    ? 'bg-zinc-800 text-white'
                                    : 'bg-black text-zinc-600 hover:bg-zinc-950 hover:text-zinc-400'
                            }`}
                        >
                            {r}
                        </button>
                    ))}
                </div>
            </div>

            {/* Garmin Sync - Enterprise Look */}
            <div className="flex items-center justify-between p-4 rounded border border-[#007cc3]/20 bg-[#007cc3]/5">
                <div className="flex items-center gap-4">
                    <div className="text-[#007cc3]">
                       <svg width="24" height="20" viewBox="0 0 42 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M21 0L41.7846 36H0.215391L21 0Z" fill="currentColor"/>
                       </svg>
                    </div>
                    <div>
                        <div className="text-[10px] text-[#007cc3] font-bold tracking-[0.2em] uppercase">
                             Garmin Connect™
                        </div>
                        <div className="text-[9px] text-zinc-500 mt-0.5">
                             Cloud Synchronization Active
                        </div>
                    </div>
                </div>
                <button 
                   onClick={() => setSyncEnabled(!syncEnabled)}
                   className={`w-8 h-4 rounded-full relative transition-colors ${syncEnabled ? 'bg-[#007cc3]' : 'bg-zinc-800'}`}
                >
                    <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${syncEnabled ? 'left-4.5 translate-x-1' : 'left-0.5'}`}></div>
                </button>
            </div>

        </div>

        {/* Footer Action */}
        <div className="p-6 border-t border-zinc-900 bg-black">
            <button 
                onClick={handleSave}
                disabled={status !== 'idle'}
                className={`w-full py-4 rounded-sm font-bold uppercase tracking-[0.25em] text-[10px] transition-all flex items-center justify-center gap-3 border ${
                    status === 'success' ? 'bg-emerald-950/30 border-emerald-900 text-emerald-500' : 
                    status === 'syncing' ? 'bg-[#007cc3]/10 border-[#007cc3]/30 text-[#007cc3]' :
                    'bg-amber-950/30 border-amber-900/50 text-amber-500 hover:bg-amber-900/20'
                }`}
            >
                {status === 'idle' && <>Log Data Entry</>}
                {status === 'syncing' && <><Loader2 size={12} className="animate-spin" /> {statusMessage}</>}
                {status === 'success' && <><CheckCircle size={12} /> {statusMessage}</>}
            </button>
        </div>

      </div>
    </div>
  );
};
