
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  COURSE_SELECT = 'COURSE_SELECT',
  ACTIVE_ROUND = 'ACTIVE_ROUND',
  SIMULATOR = 'SIMULATOR',
  PROFILE = 'PROFILE',
  MARKETPLACE = 'MARKETPLACE'
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Course {
  id: string;
  name: string;
  location: string;
  par: number;
  holes: Hole[];
  image: string;
  signatureIcon: 'ocean' | 'mountain' | 'trophy';
  architect?: string;
  established?: number;
  tourHistory?: string;
}

export interface Hole {
  number: number;
  par: number;
  handicap: number;
  distance: number; // in yards from back tees (static scorecard distance)
  description: string;
  coordinates: Coordinates; // Center of green
}

export interface BioMetrics {
  heartRate: number;
  hrv: number; // Heart Rate Variability (ms)
  focusScore: number; // 0-100
  stressLevel: 'LOW' | 'MODERATE' | 'HIGH';
}

export interface WeatherCondition {
  temp: number;
  windSpeed: number;
  windDirection: string;
  condition: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number; // 0 to 100
  rarity: 'COMMON' | 'RARE' | 'LEGENDARY';
}

export interface UserStats {
  name: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  handicap: number;
  roundsPlayed: number;
  longestDrive: number;
  greenInRegulation: number;
  totalDistanceWalkedYards: number;
  achievements: Achievement[];
  activeRoundId?: string;
}

export interface ShotData {
  club: string;
  distance: number;
  apex: number;
  ballSpeed: number;
}

export interface Club {
  name: string;
  distance: number;
}

export type ShotResult = 'Fairway' | 'GIR' | 'Rough' | 'Sand' | 'Recovery' | 'Penalty';

export interface ShotLog {
  id: string;
  holeNumber: number;
  club: string;
  distance: number;
  ballSpeed?: number;
  result: ShotResult;
  timestamp: number;
}

export interface LaunchMonitorData {
  clubSpeed: number; // mph
  ballSpeed: number; // mph
  launchAngle: number; // degrees
  spinRate: number; // rpm
  carryDistance: number; // yards
  totalDistance: number; // yards
  offline: number; // yards (negative left, positive right)
  timestamp: number;
}

export interface MarketplaceItem {
  id: string;
  title: string;
  description: string;
  price: string;
  image: string;
  category: 'COURSE_PACK' | 'AI_MODEL' | 'SIM_SKIN';
  purchased: boolean;
}
