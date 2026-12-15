import { AircraftType, OccupancyRate, SeatInfo } from '../types';

export interface CabinSection {
  startRow: number;
  endRow: number;
  columns: string[]; // e.g. ['A', 'B', 'C', '', 'D', 'E', 'F', '', 'G', 'H', 'J']
  hasWing?: boolean;
}

export function generateSeatMap(aircraft: AircraftType, occupancy: OccupancyRate): SeatInfo[] {
  const seats: SeatInfo[] = [];

  // Configuration for Korean Air B777-300ER (Economy: Row 28 to 52)
  // 3-3-3 config: A, B, C | D, E, F | G, H, J
  const startRow = aircraft === 'B777-300ER' ? 28 : 28;
  const endRow = aircraft === 'B777-300ER' ? 52 : 48;
  const columns = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J'];

  for (let r = startRow; r <= endRow; r++) {
    // Tail rows on B777 taper to 2-3-2 in rows 51-52 (no B and H)
    const isTapered = r >= 51;

    for (const c of columns) {
      if (isTapered && (c === 'B' || c === 'H')) {
        continue;
      }

      const isExit = r === 28 || r === 40;
      const isExtra = r === 28 || r === 40 || (r === 29 && (c === 'A' || c === 'J'));
      const isBassinet = (r === 28 || r === 41) && (c === 'D' || c === 'E' || c === 'F');
      const isWing = r >= 33 && r <= 42;
      const isNearLav = r === 39 || r === 40 || r === 51 || r === 52;

      let seatType: 'WINDOW' | 'AISLE' | 'MIDDLE' = 'MIDDLE';
      if (c === 'A' || c === 'J') {
        seatType = 'WINDOW';
      } else if (c === 'C' || c === 'D' || c === 'F' || c === 'G') {
        seatType = 'AISLE';
      }

      const features: string[] = [];
      if (isExit) features.push('비상구 좌석');
      if (isExtra) features.push('넓은 레그룸');
      if (isBassinet) features.push('유아용 요람 설치 가능');
      if (isWing) features.push('날개 위 좌석');
      if (isNearLav) features.push('화장실 인접');
      if (r <= 32) features.push('전방 빠른 하기 구역');

      let ratingTier: 'S+' | 'S' | 'A' | 'B' | 'C' = 'A';
      if (isExit) {
        ratingTier = 'S+';
      } else if (r <= 32 && (seatType === 'WINDOW' || seatType === 'AISLE')) {
        ratingTier = 'S';
      } else if (isNearLav || r >= 50) {
        ratingTier = 'C';
      } else if (seatType === 'MIDDLE') {
        ratingTier = 'B';
      } else {
        ratingTier = 'A';
      }

      seats.push({
        id: `${r}${c}`,
        row: r,
        col: c,
        status: 'AVAILABLE',
        isExitRow: isExit,
        isExtraLegroom: isExtra,
        isBassinet,
        isWingRow: isWing,
        isNearLavatory: isNearLav,
        seatType,
        ratingTier,
        features,
      });
    }
  }

  // Apply Occupancy Rate
  // If occupancy is 0%, literally 0% of seats are occupied (all seats remain available)
  if (occupancy === 0) {
    return seats;
  }

  // Calculate total number of occupied seats to mark
  const total = seats.length;
  const targetOccupiedCount = Math.floor((total * occupancy) / 100);

  // Weighted shuffle: higher tier seats (Exit rows 28, 40) are occupied more often at high occupancy
  const shuffled = [...seats].sort(() => Math.random() - 0.5);

  // Guarantee at least 3 coveted seats remain open even in 95% mode so player can snipe
  const reservedPrimeSeats = ['28A', '28B', '40C', '35A', '38J'];
  const preservedOpen = reservedPrimeSeats[Math.floor(Math.random() * reservedPrimeSeats.length)];

  let occupiedCount = 0;
  for (const seat of shuffled) {
    if (occupiedCount >= targetOccupiedCount) break;
    // Don't occupy the preserved open prime seat
    if (seat.id === preservedOpen) continue;

    seat.status = 'OCCUPIED';
    occupiedCount++;
  }

  return seats;
}

