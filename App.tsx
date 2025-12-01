
import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, User, Map, PlayCircle, Settings, 
  Wind, Thermometer, Watch, Zap,
  MessageSquare, ChevronLeft, ArrowRight, Brain, Locate, CloudSun, Search, AlertTriangle, Loader2, Play, ChevronRight as ChevronRightIcon, Activity, Globe, ExternalLink, MapPin, ClipboardList, X, Plus, Minus, Save, CheckCircle, Crown, CreditCard, Target, PenTool, Mic, Radio, Wifi, Triangle, Server, RefreshCw, ShoppingBag, Edit2, Lock, Flag, Mountain, MicOff, TrendingUp, Sliders, Waves, Trophy, Ruler, Calendar, Droplets, BookOpen, Scroll, History, Gavel
} from 'lucide-react';
import { AppView, Course, BioMetrics, Hole, Coordinates, WeatherCondition, UserStats, ShotLog, LaunchMonitorData, MarketplaceItem } from './types';
import { MOCK_COURSES, MOCK_USER_STATS, MOCK_CLUB_DISTANCES, MOCK_MARKETPLACE, INITIAL_WEATHER } from './constants';
import { BioMonitor } from './components/BioMonitor';
import { CourseMap } from './components/CourseMap';
import { GamifiedDashboard } from './components/GamifiedDashboard';
import { TechHeader, ActiveRoundHUD } from './components/TechHeader';
import { ClubDistancesChart } from './components/ClubDistancesChart';
import { ShotLogger } from './components/ShotLogger';
import { VoiceCaddieOverlay } from './components/VoiceCaddieOverlay';
import { PrismaticDiamond } from './components/PrismaticDiamond';
import { getCaddieAdvice, searchGolfCourses, analyzeSwingData } from './services/geminiService';
import { getLiveWeather } from './services/weatherService';
import { SimulatorService } from './services/simulatorService';

// --- Geolocation Helper Functions ---

function getDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; 
}

function getBearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const y = Math.sin((lon2 - lon1) * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180);
  const x = Math.cos(lat1 * Math.PI / 180) * Math.sin(lat2 * Math.PI / 180) -
            Math.sin(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.cos((lon2 - lon1) * Math.PI / 180);
  const θ = Math.atan2(y, x);
  return (θ * 180 / Math.PI + 360) % 360; 
}

function getWindBearing(direction: string): number {
  const map: Record<string, number> = { 
    'N': 0, 'NNE': 22.5, 'NE': 45, 'ENE': 67.5,
    'E': 90, 'ESE': 112.5, 'SE': 135, 'SSE': 157.5,
    'S': 180, 'SSW': 202.5, 'SW': 225, 'WSW': 247.5,
    'W': 270, 'WNW': 292.5, 'NW': 315, 'NNW': 337.5 
  };
  return map[direction] || 0;
}

// --- Decorative Golf SVG Components ---

const YardageBookSketch = () => (
  <svg viewBox="0 0 100 100" className="absolute right-0 bottom-0 w-3/4 h-3/4 opacity-40 pointer-events-none mix-blend-overlay" preserveAspectRatio="none">
    {/* Abstract Fairway Outline */}
    <path d="M20 90 Q 10 70 25 50 T 40 20 Q 50 10 60 15 T 70 40 T 80 80 Z" 
      fill="none" stroke="white" strokeWidth="0.5" strokeDasharray="2 2" opacity="0.8" />
    {/* Green Complex */}
    <path d="M40 20 C 35 15 45 5 55 10 S 65 25 60 30 S 45 25 40 20" 
      fill="url(#greenGradient)" stroke="white" strokeWidth="0.5" opacity="0.9" />
    {/* Bunkers */}
    <path d="M30 40 Q 25 45 30 50 Q 35 45 30 40" fill="none" stroke="white" strokeWidth="0.5" opacity="0.6" />
    <path d="M65 35 Q 70 40 65 45 Q 60 40 65 35" fill="none" stroke="white" strokeWidth="0.5" opacity="0.6" />
    {/* Pin Position */}
    <circle cx="50" cy="18" r="1.5" fill="#d4af37" />
    <line x1="50" y1="18" x2="50" y2="8" stroke="#d4af37" strokeWidth="0.5" />
    <path d="M50 8 L58 12 L50 14 Z" fill="#d4af37" />
    <defs>
      <linearGradient id="greenGradient" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
      </linearGradient>
    </defs>
  </svg>
);

const TelemetryScatter = () => (
  <svg viewBox="0 0 100 100" className="absolute right-0 bottom-0 w-full h-full opacity-30 pointer-events-none mix-blend-screen" preserveAspectRatio="none">
    {/* Grid Lines */}
    <line x1="0" y1="20" x2="100" y2="20" stroke="white" strokeWidth="0.05" />
    <line x1="0" y1="40" x2="100" y2="40" stroke="white" strokeWidth="0.05" />
    <line x1="0" y1="60" x2="100" y2="60" stroke="white" strokeWidth="0.05" />
    <line x1="0" y1="80" x2="100" y2="80" stroke="white" strokeWidth="0.05" />
    <line x1="20" y1="0" x2="20" y2="100" stroke="white" strokeWidth="0.05" />
    <line x1="40" y1="0" x2="40" y2="100" stroke="white" strokeWidth="0.05" />
    <line x1="60" y1="0" x2="60" y2="100" stroke="white" strokeWidth="0.05" />
    <line x1="80" y1="0" x2="80" y2="100" stroke="white" strokeWidth="0.05" />
    
    {/* Scatter Points */}
    <circle cx="45" cy="45" r="1" fill="#d4af37" filter="url(#glow)" />
    <circle cx="48" cy="42" r="1" fill="#d4af37" filter="url(#glow)" />
    <circle cx="46" cy="48" r="1" fill="#d4af37" filter="url(#glow)" />
    <circle cx="52" cy="44" r="1" fill="#007cc3" filter="url(#glow)" /> {/* Garmin Blue */}
    <circle cx="50" cy="50" r="1.5" fill="white" /> {/* Center */}
    
    <defs>
      <filter id="glow">
        <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
  </svg>
);

