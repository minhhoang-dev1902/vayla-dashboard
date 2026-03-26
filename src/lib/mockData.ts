import { DashboardStats, Event, Platform } from '../features/shared/types/common.types';

// Mock API delay
export const mockDelay = (ms: number = 1000) => 
  new Promise(resolve => setTimeout(resolve, ms));

// Dashboard Stats
export const mockDashboardStats: DashboardStats = {
  activeEvents: 24,
  totalSubmissions: 1284,
  settlementPending: 7,
  totalUsers: 3920,
};

// Platform Data
export const mockPlatforms: Platform[] = [
  {
    id: '1',
    name: 'Vayla Arena',
    logo: 'VA',
    feesCollected: '45,200 USDC',
    distributed: '32,850 USDC',
  },
  {
    id: '2',
    name: 'GameFi Protocol',
    logo: 'GF',
    feesCollected: '38,500 USDC',
    distributed: '28,200 USDC',
  },
  {
    id: '3',
    name: 'Web3 Challenge',
    logo: 'W3',
    feesCollected: '52,100 USDC',
    distributed: '41,300 USDC',
  },
];

// Events Data
export const mockEvents: Event[] = [
  {
    id: '1',
    initials: 'GM',
    color: '#8b5cf6',
    name: 'Global Metaverse Summit',
    status: 'active',
    submissions: 312,
    prizePool: '10,000 USDC',
    date: '2024-03-15',
  },
  {
    id: '2',
    initials: 'DP',
    color: '#ec4899',
    name: 'DePIN Public Initiative',
    status: 'pending',
    submissions: 89,
    prizePool: '5,500 USDC',
    date: '2024-03-20',
  },
  {
    id: '3',
    initials: 'NT',
    color: '#f59e0b',
    name: 'NFT Trading Spotlight',
    status: 'active',
    submissions: 201,
    prizePool: '7,200 USDC',
    date: '2024-03-18',
  },
  {
    id: '4',
    initials: 'WC',
    color: '#6b7280',
    name: 'Web3 Creator Challenge',
    status: 'draft',
    submissions: 45,
    prizePool: '3,000 USDC',
    date: '2024-03-25',
  },
  {
    id: '5',
    initials: 'BC',
    color: '#3b82f6',
    name: 'Blockchain Conference',
    status: 'active',
    submissions: 178,
    prizePool: '8,500 USDC',
    date: '2024-03-22',
  },
  {
    id: '6',
    initials: 'DA',
    color: '#10b981',
    name: 'DeFi Arena Championship',
    status: 'active',
    submissions: 256,
    prizePool: '12,000 USDC',
    date: '2024-03-28',
  },
  {
    id: '7',
    initials: 'MT',
    color: '#ef4444',
    name: 'Metaverse Tour',
    status: 'pending',
    submissions: 134,
    prizePool: '6,800 USDC',
    date: '2024-04-01',
  },
  {
    id: '8',
    initials: 'CS',
    color: '#8b5cf6',
    name: 'Crypto Sports League',
    status: 'active',
    submissions: 289,
    prizePool: '9,500 USDC',
    date: '2024-03-30',
  },
  {
    id: '9',
    initials: 'GE',
    color: '#ec4899',
    name: 'GameFi Expo',
    status: 'draft',
    submissions: 67,
    prizePool: '4,200 USDC',
    date: '2024-04-05',
  },
  {
    id: '10',
    initials: 'WS',
    color: '#f59e0b',
    name: 'Web3 Summit',
    status: 'active',
    submissions: 345,
    prizePool: '15,000 USDC',
    date: '2024-04-10',
  },
  {
    id: '11',
    initials: 'NC',
    color: '#6b7280',
    name: 'NFT Convention',
    status: 'pending',
    submissions: 98,
    prizePool: '5,000 USDC',
    date: '2024-04-12',
  },
  {
    id: '12',
    initials: 'DD',
    color: '#3b82f6',
    name: 'DAO Development Forum',
    status: 'active',
    submissions: 223,
    prizePool: '11,000 USDC',
    date: '2024-04-15',
  },
];

// Mock API functions
export const fetchDashboardStats = async (): Promise<DashboardStats> => {
  await mockDelay(800);
  return mockDashboardStats;
};

export const fetchEvents = async (): Promise<Event[]> => {
  await mockDelay(1000);
  return mockEvents;
};

export const fetchPlatforms = async (): Promise<Platform[]> => {
  await mockDelay(600);
  return mockPlatforms;
};