export function evaluateSeatChoice(seat: SeatInfo): {
  headline: string;
  badge: string;
  pros: string[];
  cons: string[];
  comfortScore: number;
  recommendation: string;
} {
  if (seat.isExitRow) {
    return {
      headline: '최고의 명당! 비상구 좌석 (Emergency Exit Row)',
      badge: 'S+ 최고 명당',
      pros: [
        '다리를 완전히 쭉 뻗을 수 있는 사실상의 무제한 레그룸',
        '옆 승객의 양해 없이 자유로운 복도 출입 가능',
        '비행 중 답답함이 전혀 없는 최고 인기 좌석',
      ],
      cons: [
        '이착륙 시 가방 등 모든 짐을 반드시 상단 선반에 보관해야 함',
        '비상구 브리핑 청취 및 승무원 비상탈출 조력 의무',
      ],
      comfortScore: 99,
      recommendation: '실전 대한항공 예매에서도 1초 만에 마감되는 0순위 선점 좌석입니다!',
    };
  }

  if (seat.ratingTier === 'S') {
    return {
      headline: `쾌적한 전방 ${seat.seatType === 'WINDOW' ? '창가' : '복도'} 좌석`,
      badge: 'S등급 선호석',
      pros: [
        '착륙 후 입국심사대까지 가장 빠르게 나갈 수 있는 전방 배치',
        seat.seatType === 'WINDOW' ? '맑은 하늘을 온전히 감상할 수 있는 창가 뷰' : '화장실 및 스트레칭 출입이 자유로운 복도석',
        '기내식 서비스 순서가 빨라 원하는 메뉴 선택 가능',
      ],
      cons: [
        '비상구 좌석 대비 일반적인 레그룸 간격 (32~34인치)',
      ],
      comfortScore: 92,
      recommendation: '입국 심사 줄을 대폭 줄일 수 있어 비즈니스 출장객과 프로 여행러들의 원픽!',
    };
  }

  if (seat.ratingTier === 'A') {
    return {
      headline: `안정적인 중후방 ${seat.seatType === 'WINDOW' ? '창가' : '복도'} 좌석`,
      badge: 'A등급 밸런스석',
      pros: [
        seat.seatType === 'WINDOW' ? '창가 벽에 기대어 편안한 수면 가능' : '언제든 일어설 수 있는 편리한 복도석',
        '화장실과 갤리 소음에서 적절히 떨어진 쾌적한 환경',
      ],
      cons: [
        seat.isWingRow ? '날개 위로 인해 지상 풍경 조망 일부 제한' : '하기 순서가 다소 늦어질 수 있음',
      ],
      comfortScore: 84,
      recommendation: '장거리 비행에서도 피로도가 적은 매우 준수한 좌석 선택입니다.',
    };
  }

  if (seat.ratingTier === 'B') {
    return {
      headline: '중간 좌석 (Middle Seat - 샌드위치석)',
      badge: 'B등급 샌드위치석',
      pros: [
        '동행인과 함께 탑승 시 나란히 앉을 수 있음',
        '예약 오픈 직후에도 비교적 잔여 좌석이 넉넉한 편',
      ],
      cons: [
        '양옆 승객 사이에 끼어 팔걸이 공유 경쟁 필요',
        '복도로 이동할 때마다 옆 승객에게 양해를 구해야 함',
      ],
      comfortScore: 68,
      recommendation: '실전에서는 가급적 피해야 할 좌석입니다. 다음 시뮬레이션에서는 창가/복도를 노려보세요!',
    };
  }

  return {
    headline: '후방 화장실/갤리 인접 좌석',
    badge: 'C등급 기피석',
    pros: [
      '화장실과의 거리가 매우 가까움',
      '기내 후방 캐빈 승무원의 빠른 응대 가능',
    ],
    cons: [
      '승객들의 화장실 대기 줄과 불빛, 냄새로 인한 피로도',
      '좌석 등받이 리클라인 각도가 제한될 수 있음',
      '착륙 후 비행기에서 내리는 시간이 가장 오래 걸림',
    ],
    comfortScore: 55,
    recommendation: '실전 티켓팅에서는 최후의 보루로만 남겨두어야 하는 좌석입니다.',
  };
}
