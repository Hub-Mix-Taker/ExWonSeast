import { PassengerData } from '../types';

export interface FlightInfo {
  flightNo: string;
  airline: string;
  origin: {
    code: string;
    city: string;
    airport: string;
    terminal: string;
  };
  destination: {
    code: string;
    city: string;
    airport: string;
    terminal: string;
  };
  departureDate: string;
  departureTime: string;
  aircraft: string;
  cabinClass: string;
}

export const SAMPLE_FLIGHT: FlightInfo = {
  flightNo: 'KE081',
  airline: '대한항공 (Korean Air)',
  origin: {
    code: 'ICN',
    city: '서울/인천',
    airport: '인천국제공항',
    terminal: '제2여객터미널 (T2)',
  },
  destination: {
    code: 'JFK',
    city: '뉴욕',
    airport: '존 F. 케네디 국제공항',
    terminal: '제1터미널 (T1)',
  },
  departureDate: '2026.11.15 (일)',
  departureTime: '10:00',
  aircraft: 'Boeing 777-300ER',
  cabinClass: '일반석 (Economy)',
};

const RANDOM_NAMES = [
  { last: 'KIM', first: 'MINJUN', gender: 'M' as const },
  { last: 'LEE', first: 'JIWON', gender: 'F' as const },
  { last: 'PARK', first: 'SEOWOO', gender: 'M' as const },
  { last: 'CHOI', first: 'DAEHO', gender: 'M' as const },
  { last: 'JUNG', first: 'SOHEE', gender: 'F' as const },
  { last: 'KANG', first: 'TAEYANG', gender: 'M' as const },
  { last: 'YOON', first: 'CHAERIN', gender: 'F' as const },
  { last: 'SHIN', first: 'HYUNWOO', gender: 'M' as const },
  { last: 'HAN', first: 'EUNJI', gender: 'F' as const },
  { last: 'SONG', first: 'MINSEO', gender: 'M' as const },
];

function generateRandomPNR(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // Avoid confusing 0,1,I,O
  let pnr = '';
  for (let i = 0; i < 6; i++) {
    pnr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pnr;
}

function generateRandomPassport(): string {
  const letters = 'MSR';
  const letter = letters.charAt(Math.floor(Math.random() * letters.length));
  const num = Math.floor(10000000 + Math.random() * 90000000);
  return `${letter}${num}`;
}

function generateRandomBirthDate(): string {
  const year = Math.floor(1982 + Math.random() * 22); // 1982 to 2004
  const month = String(Math.floor(1 + Math.random() * 12)).padStart(2, '0');
  const day = String(Math.floor(1 + Math.random() * 28)).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function generateRandomMissionPassenger(): PassengerData {
  const chosen = RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)];
  return {
    bookingRef: generateRandomPNR(),
    lastName: chosen.last,
    firstName: chosen.first,
    birthDate: generateRandomBirthDate(),
    passportNo: generateRandomPassport(),
    gender: chosen.gender,
    phone: `010-${Math.floor(2000 + Math.random() * 8000)}-${Math.floor(1000 + Math.random() * 9000)}`,
    email: `${chosen.first.toLowerCase()}.${chosen.last.toLowerCase()}@koreanair.sim`,
  };
}

const LOCAL_STORAGE_KEY_USER_PRESET = 'seatcatch_user_custom_preset_v1';
const LOCAL_STORAGE_KEY_HISTORY = 'seatcatch_history_records_v1';
const LOCAL_STORAGE_KEY_ONBOARDING = 'seatcatch_onboarding_completed_v1';

export function getHasCompletedOnboarding(): boolean {
  try {
    return localStorage.getItem(LOCAL_STORAGE_KEY_ONBOARDING) === 'true';
  } catch {
    return false;
  }
}

export function markOnboardingCompleted() {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_ONBOARDING, 'true');
  } catch {
    // ignore
  }
}

export function getStoredUserPreset(): PassengerData {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_USER_PRESET);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // fallback
  }
  return {
    bookingRef: 'K7R9XP',
    lastName: 'HONG',
    firstName: 'GILDONG',
    birthDate: '1995-04-12',
    passportNo: 'M87654321',
    gender: 'M',
    phone: '010-1234-5678',
    email: 'gildong.hong@example.com',
  };
}

export function saveStoredUserPreset(data: PassengerData) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_USER_PRESET, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export function getStoredHistory(): any[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_HISTORY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveHistoryRecord(record: any) {
  try {
    const history = getStoredHistory();
    history.unshift(record);
    // Keep max 20 records
    localStorage.setItem(LOCAL_STORAGE_KEY_HISTORY, JSON.stringify(history.slice(0, 20)));
  } catch {
    // ignore
  }
}
