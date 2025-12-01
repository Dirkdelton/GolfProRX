
import { Course, UserStats, Club, MarketplaceItem } from './types';

export const MOCK_COURSES: Course[] = [
  {
    id: 'c1',
    name: 'Cypress Point Club',
    location: 'Pebble Beach, CA',
    par: 72,
    image: 'https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?q=80&w=800&auto=format&fit=crop',
    signatureIcon: 'ocean',
    architect: 'Alister MacKenzie',
    established: 1928,
    tourHistory: 'The "Sistine Chapel of Golf". Known for the dramatic 16th hole over the Pacific.',
    holes: Array.from({ length: 18 }, (_, i) => ({
      number: i + 1,
      par: [3, 4, 5, 4, 5, 3, 4, 4, 4][i % 9], 
      handicap: i + 1,
      distance: 320 + Math.floor(Math.random() * 180), // Meters
      description: `A challenging hole with ocean breeze impacting the approach shot.`,
      coordinates: {
        latitude: 36.5795 + (i * 0.004),
        longitude: -121.9626 + (i * 0.004)
      }
    }))
  },
  {
    id: 'c2',
    name: 'Pine Valley Golf Club',
    location: 'Pine Valley, NJ',
    par: 70,
    image: 'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?q=80&w=800&auto=format&fit=crop',
    signatureIcon: 'mountain',
    architect: 'George Crump / H.S. Colt',
    established: 1913,
    tourHistory: 'Consistently ranked #1 in the world. Famous for the "Hell\'s Half Acre" hazard on the 7th.',
    holes: Array.from({ length: 18 }, (_, i) => ({
      number: i + 1,
      par: [4, 4, 3, 4, 4, 5, 4, 3, 4][i % 9],
      handicap: 18 - i,
      distance: 280 + Math.floor(Math.random() * 220), // Meters
      description: `Narrow fairway protected by dense pines and sandy waste areas.`,
      coordinates: {
        latitude: 39.7909 + (i * 0.003),
        longitude: -74.9743 + (i * 0.003)
      }
    }))
  },
  {
    id: 'c3',
    name: 'Augusta National',
    location: 'Augusta, GA',
    par: 72,
    image: 'https://images.unsplash.com/photo-1592919505780-30395071b483?q=80&w=800&auto=format&fit=crop',
    signatureIcon: 'trophy',
    architect: 'Bobby Jones / Alister MacKenzie',
    established: 1933,
    tourHistory: 'Home of the Masters Tournament. Amen Corner (11, 12, 13) is the most famous stretch in golf.',
    holes: Array.from({ length: 18 }, (_, i) => ({
      number: i + 1,
      par: [4, 5, 4, 3, 4, 3, 4, 5, 4][i % 9],
      handicap: i + 1,
      distance: 350 + Math.floor(Math.random() * 160), // Meters
      description: `Iconic hole with rapid undulating greens.`,
      coordinates: {
        latitude: 33.5021 + (i * 0.003),
        longitude: -82.0226 + (i * 0.003)
      }
    }))
  }
];

export const MOCK_USER_STATS: UserStats = {
  name: "Brett",
  level: 14,
  xp: 3450,
  xpToNextLevel: 5000,
  handicap: 8.4,
  roundsPlayed: 12,
  longestDrive: 285, // Meters
  greenInRegulation: 62,
  totalDistanceWalkedYards: 13200, // Kept property name for compatibility, but value represents Meters
  achievements: [
    {
      id: 'a1',
      title: 'Bomber',
      description: 'Drive over 275 meters',
      icon: 'flame',
      unlocked: true,
      progress: 100,
      rarity: 'LEGENDARY'
    },
    {
      id: 'a2',
      title: 'Marathon',
      description: 'Walk 80 km total',
      icon: 'footprints',
      unlocked: false,
      progress: 65,
      rarity: 'COMMON'
    },
    {
      id: 'a3',
      title: 'Sharpshooter',
      description: 'Hit 12 GIR in one round',
      icon: 'target',
      unlocked: true,
      progress: 100,
      rarity: 'RARE'
    }
  ]
};

export const MOCK_MARKETPLACE: MarketplaceItem[] = [
  {
    id: 'm1',
    title: 'The Majors Collection',
    description: 'High-res LIDAR data for Augusta, St Andrews, and Pebble Beach.',
    price: '$49.99',
    category: 'COURSE_PACK',
    image: 'https://images.unsplash.com/photo-1592919505780-30395071b483?q=80&w=400&auto=format&fit=crop',
    purchased: false
  },
  {
    id: 'm2',
    title: 'SwingNet AI Pro',
    description: 'Advanced biomechanical analysis using Gemni 2.5 Flash Vision.',
    price: '$19.99/mo',
    category: 'AI_MODEL',
    image: 'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?q=80&w=400&auto=format&fit=crop',
    purchased: true
  },
  {
    id: 'm3',
    title: 'Midnight Carbon Skin',
    description: 'Exclusive dark-mode interface for the simulator bay.',
    price: '$9.99',
    category: 'SIM_SKIN',
    image: 'https://images.unsplash.com/photo-1628243426757-b092b0b7405c?q=80&w=400&auto=format&fit=crop',
    purchased: false
  }
];

// Converted approx to Meters
export const MOCK_CLUB_DISTANCES: Club[] = [
  { name: "Driver", distance: 250 },
  { name: "3 Wood", distance: 225 },
  { name: "Hybrid", distance: 200 },
  { name: "4 Iron", distance: 185 },
  { name: "5 Iron", distance: 175 },
  { name: "6 Iron", distance: 160 },
  { name: "7 Iron", distance: 145 },
  { name: "8 Iron", distance: 135 },
  { name: "9 Iron", distance: 125 },
  { name: "PW", distance: 110 },
  { name: "GW", distance: 95 },
  { name: "SW", distance: 82 },
  { name: "LW", distance: 68 },
];

export const INITIAL_WEATHER = {
  temp: 22, // Celsius
  windSpeed: 20, // KMH
  windDirection: 'NE',
  condition: 'Partly Cloudy'
};