export default function App() {
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [userStats, setUserStats] = useState<UserStats>(MOCK_USER_STATS);
  const [weather, setWeather] = useState<WeatherCondition | null>(INITIAL_WEATHER);
  const [loadingWeather, setLoadingWeather] = useState(false);
  
  // GPS & Live Tracking
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number>(0);
  const [distanceToPin, setDistanceToPin] = useState<number>(0);
  const [isTestMode, setIsTestMode] = useState(false);
  const [watchId, setWatchId] = useState<number | null>(null);
  const [bearingToPin, setBearingToPin] = useState(0);
  const [relativeWindAngle, setRelativeWindAngle] = useState(0);

  // Active Round State
  const [activeHoleIndex, setActiveHoleIndex] = useState(0);
  const [showCaddieOverlay, setShowCaddieOverlay] = useState(false);
  const [caddieAdvice, setCaddieAdvice] = useState<string | null>(null);
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [roundScores, setRoundScores] = useState<{[hole: number]: number}>({});
  const [showScorecard, setShowScorecard] = useState(false);
  const [showShotLogger, setShowShotLogger] = useState(false);
  const [shotLogs, setShotLogs] = useState<ShotLog[]>([]);

  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [mapsScoutMode, setMapsScoutMode] = useState(false);
  const [mapsScoutResult, setMapsScoutResult] = useState<{text: string, chunks: any[]} | null>(null);
  const [loadingScout, setLoadingScout] = useState(false);

  // Simulator
  const [simData, setSimData] = useState<LaunchMonitorData | null>(null);
  const [simStatus, setSimStatus] = useState<'connected' | 'disconnected' | 'searching'>('disconnected');
  const [simLatency, setSimLatency] = useState(0);
  const [simCoaching, setSimCoaching] = useState<string | null>(null);
  const [isSimManualMode, setIsSimManualMode] = useState(false);
  // Manual Sim State
  const [manualSimParams, setManualSimParams] = useState({
     clubSpeed: 105,
     launchAngle: 12,
     spinRate: 2400
  });

  // Profile Edit
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(userStats.name);


  // --- GPS Logic ---
  useEffect(() => {
    if (view === AppView.ACTIVE_ROUND && activeCourse) {
      if (!navigator.geolocation) return;

      const id = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude, longitude: lng, accuracy } = position.coords;
          setUserLocation({ latitude, longitude });
          setGpsAccuracy(accuracy);

          // Calculate metrics tracking
          if (userLocation) {
             const distMoved = getDistanceInMeters(userLocation.latitude, userLocation.longitude, latitude, longitude);
             if (distMoved > 5 && distMoved < 100) { // Filter jitter
                 setUserStats(prev => ({
                     ...prev,
                     totalDistanceWalkedYards: prev.totalDistanceWalkedYards + distMoved
                 }));
             }
          }

          const currentHole = activeCourse.holes[activeHoleIndex];
          if (isTestMode) {
             setDistanceToPin(150);
             setBearingToPin(0);
          } else {
             const dist = getDistanceInMeters(latitude, longitude, currentHole.coordinates.latitude, currentHole.coordinates.longitude);
             const bearing = getBearing(latitude, longitude, currentHole.coordinates.latitude, currentHole.coordinates.longitude);
             setDistanceToPin(dist);
             setBearingToPin(bearing);
          }
        },
        (err) => console.error(err),
        { enableHighAccuracy: true, maximumAge: 1000, timeout: 5000 }
      );
      setWatchId(id);

      // Fetch Weather for Course Location
      const fetchCourseWeather = async () => {
          setLoadingWeather(true);
          // Use course coords or defaults if unknown
          const lat = activeCourse.holes[0].coordinates.latitude;
          const lon = activeCourse.holes[0].coordinates.longitude;
          const w = await getLiveWeather(lat, lon);
          if (w) setWeather(w);
          setLoadingWeather(false);
      };
      fetchCourseWeather();

      return () => navigator.geolocation.clearWatch(id);
    } else if (view === AppView.DASHBOARD) {
        // Fetch local weather for dashboard
        navigator.geolocation.getCurrentPosition(async (pos) => {
            setLoadingWeather(true);
            const w = await getLiveWeather(pos.coords.latitude, pos.coords.longitude);
            if (w) setWeather(w);
            setLoadingWeather(false);
        });
    }
  }, [view, activeCourse, activeHoleIndex, isTestMode]);

  // Update Relative Wind Angle whenever bearing or wind direction changes
  useEffect(() => {
      if (weather && weather.windDirection) {
          const windBearing = getWindBearing(weather.windDirection);
          let rel = Math.abs(windBearing - bearingToPin);
          if (rel > 180) rel = 360 - rel;
          setRelativeWindAngle(rel);
      }
  }, [bearingToPin, weather]);

  // --- Simulator Logic ---
  useEffect(() => {
     if (view === AppView.SIMULATOR) {
         const sim = new SimulatorService();
         sim.onStatusChange = setSimStatus;
         sim.onData = (data) => {
             if (!isSimManualMode) { // Only accept live data if not in manual mode
                setSimData(data);
                // Auto-Coach
                analyzeSwingData(data, { heartRate: 75, hrv: 50, focusScore: 80, stressLevel: 'LOW' }).then(setSimCoaching);
             }
         };
         sim.onLatencyUpdate = setSimLatency;
         sim.connect();
         return () => sim.disconnect();
     }
  }, [view, isSimManualMode]);

  // Manual Sim Calculation
  useEffect(() => {
     if (view === AppView.SIMULATOR && isSimManualMode) {
         // Simple physics approx
         const ballSpeed = manualSimParams.clubSpeed * 1.48;
         const carry = (ballSpeed * 1.8) + (manualSimParams.launchAngle * 1.2) - (manualSimParams.spinRate * 0.01);
         const total = carry + 15;
         
         setSimData({
             clubSpeed: manualSimParams.clubSpeed,
             ballSpeed: Math.round(ballSpeed),
             launchAngle: manualSimParams.launchAngle,
             spinRate: manualSimParams.spinRate,
             carryDistance: Math.round(carry),
             totalDistance: Math.round(total),
             offline: 0,
             timestamp: Date.now()
         });
     }
  }, [manualSimParams, isSimManualMode, view]);


  // --- Actions ---

  const handleStartRound = (course: Course) => {
    setActiveCourse(course);
    setActiveHoleIndex(0);
    setRoundScores({});
    setShotLogs([]);
    setView(AppView.ACTIVE_ROUND);
  };

  const handleGetAdvice = async () => {
    if (!activeCourse) return;
    setLoadingAdvice(true);
    const currentHole = activeCourse.holes[activeHoleIndex];
    
    // Fallback bio if monitor not connected
    const bio: BioMetrics = { heartRate: 85, hrv: 40, focusScore: 75, stressLevel: 'LOW' };

    const advice = await getCaddieAdvice(
        activeCourse.name,
        activeCourse.location,
        currentHole,
        distanceToPin || currentHole.distance,
        bio,
        weather || INITIAL_WEATHER,
        MOCK_CLUB_DISTANCES,
        shotLogs, // Pass session history
        "Fairway",
        activeCourse // Pass full course details for encyclopedic knowledge
    );
    setCaddieAdvice(advice);
    setLoadingAdvice(false);
  };

  const handleScoutSearch = async () => {
      if (!searchQuery) return;
      setLoadingScout(true);
      const res = await searchGolfCourses(searchQuery, userLocation || undefined);
      setMapsScoutResult({ text: res.text, chunks: res.groundingChunks });
      setLoadingScout(false);
  };

  const handleScoreChange = (holeIdx: number, delta: number) => {
      setRoundScores(prev => {
          const current = prev[holeIdx + 1] || activeCourse?.holes[holeIdx].par || 4;
          return { ...prev, [holeIdx + 1]: Math.max(1, current + delta) };
      });
  };

  const finishRound = () => {
      // Calculate XP based on holes played
      const holesPlayed = Object.keys(roundScores).length;
      const totalScore = Object.values(roundScores).reduce((a, b) => (a as number) + (b as number), 0) as number;
      
      setUserStats(prev => ({
          ...prev,
          roundsPlayed: prev.roundsPlayed + 1,
          xp: prev.xp + (holesPlayed * 50),
          activeRoundId: undefined
      }));
      
      setView(AppView.DASHBOARD);
      setActiveCourse(null);
  };

  const saveShotLog = (logData: Omit<ShotLog, 'id' | 'timestamp'>) => {
      const newLog: ShotLog = {
          ...logData,
          id: Math.random().toString(36).substr(2, 9),
          timestamp: Date.now()
      };
      setShotLogs(prev => [...prev, newLog]);
      setShowShotLogger(false);
  };

  const saveProfileName = () => {
      setUserStats(prev => ({ ...prev, name: editName }));
      setIsEditingProfile(false);
  };

  // --- Views ---

  const renderDashboard = () => (
    <div className="space-y-8 animate-fade-in pb-24">
      {/* 1. Tour Status Bar - Replaces Large Name Header */}
      <div className="bg-onyx-matte rounded-full border border-white/10 px-6 py-4 flex items-center justify-between shadow-2xl relative overflow-hidden group hover:border-amber-600/30 transition-all duration-500">
         <div className="absolute inset-0 bg-gold-metallic opacity-5 group-hover:opacity-10 transition-opacity"></div>
         
         <div className="flex items-center gap-4 relative z-10">
            <div className="w-10 h-10 rounded-full border border-amber-600/50 bg-black flex items-center justify-center shadow-[0_0_15px_rgba(217,119,6,0.2)]">
                <Crown size={16} className="text-gold-metallic" />
            </div>
            <div>
                <div className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Player Status</div>
                <div className="text-lg text-white font-serif italic leading-none mt-0.5">{userStats.name}</div>
            </div>
         </div>

         <div className="h-8 w-px bg-gradient-to-b from-transparent via-zinc-800 to-transparent"></div>

         <div className="flex items-center gap-8 relative z-10">
             <div className="text-right hidden sm:block">
                 <div className="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Home Club</div>
                 <div className="text-xs text-zinc-300 font-light">The Reserve at Moonlight</div>
             </div>
             <div className="text-right">
                 <div className="text-[8px] text-amber-600 uppercase tracking-widest font-bold">Season Rank</div>
                 <div className="text-sm text-white font-mono">#14 <span className="text-zinc-600 text-[10px] ml-1">Global</span></div>
             </div>
         </div>
      </div>

      <TechHeader weather={weather} loading={loadingWeather} />

      {/* 2. Main Action Cards - Golf Aesthetic */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Course Intelligence Hub */}
        <button 
          onClick={() => setView(AppView.COURSE_SELECT)}
          className="glass-card group relative h-72 rounded-2xl overflow-hidden text-left"
        >
          {/* Background Image with Topo Overlay */}
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?q=80&w=800&auto=format&fit=crop')] bg-cover bg-center opacity-40 group-hover:opacity-60 transition-opacity duration-700"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
          <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
          <YardageBookSketch /> {/* SVG Overlay */}
          
          <div className="absolute bottom-0 left-0 p-8 w-full z-10">
            <div className="flex items-center gap-2 mb-3 opacity-80 group-hover:opacity-100 transition-opacity duration-500 transform translate-y-2 group-hover:translate-y-0">
               <span className="text-[9px] bg-amber-600 text-black font-bold px-2 py-0.5 rounded-sm uppercase tracking-widest shadow-[0_0_10px_rgba(217,119,6,0.5)]">Database Access</span>
            </div>
            <h2 className="text-4xl font-serif italic text-white mb-2 group-hover:text-gold-metallic transition-colors duration-500">Course Intel</h2>
            <p className="text-xs text-zinc-300 font-light tracking-wide max-w-[85%] leading-relaxed">
               Access GPS mapping, history, and AI strategy for 40,000+ locations worldwide.
            </p>
            
            <div className="mt-8 flex items-center gap-2 text-[10px] text-amber-500 uppercase tracking-[0.2em] font-bold group-hover:gap-4 transition-all">
               Initialize <ArrowRight size={12} />
            </div>
          </div>
        </button>

        {/* Sim Lab - Garmin Integrated */}
        <button 
          onClick={() => setView(AppView.SIMULATOR)}
          className="glass-card group relative h-72 rounded-2xl overflow-hidden text-left"
        >
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1535131749006-b7f58c99034b?q=80&w=800&auto=format&fit=crop')] bg-cover bg-center opacity-30 group-hover:opacity-50 transition-opacity duration-700 grayscale"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent"></div>
          <TelemetryScatter /> {/* SVG Overlay */}
          
          <div className="absolute top-8 right-8 opacity-80 group-hover:opacity-100 transition-opacity group-hover:scale-105 duration-500 origin-right">
               {/* Large Garmin Logo */}
               <svg width="100" height="30" viewBox="0 0 100 30" fill="none" className="text-[#007cc3] drop-shadow-[0_0_15px_rgba(0,124,195,0.4)]">
                  <path d="M15 0L30 24H0L15 0Z" fill="currentColor"/>
                  <text x="35" y="18" fill="white" fontSize="18" fontWeight="bold" fontFamily="sans-serif">GARMIN</text>
               </svg>
          </div>

          <div className="absolute bottom-0 left-0 p-8 w-full z-10">
            <div className="flex items-center gap-2 mb-3 opacity-80 group-hover:opacity-100 transition-opacity duration-500 transform translate-y-2 group-hover:translate-y-0">
               <span className="text-[9px] bg-[#007cc3] text-white font-bold px-2 py-0.5 rounded-sm uppercase tracking-widest shadow-[0_0_10px_rgba(0,124,195,0.5)]">Hardline Active</span>
            </div>
            <h2 className="text-4xl font-serif italic text-white mb-2 group-hover:text-[#007cc3] transition-colors duration-500">Sim Lab</h2>
            <p className="text-xs text-zinc-300 font-light tracking-wide max-w-[85%] leading-relaxed">
               Analyze launch monitor telemetry with AI biomechanics and precision physics.
            </p>
            
            <div className="mt-8 flex items-center gap-2 text-[10px] text-[#007cc3] uppercase tracking-[0.2em] font-bold group-hover:gap-4 transition-all">
               Enter Bay <ArrowRight size={12} />
            </div>
          </div>
        </button>
      </div>

      {/* 3. Turf Report / Conditions Ticker - High Tech Grid */}
      <div className="glass-panel-ultra p-1 rounded-xl">
          <div className="bg-black/40 rounded-lg flex items-center justify-between px-8 py-5">
              <div className="flex items-center gap-6">
                 <div>
                    <div className="text-[9px] text-zinc-600 uppercase tracking-widest font-bold mb-1">Turf Status</div>
                    <div className="flex items-center gap-2 text-[10px] text-emerald-500">
                        <Droplets size={12} /> <span className="font-mono">Greens: Firm (11.5)</span>
                    </div>
                 </div>
                 <div className="h-6 w-px bg-zinc-800"></div>
                 <div>
                    <div className="text-[9px] text-zinc-600 uppercase tracking-widest font-bold mb-1">Atmospherics</div>
                    <div className="flex items-center gap-2 text-[10px] text-amber-500">
                        <Wind size={12} /> <span className="font-mono">Wind: Variable N/NE</span>
                    </div>
                 </div>
              </div>
              <div className="hidden sm:block">
                 <div className="px-3 py-1 border border-zinc-800 rounded text-[9px] text-zinc-500 uppercase tracking-widest">
                    Last Update: 2m ago
                 </div>
              </div>
          </div>
      </div>

      <GamifiedDashboard stats={userStats} liveDistanceWalked={userStats.totalDistanceWalkedYards} />
    </div>
  );

  const renderCourseSelect = () => (
    <div className="h-full flex flex-col animate-fade-in pb-20">
      <div className="flex items-center gap-6 mb-10">
        <button onClick={() => setView(AppView.DASHBOARD)} className="p-3 rounded-full border border-zinc-800 bg-black/50 hover:bg-zinc-900 transition-colors text-zinc-400 hover:text-white hover:border-amber-600/50">
          <ChevronLeft size={22} />
        </button>
        <div>
           <h2 className="text-4xl font-serif italic text-white leading-none mb-1">Course Intelligence</h2>
           <p className="text-[10px] text-amber-600 uppercase tracking-widest font-bold">Global Database Access</p>
        </div>
      </div>

      {/* Search & Maps Scout Toggle */}
      <div className="mb-8 space-y-4">
        <div className="relative group">
           <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-amber-500 transition-colors" size={18} />
           <input 
             type="text" 
             placeholder="Search by Name, Architect, or Region..." 
             className="w-full bg-black/60 border border-zinc-800 rounded-full py-4 pl-14 pr-6 text-sm text-white focus:outline-none focus:border-amber-600/50 transition-all placeholder:text-zinc-700 backdrop-blur-md shadow-inner"
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
           />
        </div>
        
        <div className="flex items-center justify-between p-5 rounded-xl bg-onyx-matte border border-zinc-800 shadow-lg">
            <div className="flex items-center gap-4">
               <div className={`p-2.5 rounded-full ${mapsScoutMode ? 'bg-amber-600 text-white shadow-[0_0_15px_rgba(217,119,6,0.4)]' : 'bg-zinc-900 text-zinc-600'}`}>
                  <MapPin size={18} />
               </div>
               <div>
                  <div className="text-sm text-white font-medium mb-0.5">AI Scout Mode</div>
                  <div className="text-[10px] text-zinc-500">Use Gemini + Maps to find courses near you</div>
               </div>
            </div>
            <button 
              onClick={() => {
                  setMapsScoutMode(!mapsScoutMode);
                  if (!mapsScoutMode && searchQuery) handleScoutSearch();
              }}
              className={`w-12 h-6 rounded-full relative transition-colors ${mapsScoutMode ? 'bg-amber-600' : 'bg-zinc-800'}`}
            >
               <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform shadow-sm ${mapsScoutMode ? 'left-7 -translate-x-full' : 'left-1'}`}></div>
            </button>
        </div>

        {mapsScoutMode && (
            <div className="p-6 rounded-xl bg-zinc-900/40 border border-zinc-800 backdrop-blur-md">
                <div className="flex gap-3 mb-4">
                    <input 
                      className="flex-1 bg-transparent border-b border-zinc-700 text-sm text-white p-2 focus:outline-none focus:border-amber-500 transition-colors" 
                      placeholder="e.g. 'Top rated public courses within 20 miles'"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button onClick={handleScoutSearch} className="text-[10px] bg-white text-black px-4 py-2 rounded-full font-bold uppercase tracking-wider hover:bg-zinc-200 transition-colors">
                        {loadingScout ? <Loader2 className="animate-spin" size={12} /> : 'Scout'}
                    </button>
                </div>
                {mapsScoutResult && (
                    <div className="mt-4 animate-fade-in">
                        <p className="text-xs text-zinc-300 leading-relaxed mb-4">{mapsScoutResult.text}</p>
                        <div className="flex flex-wrap gap-2">
                            {mapsScoutResult.chunks.map((chunk, i) => (
                                 chunk.web?.uri && (
                                     <a key={i} href={chunk.web.uri} target="_blank" rel="noreferrer" className="text-[10px] text-amber-500 hover:text-amber-400 border border-amber-900/30 px-3 py-1.5 rounded bg-amber-950/10 flex items-center gap-1.5 transition-colors">
                                         <ExternalLink size={10} /> {chunk.web.title}
                                     </a>
                                 )
                            ))}
                        </div>
                    </div>
                )}
            </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 overflow-y-auto pb-20 scrollbar-hide">
        {MOCK_COURSES.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase())).map(course => (
          <button 
            key={course.id}
            onClick={() => handleStartRound(course)}
            className="group relative h-96 rounded-2xl overflow-hidden text-left border border-white/5 hover:border-amber-500/50 transition-all duration-700 shadow-2xl hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.8)]"
          >
             <div className="absolute inset-0">
                <img src={course.image} alt={course.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 scale-100 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-90 group-hover:opacity-60 transition-opacity duration-700"></div>
                <div className="absolute inset-0 bg-luxury-grain opacity-20 mix-blend-overlay"></div>
             </div>
             
             {/* Badge */}
             <div className="absolute top-6 left-6 z-10 opacity-0 group-hover:opacity-100 transition-all duration-700 transform -translate-y-2 group-hover:translate-y-0">
                 <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#d4af37] to-[#8a6e1c] p-[1px] shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                    <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                        {course.signatureIcon === 'ocean' && <Waves size={20} className="text-amber-400" />}
                        {course.signatureIcon === 'mountain' && <Mountain size={20} className="text-amber-400" />}
                        {course.signatureIcon === 'trophy' && <Trophy size={20} className="text-amber-400" />}
                    </div>
                 </div>
             </div>

             <div className="absolute bottom-0 left-0 w-full p-8 z-10">
                 {/* Dossier Header */}
                 <div className="flex items-center gap-3 mb-3">
                    <span className="px-2.5 py-0.5 border border-white/20 text-[9px] text-zinc-300 uppercase tracking-widest backdrop-blur-md">
                        Est. {course.established || '19XX'}
                    </span>
                    <span className="px-2.5 py-0.5 bg-amber-600 text-black text-[9px] font-bold uppercase tracking-widest shadow-[0_0_10px_rgba(217,119,6,0.3)]">
                        CR 74.2 / 138
                    </span>
                 </div>
                 
                 <h3 className="text-4xl font-serif italic text-white mb-2 group-hover:text-gold-metallic transition-colors duration-500">{course.name}</h3>
                 <div className="flex items-center gap-2 text-[10px] text-zinc-400 uppercase tracking-widest mb-6">
                    <MapPin size={12} /> {course.location}
                 </div>

                 <div className="grid grid-cols-3 gap-px bg-white/10 border border-white/10 backdrop-blur-xl rounded-lg overflow-hidden">
                    <div className="p-4 text-center bg-black/40">
                        <div className="text-[8px] text-zinc-500 uppercase font-bold tracking-wider mb-1">Par</div>
                        <div className="text-xl text-white font-light font-mono">{course.par}</div>
                    </div>
                    <div className="p-4 text-center bg-black/40">
                        <div className="text-[8px] text-zinc-500 uppercase font-bold tracking-wider mb-1">Holes</div>
                        <div className="text-xl text-white font-light font-mono">{course.holes.length}</div>
                    </div>
                    <div className="p-4 text-center bg-black/40 group-hover:bg-amber-600 transition-colors duration-300">
                        <div className="text-[8px] text-zinc-500 group-hover:text-black uppercase font-bold tracking-wider mb-1">Select</div>
                        <ArrowRight size={20} className="mx-auto text-white group-hover:text-black" />
                    </div>
                 </div>
             </div>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-golf-topo flex justify-center text-zinc-400 font-sans selection:bg-amber-500/30">
      <div className="w-full max-w-5xl h-screen flex flex-col relative z-10 glass-panel-ultra shadow-2xl overflow-hidden sm:my-8 sm:rounded-[2.5rem] sm:border sm:border-white/5">
         
         {/* Top Bar Branding */}
         <div className="absolute top-8 left-8 z-50 flex items-center gap-4 pointer-events-none">
             <PrismaticDiamond size={36} className="animate-[spin_60s_linear_infinite_reverse]" />
             <div>
                <h1 className="text-xl font-serif italic text-white tracking-wide leading-none">GolfPro<span className="text-gold-metallic">RX</span></h1>
                <div className="text-[8px] text-amber-600 uppercase tracking-[0.4em] font-bold ml-0.5 mt-0.5">Fortuna Edition</div>
             </div>
         </div>

         {/* Main Content Area */}
         <main className="flex-1 overflow-y-auto overflow-x-hidden p-8 pt-28 pb-32 scrollbar-hide">
            {view === AppView.DASHBOARD && renderDashboard()}
            {view === AppView.COURSE_SELECT && renderCourseSelect()}
            {view === AppView.ACTIVE_ROUND && activeCourse && (
                <>
                  <ActiveRoundHUD 
                    courseName={activeCourse.name} 
                    weather={weather} 
                    loading={loadingWeather}
                    onBack={() => {
                        setActiveCourse(null);
                        setView(AppView.DASHBOARD);
                    }}
                  />
                  
                  <div className="relative h-full flex flex-col items-center">
                    
                    {/* Live Course Map */}
                    <div className="w-full max-w-lg relative z-0 mt-8">
                       <CourseMap 
                         distance={distanceToPin} 
                         isLive={true} 
                         gpsAccuracy={gpsAccuracy} 
                         windSpeed={weather?.windSpeed}
                         relativeWindAngle={relativeWindAngle}
                       />
                    </div>

                    {/* Caddie Action Bar - Refined Glass */}
                    <div className="w-full max-w-md mt-auto mb-6 flex flex-col gap-4 relative z-20">
                         {/* Bio-Link Status */}
                         <div className="flex items-center justify-center gap-2 text-[9px] uppercase tracking-widest text-emerald-500/80 animate-pulse bg-black/40 py-1 px-3 rounded-full mx-auto backdrop-blur-sm border border-emerald-900/30">
                             <Activity size={10} /> Bio-Link Active &bull; HR {85}
                         </div>

                         <div className="grid grid-cols-4 gap-3">
                             {/* Scorecard Toggle */}
                             <button 
                               onClick={() => setShowScorecard(!showScorecard)}
                               className="col-span-1 glass-card rounded-xl flex flex-col items-center justify-center p-3 hover:border-zinc-500 transition-colors"
                             >
                                <ClipboardList size={20} className="text-zinc-400 mb-1" />
                                <span className="text-[8px] uppercase tracking-wider font-bold">Card</span>
                             </button>
                             
                             {/* Main AI Caddie Button - Glowing Gold */}
                             <button 
                               onClick={handleGetAdvice}
                               className="col-span-2 bg-gradient-to-b from-amber-600 to-amber-700 text-black border border-amber-400/50 rounded-xl p-3 flex flex-col items-center justify-center shadow-[0_0_30px_rgba(217,119,6,0.3)] hover:brightness-110 transition-all active:scale-95 relative overflow-hidden"
                             >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent translate-x-[-100%] animate-[shimmer_2s_infinite]"></div>
                                {loadingAdvice ? <Loader2 className="animate-spin" /> : <Brain size={26} />}
                                <span className="text-[10px] font-bold uppercase tracking-[0.2em] mt-1.5">
                                    Ask Zephyr
                                </span>
                             </button>

                             {/* Voice Mic Button */}
                             <button 
                               onClick={() => setShowCaddieOverlay(true)}
                               className="col-span-1 glass-card rounded-xl flex flex-col items-center justify-center p-3 hover:border-zinc-500 transition-colors group relative"
                             >
                                <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_red]"></div>
                                <Mic size={20} className="text-zinc-400 mb-1 group-hover:text-white" />
                                <span className="text-[8px] uppercase tracking-wider font-bold">Voice</span>
                             </button>
                         </div>

                         {/* Manual Shot Log */}
                         <button 
                            onClick={() => setShowShotLogger(true)}
                            className="w-full py-4 glass-card rounded-xl text-[9px] uppercase tracking-[0.2em] text-zinc-500 hover:text-white hover:border-amber-600/30 transition-colors font-bold"
                         >
                            Log Shot Data
                         </button>
                    </div>
                    
                    {/* Advice Popup */}
                    {caddieAdvice && (
                       <div className="absolute bottom-40 left-6 right-6 bg-black/90 border border-amber-500/50 p-8 rounded-2xl shadow-[0_20px_60px_-10px_rgba(0,0,0,0.9)] backdrop-blur-2xl animate-fade-in z-30">
                          <div className="flex justify-between items-start mb-4">
                             <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-amber-600 flex items-center justify-center shadow-[0_0_15px_rgba(217,119,6,0.4)]">
                                   <Brain size={16} className="text-black" />
                                </div>
                                <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest">Zephyr Analysis</span>
                             </div>
                             <button onClick={() => setCaddieAdvice(null)} className="p-1 hover:bg-white/10 rounded-full"><X size={16} /></button>
                          </div>
                          <p className="text-xl font-serif italic text-white leading-relaxed tracking-wide">"{caddieAdvice}"</p>
                       </div>
                    )}
                  </div>
                  
                  {/* Overlays */}
                  {showScorecard && (
                      <div className="absolute inset-0 z-40 bg-black/95 backdrop-blur-2xl animate-fade-in flex flex-col">
                          <div className="p-8 border-b border-white/10 flex justify-between items-center bg-black/50">
                              <h2 className="text-2xl font-serif italic text-white">Scorecard</h2>
                              <button onClick={() => setShowScorecard(false)} className="p-2 hover:bg-white/10 rounded-full"><X size={24} /></button>
                          </div>
                          <div className="flex-1 overflow-y-auto p-6">
                              {activeCourse.holes.map((h, i) => (
                                  <div key={h.number} className={`flex items-center justify-between p-5 border-b border-white/5 ${i === activeHoleIndex ? 'bg-amber-900/10 border-amber-900/30' : ''}`}>
                                      <div>
                                          <div className="text-sm text-white font-bold mb-0.5">Hole {h.number}</div>
                                          <div className="text-xs text-zinc-500 font-mono">Par {h.par} &bull; {h.distance}m</div>
                                      </div>
                                      <div className="flex items-center gap-6">
                                          <button onClick={() => handleScoreChange(i, -1)} className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors"><Minus size={16} /></button>
                                          <span className="text-2xl font-mono text-white w-8 text-center">{roundScores[i+1] || '-'}</span>
                                          <button onClick={() => handleScoreChange(i, 1)} className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors"><Plus size={16} /></button>
                                      </div>
                                  </div>
                              ))}
                          </div>
                          <div className="p-8 border-t border-white/10 bg-black">
                              <button onClick={finishRound} className="w-full py-4 bg-amber-600 text-black font-bold uppercase tracking-widest rounded-xl hover:bg-amber-500 transition-colors shadow-[0_0_20px_rgba(217,119,6,0.3)]">
                                  Sign & Finish Round
                              </button>
                          </div>
                      </div>
                  )}

                  {showShotLogger && (
                      <ShotLogger 
                        clubs={MOCK_CLUB_DISTANCES} 
                        holeNumber={activeHoleIndex + 1}
                        onSave={saveShotLog} 
                        onClose={() => setShowShotLogger(false)} 
                      />
                  )}

                  {showCaddieOverlay && (
                      <VoiceCaddieOverlay 
                        course={activeCourse}
                        hole={activeCourse.holes[activeHoleIndex]}
                        distToPin={distanceToPin}
                        clubs={MOCK_CLUB_DISTANCES}
                        weather={weather}
                        bio={{heartRate: 85, hrv: 50, focusScore: 80, stressLevel: 'LOW'}}
                        shotLogs={shotLogs}
                        onClose={() => setShowCaddieOverlay(false)}
                      />
                  )}
                </>
            )}

            {view === AppView.SIMULATOR && (
                <div className="h-full flex flex-col pb-20 animate-fade-in">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                       <div className="flex items-center gap-4">
                          <button onClick={() => setView(AppView.DASHBOARD)} className="p-3 rounded-full border border-zinc-800 bg-black/50 hover:bg-zinc-900 transition-colors text-zinc-400">
                             <ChevronLeft size={22} />
                          </button>
                          <div>
                             <h2 className="text-2xl font-serif italic text-white flex items-center gap-3">
                                Sim Lab 
                                <span className="text-[9px] text-[#007cc3] font-sans font-bold uppercase tracking-widest px-2 py-0.5 border border-[#007cc3]/30 rounded bg-[#007cc3]/10">
                                   Powered by Garmin®
                                </span>
                             </h2>
                          </div>
                       </div>
                       
                       {/* Connection Status */}
                       <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${
                           simStatus === 'connected' ? 'border-emerald-900 bg-emerald-950/30' : 'border-zinc-800 bg-black'
                       }`}>
                           {simStatus === 'connected' ? (
                               <>
                                 <div className="relative flex h-2 w-2">
                                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                   <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                 </div>
                                 <span className="text-[9px] text-emerald-500 uppercase tracking-widest font-bold">Uplink Active</span>
                                 <span className="text-[9px] text-zinc-600 font-mono border-l border-zinc-700 pl-2">{simLatency}ms</span>
                                 <Triangle size={8} className="text-[#007cc3] fill-[#007cc3]" />
                               </>
                           ) : (
                               <>
                                 <Loader2 size={10} className="animate-spin text-amber-500" />
                                 <span className="text-[9px] text-amber-500 uppercase tracking-widest font-bold">Searching...</span>
                               </>
                           )}
                       </div>
                    </div>

                    {/* Sim Content Grid */}
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 relative">
                         {/* Watermark */}
                         <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                             <Triangle size={400} />
                         </div>

                         {/* Telemetry Display */}
                         <div className="glass-panel-ultra rounded-xl p-8 relative overflow-hidden flex flex-col justify-center">
                             <div className="absolute top-0 right-0 p-4 opacity-20 text-[#007cc3]">
                                <Server size={28} />
                             </div>
                             
                             {!simData ? (
                                 <div className="h-full flex flex-col items-center justify-center text-zinc-600">
                                     <Wifi size={48} className="mb-6 opacity-30" />
                                     <p className="text-xs uppercase tracking-widest font-bold opacity-60">Awaiting Launch Monitor Data</p>
                                 </div>
                             ) : (
                                 <div className="grid grid-cols-2 gap-10 h-full">
                                     <div>
                                         <div className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mb-2">Carry Distance</div>
                                         <div className="text-6xl font-light text-white tracking-tighter tabular-nums">{simData.carryDistance}<span className="text-lg text-zinc-600 font-normal">m</span></div>
                                     </div>
                                     <div>
                                         <div className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mb-2">Total Distance</div>
                                         <div className="text-6xl font-light text-zinc-400 tracking-tighter tabular-nums">{simData.totalDistance}<span className="text-lg text-zinc-600 font-normal">m</span></div>
                                     </div>
                                     <div>
                                         <div className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mb-2">Ball Speed</div>
                                         <div className="text-4xl font-light text-amber-500 tracking-tighter tabular-nums">{simData.ballSpeed} <span className="text-xs text-zinc-600 font-normal">kph</span></div>
                                     </div>
                                     <div>
                                         <div className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold mb-2">Spin Rate</div>
                                         <div className="text-4xl font-light text-[#007cc3] tracking-tighter tabular-nums">{simData.spinRate} <span className="text-xs text-zinc-600 font-normal">rpm</span></div>
                                     </div>
                                     <div className="col-span-2 mt-auto p-5 bg-black/40 rounded-lg border border-white/5 backdrop-blur-sm">
                                         <div className="flex items-center gap-2 mb-2">
                                             <Brain size={12} className="text-amber-500" />
                                             <span className="text-[9px] text-amber-500 uppercase tracking-widest font-bold">AI Swing Coach</span>
                                         </div>
                                         <p className="text-lg font-serif italic text-zinc-300 leading-relaxed">{simCoaching || "Analyzing swing mechanics..."}</p>
                                     </div>
                                 </div>
                             )}
                         </div>

                         {/* Control Panel / Lab Mode */}
                         <div className="bg-onyx-matte border border-white/5 rounded-xl p-8 flex flex-col shadow-inner">
                             <div className="flex items-center justify-between mb-8">
                                 <h3 className="text-xs text-zinc-400 uppercase tracking-widest font-bold flex items-center gap-2">
                                     <Sliders size={14} /> Variable Control Deck
                                 </h3>
                                 <button 
                                   onClick={() => setIsSimManualMode(!isSimManualMode)}
                                   className={`text-[9px] px-3 py-1.5 rounded-full border uppercase font-bold transition-colors ${
                                       isSimManualMode ? 'bg-amber-900/20 text-amber-500 border-amber-900' : 'bg-zinc-900 text-zinc-600 border-zinc-800'
                                   }`}
                                 >
                                     {isSimManualMode ? 'Manual Override' : 'Live Sensor'}
                                 </button>
                             </div>

                             <div className={`space-y-8 flex-1 ${!isSimManualMode ? 'opacity-30 pointer-events-none grayscale' : ''}`}>
                                 <div className="space-y-4">
                                     <div className="flex justify-between text-xs font-mono tracking-wider">
                                         <span>Club Speed</span>
                                         <span className="text-amber-500 font-bold">{manualSimParams.clubSpeed} mph</span>
                                     </div>
                                     <div className="relative h-6 flex items-center">
                                        <input 
                                            type="range" min="60" max="140" 
                                            value={manualSimParams.clubSpeed}
                                            onChange={(e) => setManualSimParams({...manualSimParams, clubSpeed: Number(e.target.value)})}
                                            className="w-full z-10 opacity-0 absolute inset-0 cursor-pointer"
                                        />
                                        <div className="w-full h-0.5 bg-zinc-800 absolute"></div>
                                        <div className="h-0.5 bg-amber-600 absolute" style={{width: `${((manualSimParams.clubSpeed - 60) / 80) * 100}%`}}></div>
                                        <div className="w-4 h-4 rounded-full bg-zinc-900 border border-zinc-500 absolute shadow-lg" style={{left: `${((manualSimParams.clubSpeed - 60) / 80) * 100}%`, transform: 'translateX(-8px)'}}></div>
                                     </div>
                                 </div>
                                 <div className="space-y-4">
                                     <div className="flex justify-between text-xs font-mono tracking-wider">
                                         <span>Launch Angle</span>
                                         <span className="text-amber-500 font-bold">{manualSimParams.launchAngle}°</span>
                                     </div>
                                      <div className="relative h-6 flex items-center">
                                        <input 
                                          type="range" min="0" max="45" 
                                          value={manualSimParams.launchAngle}
                                          onChange={(e) => setManualSimParams({...manualSimParams, launchAngle: Number(e.target.value)})}
                                          className="w-full z-10 opacity-0 absolute inset-0 cursor-pointer"
                                        />
                                        <div className="w-full h-0.5 bg-zinc-800 absolute"></div>
                                        <div className="h-0.5 bg-amber-600 absolute" style={{width: `${(manualSimParams.launchAngle / 45) * 100}%`}}></div>
                                        <div className="w-4 h-4 rounded-full bg-zinc-900 border border-zinc-500 absolute shadow-lg" style={{left: `${(manualSimParams.launchAngle / 45) * 100}%`, transform: 'translateX(-8px)'}}></div>
                                     </div>
                                 </div>
                                 <div className="space-y-4">
                                     <div className="flex justify-between text-xs font-mono tracking-wider">
                                         <span>Spin Rate</span>
                                         <span className="text-[#007cc3] font-bold">{manualSimParams.spinRate} rpm</span>
                                     </div>
                                     <div className="relative h-6 flex items-center">
                                        <input 
                                          type="range" min="1000" max="10000" step="100"
                                          value={manualSimParams.spinRate}
                                          onChange={(e) => setManualSimParams({...manualSimParams, spinRate: Number(e.target.value)})}
                                          className="w-full z-10 opacity-0 absolute inset-0 cursor-pointer"
                                        />
                                        <div className="w-full h-0.5 bg-zinc-800 absolute"></div>
                                        <div className="h-0.5 bg-[#007cc3] absolute" style={{width: `${((manualSimParams.spinRate - 1000) / 9000) * 100}%`}}></div>
                                        <div className="w-4 h-4 rounded-full bg-zinc-900 border border-zinc-500 absolute shadow-lg" style={{left: `${((manualSimParams.spinRate - 1000) / 9000) * 100}%`, transform: 'translateX(-8px)'}}></div>
                                     </div>
                                 </div>
                             </div>
                         </div>
                    </div>
                </div>
            )}

            {/* Navigation Dock - Floating Ultra Glass */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-2xl border border-white/10 rounded-full px-8 py-5 flex items-center gap-10 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.8)] z-50">
               <button onClick={() => setView(AppView.DASHBOARD)} className={`transition-all duration-300 ${view === AppView.DASHBOARD ? 'text-amber-500 -translate-y-2 scale-110 drop-shadow-[0_10px_10px_rgba(217,119,6,0.3)]' : 'text-zinc-600 hover:text-white'}`}>
                  <Menu size={22} />
               </button>
               <button onClick={() => setView(AppView.COURSE_SELECT)} className={`transition-all duration-300 ${view === AppView.COURSE_SELECT ? 'text-amber-500 -translate-y-2 scale-110 drop-shadow-[0_10px_10px_rgba(217,119,6,0.3)]' : 'text-zinc-600 hover:text-white'}`}>
                  <Map size={22} />
               </button>
               <div className="w-px h-8 bg-white/10"></div>
               <button onClick={() => setView(AppView.SIMULATOR)} className={`transition-all duration-300 ${view === AppView.SIMULATOR ? 'text-[#007cc3] -translate-y-2 scale-110 drop-shadow-[0_10px_10px_rgba(0,124,195,0.3)]' : 'text-zinc-600 hover:text-white'}`}>
                  <Activity size={22} />
               </button>
               <button onClick={() => setIsEditingProfile(true)} className={`transition-all duration-300 ${view === AppView.PROFILE ? 'text-amber-500 -translate-y-2 scale-110 drop-shadow-[0_10px_10px_rgba(217,119,6,0.3)]' : 'text-zinc-600 hover:text-white'}`}>
                  <User size={22} />
               </button>
            </div>
         </main>
      </div>

      {/* Profile Edit Modal */}
      {isEditingProfile && (
          <div className="fixed inset-0 z-[70] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-onyx-matte border border-zinc-800 p-10 rounded-2xl max-w-sm w-full shadow-2xl">
                  <h3 className="text-2xl font-serif italic text-white mb-8">Member Profile</h3>
                  <div className="space-y-6">
                      <div>
                          <label className="text-[9px] uppercase tracking-widest text-zinc-500 mb-2 block font-bold">Designation</label>
                          <input 
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full bg-black border border-zinc-800 p-4 text-white focus:border-amber-500 outline-none rounded-lg text-lg"
                          />
                      </div>
                      <div className="flex gap-3 mt-6">
                          <button onClick={saveProfileName} className="flex-1 py-4 bg-amber-600 text-black font-bold uppercase tracking-widest text-xs rounded-lg hover:bg-amber-500 transition-colors">Confirm</button>
                          <button onClick={() => setIsEditingProfile(false)} className="px-6 py-4 bg-zinc-900 text-zinc-400 font-bold uppercase tracking-widest text-xs rounded-lg hover:bg-zinc-800 transition-colors">Cancel</button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}
