import React, { useState, useEffect, useRef } from 'react';
import { Plane, AlertTriangle, Check, ShieldAlert, Sparkles, Navigation } from 'lucide-react';
import { ChallengeGoal, DisturbanceLevel, OccupancyRate, PassengerData, SeatInfo } from '../types';
import { generateSeatMap } from '../utils/seatGenerator';
import { sound } from '../utils/audio';
import { ExitRowModal } from './ExitRowModal';
import { TutorialGuideBanner } from './TutorialGuideBanner';

interface StepSeatMapProps {
  aircraft: string;
  occupancy: OccupancyRate;
  disturbance: DisturbanceLevel;
  goal: ChallengeGoal;
  passenger: PassengerData;
  onComplete: (selectedSeat: SeatInfo) => void;
  isTutorialMode?: boolean;
}

export const StepSeatMap: React.FC<StepSeatMapProps> = ({
  aircraft,
  occupancy,
  disturbance,
  goal,
  passenger,
  onComplete,
  isTutorialMode = false,
}) => {
  const [seats, setSeats] = useState<SeatInfo[]>(() =>
    generateSeatMap(aircraft as any, occupancy)
  );
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [exitModalSeatId, setExitModalSeatId] = useState<string | null>(null);
  const [snatchedAlert, setSnatchedAlert] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Group seats by row
  const rowNumbers = Array.from(new Set(seats.map((s) => s.row))).sort((a, b) => a - b);

  // Disturbance Engine: live seats snatching simulation
  useEffect(() => {
    if (disturbance === 0) return;

    // Interval based on difficulty (Lv.1~3: 3-stage steal speeds, Lv.4~5: Arcade + steal)
    const intervalMap: Record<number, number> = {
      1: 1600,
      2: 900,
      3: 350,
      4: 450,
      5: 280,
    };
    const speed = intervalMap[disturbance] || 900;

    const timer = setInterval(() => {
      setSeats((prevSeats) => {
        // Find available seats that are NOT currently selected by user
        const availableSeats = prevSeats.filter(
          (s) => s.status === 'AVAILABLE' && s.id !== selectedSeatId
        );
        if (availableSeats.length <= 2) return prevSeats; // preserve at least 2 open seats

        // Pick 1 random seat to snatch
        const target = availableSeats[Math.floor(Math.random() * availableSeats.length)];

        return prevSeats.map((s) => {
          if (s.id === target.id) {
            return { ...s, status: 'OCCUPIED' };
          }
          return s;
        });
      });
    }, speed);

    return () => clearInterval(timer);
  }, [disturbance, selectedSeatId]);

  const handleSeatClick = (seat: SeatInfo) => {
    if (seat.status === 'OCCUPIED') {
      sound.playSnatchWarning();
      setSnatchedAlert(`${seat.id} 좌석은 이미 다른 고객이 선점하여 선택하실 수 없습니다.`);
      setTimeout(() => setSnatchedAlert(null), 2500);
      return;
    }

    // If it's an emergency exit row, open safety consent modal
    if (seat.isExitRow) {
      sound.playClick();
      setExitModalSeatId(seat.id);
      return;
    }

    // Normal seat selection
    sound.playSeatSelect();
    setSelectedSeatId(seat.id);
  };

  const handleExitConfirm = () => {
    if (exitModalSeatId) {
      sound.playSeatSelect();
      setSelectedSeatId(exitModalSeatId);
      setExitModalSeatId(null);
    }
  };

  const handleFinalSubmit = () => {
    if (!selectedSeatId) return;
    const chosen = seats.find((s) => s.id === selectedSeatId);
    if (!chosen) return;

    sound.playSuccess();
    onComplete(chosen);
  };

  const currentSelectedSeat = seats.find((s) => s.id === selectedSeatId);

  return (
    <div className="max-w-4xl mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6 pb-40 sm:pb-28 animate-in fade-in duration-150">
      {isTutorialMode && (
        <TutorialGuideBanner
          stepLabel="가이드 3 / 3 · 좌석 선택"
          title={
            selectedSeatId
              ? `${selectedSeatId} 좌석 선택 완료! 이제 '선택 완료'를 누르세요`
              : '원하는 파란색 좌석을 선택해 주세요'
          }
          description={
            selectedSeatId
              ? "거의 다 끝났습니다! 화면 맨 아래 '선택 완료 (타이머 종료)' 버튼을 누르면 첫 체험이 완료됩니다."
              : "목표 좌석(28열·40열 비상구 좌석 또는 창가/복도석) 중 마음에 드는 파란색 좌석을 눌러보세요. 비상구 좌석(!)을 누르면 안전 동의 팝업이 나타납니다."
          }
          isReadyNext={Boolean(selectedSeatId)}
        />
      )}

      {/* Top Cabin Guide & Legend Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-3.5 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Plane className="w-4 h-4 sm:w-5 sm:h-5 text-[#00256c] shrink-0" />
            <h1 className="font-extrabold text-sm sm:text-base text-[#00256c]">
              좌석 선택 : {aircraft} 이코노미 (3-3-3)
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="text-slate-600 font-medium bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
              사전 예매율: <strong className="text-[#00256c] font-bold">{occupancy}% {occupancy === 0 ? '(텅텅 · 선점 0석)' : ''}</strong>
            </span>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-700">목표:</span>
              <span className="bg-sky-50 text-sky-900 px-2 py-0.5 rounded font-bold border border-sky-200">
                {goal === 'EXIT_ROW'
                  ? '비상구 좌석 (28열 또는 40열)'
                  : goal === 'FORWARD_WINDOW'
                  ? '전방 창가석 (A/J)'
                  : goal === 'AISLE_PREF'
                  ? '전방 복도석 (C/D/F/G)'
                  : '자유 선택 (최고의 명당)'}
              </span>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs pt-1">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-6 rounded-t-sm border border-[#0284c7] bg-[#e0f2fe] flex items-center justify-center text-[10px] text-[#00256c] font-bold">
                선택
              </div>
              <span className="text-slate-600 font-medium">선택 가능</span>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="w-5 h-6 rounded-t-sm border border-[#00256c] bg-[#00256c] text-white flex items-center justify-center text-[10px]">
                <Check className="w-3 h-3" />
              </div>
              <span className="text-slate-900 font-bold">선택됨</span>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="w-5 h-6 rounded-t-sm border border-slate-300 bg-slate-200 text-slate-400 flex items-center justify-center text-[10px]">
                ✕
              </div>
              <span className="text-slate-500">선택 불가 (점유)</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded bg-amber-100 text-amber-800 font-bold text-[10px] flex items-center justify-center border border-amber-300">
                !
              </span>
              <span className="text-amber-800 font-medium">비상구 좌석 (동의 필요)</span>
            </div>
          </div>

          {disturbance > 0 && (
            <div className="flex items-center gap-1 text-[11px] text-red-600 font-semibold animate-pulse">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>
                {disturbance >= 4
                  ? `Lv.${disturbance} 아케이드 방해 + 실시간 좌석 선점 중!`
                  : '실시간 다른 승객 좌석 선점 중!'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Snatched Toast Notification */}
      {snatchedAlert && (
        <div className="p-3.5 bg-red-600 text-white rounded-lg shadow-lg text-xs font-bold flex items-center justify-between animate-bounce">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-300" />
            <span>{snatchedAlert}</span>
          </div>
          <button onClick={() => setSnatchedAlert(null)} className="text-white/80 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Airplane Fuselage Graphic & Interactive Seat Grid */}
      <div
        ref={containerRef}
        className="relative bg-white rounded-2xl border border-slate-200 shadow-md p-2.5 sm:p-8 overflow-x-auto"
      >
        {/* Cockpit / Airplane Nose */}
        <div className="max-w-md mx-auto mb-4 sm:mb-6 text-center">
          <div className="relative inline-block px-6 sm:px-12 py-2.5 sm:py-3 rounded-t-full bg-gradient-to-b from-slate-200 to-slate-100 border-t-2 border-x-2 border-slate-300 shadow-inner">
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold text-slate-700">
              <Navigation className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-700 shrink-0" />
              <span>AIRCRAFT NOSE / 비행기 전방</span>
            </div>
          </div>
          <div className="h-2 bg-gradient-to-r from-transparent via-slate-300 to-transparent mx-auto w-3/4" />
        </div>

        {/* Cabin Map Frame */}
        <div className="max-w-lg mx-auto relative px-0 sm:px-2">
          {/* Column Header */}
          <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs py-2 border-b border-slate-200 mb-3">
            <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-slate-700 px-0 sm:px-1">
              {/* Left Trio: A B C */}
              <div className="flex items-center gap-0.5 sm:gap-2">
                <span className="w-7 sm:w-8 text-center text-sky-800">A <span className="text-[9px] block text-slate-400 font-normal">창가</span></span>
                <span className="w-7 sm:w-8 text-center">B <span className="text-[9px] block text-slate-400 font-normal">중앙</span></span>
                <span className="w-7 sm:w-8 text-center">C <span className="text-[9px] block text-slate-400 font-normal">복도</span></span>
              </div>

              <div className="w-5 sm:w-8 text-center text-[9px] text-slate-400 font-normal">열</div>

              {/* Center Trio: D E F */}
              <div className="flex items-center gap-0.5 sm:gap-2">
                <span className="w-7 sm:w-8 text-center">D <span className="text-[9px] block text-slate-400 font-normal">복도</span></span>
                <span className="w-7 sm:w-8 text-center">E <span className="text-[9px] block text-slate-400 font-normal">중앙</span></span>
                <span className="w-7 sm:w-8 text-center">F <span className="text-[9px] block text-slate-400 font-normal">복도</span></span>
              </div>

              <div className="w-5 sm:w-8 text-center text-[9px] text-slate-400 font-normal">열</div>

              {/* Right Trio: G H J */}
              <div className="flex items-center gap-0.5 sm:gap-2">
                <span className="w-7 sm:w-8 text-center">G <span className="text-[9px] block text-slate-400 font-normal">복도</span></span>
                <span className="w-7 sm:w-8 text-center">H <span className="text-[9px] block text-slate-400 font-normal">중앙</span></span>
                <span className="w-7 sm:w-8 text-center text-sky-800">J <span className="text-[9px] block text-slate-400 font-normal">창가</span></span>
              </div>
            </div>
          </div>

          {/* Seat Rows Loop */}
          <div className="space-y-2">
            {rowNumbers.map((row) => {
              const rowSeats = seats.filter((s) => s.row === row);
              const isExitRow = row === 28 || row === 40;
              const isWingRow = row >= 33 && row <= 42;

              return (
                <div key={row} className="relative">
                  {/* Exit Door Markers on row 28 & 40 */}
                  {isExitRow && (
                    <div className="flex items-center justify-between text-[10px] font-bold text-amber-700 bg-amber-50/80 px-2 sm:px-2.5 py-1 rounded-md border border-amber-200 mb-2 gap-1">
                      <span className="shrink-0">🚪 EXIT L{row === 28 ? '2' : '3'}</span>
                      <span className="tracking-wide truncate text-center">비상구 구역 (넓은 다리공간)</span>
                      <span className="shrink-0">EXIT R{row === 28 ? '2' : '3'} 🚪</span>
                    </div>
                  )}

                  {/* Mid-Cabin Galley / Lavatory Divider */}
                  {row === 40 && (
                    <div className="my-3 py-1.5 px-2 sm:px-3 bg-slate-100 rounded-lg border border-slate-200 text-center text-[10px] font-semibold text-slate-600 flex items-center justify-center gap-2 sm:gap-4">
                      <span>🚻 화장실</span>
                      <span>·</span>
                      <span>🍴 갤리 (GALLEY)</span>
                      <span>·</span>
                      <span>🚻 화장실</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between px-0 sm:px-1">
                    {/* Left Block: A, B, C */}
                    <div className="flex items-center gap-0.5 sm:gap-2">
                      {['A', 'B', 'C'].map((col) => {
                        const seat = rowSeats.find((s) => s.col === col);
                        return renderSeatButton(seat, handleSeatClick, selectedSeatId);
                      })}
                    </div>

                    {/* Row Number in Aisle */}
                    <div className="w-5 sm:w-8 text-center font-mono font-bold text-[11px] sm:text-xs text-slate-400">
                      {row}
                    </div>

                    {/* Middle Block: D, E, F */}
                    <div className="flex items-center gap-0.5 sm:gap-2">
                      {['D', 'E', 'F'].map((col) => {
                        const seat = rowSeats.find((s) => s.col === col);
                        return renderSeatButton(seat, handleSeatClick, selectedSeatId);
                      })}
                    </div>

                    {/* Row Number in Aisle */}
                    <div className="w-5 sm:w-8 text-center font-mono font-bold text-[11px] sm:text-xs text-slate-400">
                      {row}
                    </div>

                    {/* Right Block: G, H, J */}
                    <div className="flex items-center gap-0.5 sm:gap-2">
                      {['G', 'H', 'J'].map((col) => {
                        const seat = rowSeats.find((s) => s.col === col);
                        return renderSeatButton(seat, handleSeatClick, selectedSeatId);
                      })}
                    </div>
                  </div>

                  {/* Wing Visual Marker */}
                  {isWingRow && (colIsWing(row) && (
                    <div className="absolute -left-6 top-1/2 -translate-y-1/2 text-[9px] text-slate-400 font-mono hidden sm:block">
                      ◀ WING
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {/* Rear Galley & Lavatory */}
          <div className="mt-6 py-3 px-4 bg-slate-100 rounded-xl border border-slate-200 text-center text-xs font-semibold text-slate-600 flex items-center justify-center gap-6">
            <span>🚻 화장실</span>
            <span>·</span>
            <span>🍴 후방 갤리 (REAR GALLEY)</span>
            <span>·</span>
            <span>🚻 화장실</span>
          </div>
        </div>
      </div>

      {/* Floating Bottom Passenger & Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-2xl pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] px-3 sm:px-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-[#00256c] text-white flex items-center justify-center font-bold text-xs sm:text-sm">
              {currentSelectedSeat ? currentSelectedSeat.id : '좌석'}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
                승객: <strong className="text-slate-800">{passenger.lastName} / {passenger.firstName}</strong> (KE081)
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-[#00256c] flex items-center gap-1.5 truncate">
                {currentSelectedSeat ? (
                  <>
                    <span>선택 좌석: {currentSelectedSeat.id}</span>
                    <span className="text-[11px] sm:text-xs font-medium text-sky-700">
                      ({currentSelectedSeat.seatType === 'WINDOW' ? '창가' : currentSelectedSeat.seatType === 'AISLE' ? '복도' : '중간'}
                      {currentSelectedSeat.isExitRow ? ' · 비상구' : ''})
                    </span>
                  </>
                ) : (
                  <span className="text-slate-400 font-normal text-xs truncate">
                    위 좌석도에서 탑승하실 좌석을 터치해 주십시오.
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!selectedSeatId}
            onClick={handleFinalSubmit}
            className={`w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl font-extrabold text-xs sm:text-sm tracking-wide shadow-md transition-all flex items-center justify-center gap-2 ${
              selectedSeatId
                ? `bg-[#00256c] hover:bg-[#001c52] text-white cursor-pointer hover:shadow-lg active:scale-95 animate-pulse ${
                    isTutorialMode ? 'ring-4 ring-amber-400' : ''
                  }`
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>선택 완료 (타이머 종료)</span>
          </button>
        </div>
      </div>

      {/* Exit Row Safety Consent Modal */}
      <ExitRowModal
        seatId={exitModalSeatId || ''}
        isOpen={Boolean(exitModalSeatId)}
        onConfirm={handleExitConfirm}
        onCancel={() => setExitModalSeatId(null)}
        isTutorialMode={isTutorialMode}
      />
    </div>
  );
};

function colIsWing(row: number) {
  return row === 33 || row === 38 || row === 42;
}

function renderSeatButton(
  seat: SeatInfo | undefined,
  onClick: (seat: SeatInfo) => void,
  selectedSeatId: string | null
) {
  if (!seat) {
    // Empty spacer (e.g. tapered rows)
    return <div key="empty" className="w-7 sm:w-8 h-9" />;
  }

  const isSelected = selectedSeatId === seat.id;
  const isOccupied = seat.status === 'OCCUPIED';

  return (
    <button
      key={seat.id}
      type="button"
      disabled={isOccupied}
      onClick={() => onClick(seat)}
      title={`${seat.id} (${seat.features.join(', ')})`}
      className={`relative w-7 sm:w-8 h-9 rounded-t-md text-[11px] font-bold transition-all flex flex-col items-center justify-center select-none ${
        isSelected
          ? 'bg-[#00256c] text-white ring-2 ring-sky-400 shadow-md scale-105 z-10'
          : isOccupied
          ? 'bg-slate-200 border border-slate-300 text-slate-400 cursor-not-allowed'
          : 'bg-[#e0f2fe] hover:bg-[#bae6fd] text-[#00256c] border border-[#0284c7] hover:border-[#00256c] hover:scale-105 active:scale-95 shadow-2xs'
      }`}
    >
      {/* Headrest top notch */}
      <div
        className={`w-4 h-1 rounded-full mb-0.5 ${
          isSelected ? 'bg-sky-300' : isOccupied ? 'bg-slate-300' : 'bg-sky-400'
        }`}
      />

      <span className="leading-none text-[10px] sm:text-[11px]">
        {isSelected ? <Check className="w-3.5 h-3.5" /> : isOccupied ? '✕' : seat.col}
      </span>

      {/* Exit Row Indicator Badge */}
      {seat.isExitRow && !isOccupied && !isSelected && (
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-500 text-white text-[9px] flex items-center justify-center font-bold">
          !
        </span>
      )}
    </button>
  );
}
