export interface PassengerData {
  bookingRef: string; // 6-digit PNR (e.g. K7R9XP)
  lastName: string;   // e.g. HONG
  firstName: string;  // e.g. GILDONG
  birthDate: string;  // YYYY-MM-DD
  passportNo: string; // e.g. M12345678
  gender: 'M' | 'F';
  phone?: string;
  email?: string;
}

export type OccupancyRate = 0 | 30 | 70 | 95;
export type DisturbanceLevel = 0 | 1 | 2 | 3 | 4 | 5;
export type AircraftType = 'B777-300ER' | 'B787-9';
export type ChallengeGoal = 'ANY' | 'EXIT_ROW' | 'FORWARD_WINDOW' | 'AISLE_PREF';

export interface SimulationConfig {
  infoMode: 'CUSTOM' | 'RANDOM';
  occupancy: OccupancyRate;
  disturbance: DisturbanceLevel;
  aircraft: AircraftType;
  goal: ChallengeGoal;
  soundEnabled: boolean;
}

export type AppStep = 'INTRO' | 'TERMS' | 'PASSENGER' | 'SEAT_MAP' | 'RESULT';

export interface SeatInfo {
  id: string; // e.g. '28A'
  row: number;
  col: string; // 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K'
  status: 'AVAILABLE' | 'OCCUPIED' | 'SELECTED' | 'SNATCHED';
  isExitRow: boolean;
  isExtraLegroom: boolean;
  isBassinet: boolean;
  isWingRow: boolean;
  isNearLavatory: boolean;
  seatType: 'WINDOW' | 'AISLE' | 'MIDDLE';
  ratingTier: 'S+' | 'S' | 'A' | 'B' | 'C';
  features: string[];
}

export interface SimulationResult {
  id: string;
  timestamp: number;
  totalTimeMs: number;
  step1TimeMs: number; // Terms
  step2TimeMs: number; // Passenger form
  step3TimeMs: number; // Seat map
  selectedSeat: SeatInfo;
  passenger: PassengerData;
  config: SimulationConfig;
  tier: string;
  tierBadge: string;
  rankPercentile: number;
  speedRankDesc: string;
}
