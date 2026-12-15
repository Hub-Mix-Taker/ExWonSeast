import React from 'react';
import { Volume2, VolumeX, Plane, RotateCcw, Clock } from 'lucide-react';
import { AppStep } from '../types';
import { sound } from '../utils/audio';

interface HeaderProps {
  currentStep: AppStep;
  elapsedMs: number;
  isTimerRunning: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentStep,
  elapsedMs,
  isTimerRunning,
  soundEnabled,
  onToggleSound,
  onReset,
}) => {
  const steps: { key: AppStep; label: string; num: string }[] = [
    { key: 'TERMS', label: '약관 동의', num: '01' },
    { key: 'PASSENGER', label: '승객 정보 입력', num: '02' },
    { key: 'SEAT_MAP', label: '좌석 선택', num: '03' },
    { key: 'RESULT', label: '완료 및 분석', num: '04' },
  ];

  const formatMs = (ms: number) => {
    const totalSec = ms / 1000;
    const minutes = Math.floor(totalSec / 60);
    const seconds = (totalSec % 60).toFixed(3);
    const padSec = parseFloat(seconds) < 10 ? `0${seconds}` : seconds;
    return `${String(minutes).padStart(2, '0')}:${padSec}`;
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      {/* Top Utility & Brand Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
          {/* Brand Wordmark & Flight Logo */}
          <div className="flex items-center min-w-0">
            <button
              onClick={onReset}
              className="flex items-center gap-2 sm:gap-2.5 text-left group cursor-pointer focus:outline-hidden min-w-0"
              title="SeatCatch 인트로로 돌아가기"
            >
              {/* Korean Air Stylized Taegeuk Mark */}
              <div className="relative w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-full bg-[#00256c] flex items-center justify-center p-1 shadow-xs group-hover:scale-105 transition-transform">
                <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
                  {/* Top Red swirl */}
                  <path
                    d="M 50 10 A 40 40 0 0 1 90 50 A 20 20 0 0 1 50 50 A 20 20 0 0 0 10 50 A 40 40 0 0 1 50 10 Z"
                    fill="#e02020"
                  />
                  {/* Bottom Cyan/Blue swirl */}
                  <path
                    d="M 50 90 A 40 40 0 0 1 10 50 A 20 20 0 0 1 50 50 A 20 20 0 0 0 90 50 A 40 40 0 0 1 50 90 Z"
                    fill="#00a9ce"
                  />
                  {/* Center propeller prop */}
                  <circle cx="50" cy="50" r="10" fill="#ffffff" />
                </svg>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <span className="font-extrabold tracking-wider text-xs sm:text-base text-[#00256c] whitespace-nowrap">
                    KOREAN AIR
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-bold text-sky-700 bg-sky-50 px-1 sm:px-1.5 py-0.5 rounded border border-sky-200 whitespace-nowrap">
                    SeatCatch
                  </span>
                </div>
                <div className="hidden sm:block text-[10px] text-slate-500 font-medium truncate">
                  대한항공 사전 좌석 지정 실전 시뮬레이터
                </div>
              </div>
            </button>
          </div>

          {/* Flight Summary Strip (Desktop) */}
          <div className="hidden md:flex items-center gap-4 bg-slate-50 px-4 py-1.5 rounded-lg border border-slate-200 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <Plane className="w-3.5 h-3.5 text-sky-600" />
              <span>KE081</span>
            </div>
            <div className="text-slate-300">|</div>
            <div className="text-slate-600">
              서울/인천(ICN) <span className="text-slate-400">➔</span> 뉴욕(JFK)
            </div>
            <div className="text-slate-300">|</div>
            <div className="text-slate-600 font-medium">B777-300ER · 일반석</div>
          </div>

          {/* Right Action Controls: Timer + Sound + Reset */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Live Stopwatch readout */}
            {currentStep !== 'INTRO' && (
              <div
                className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg border font-mono text-xs transition-colors ${
                  isTimerRunning
                    ? 'bg-amber-50 border-amber-300 text-amber-900 animate-pulse'
                    : 'bg-slate-100 border-slate-300 text-slate-700'
                }`}
              >
                <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-600 shrink-0" />
                <span className="font-bold text-xs sm:text-sm tracking-tight">{formatMs(elapsedMs)}</span>
              </div>
            )}

            {/* Sound Toggle */}
            <button
              onClick={onToggleSound}
              className="p-1.5 sm:p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors border border-slate-200"
              title={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
              aria-label="효과음 토글"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-sky-700" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {/* Reset / Quit button */}
            {currentStep !== 'INTRO' && (
              <button
                onClick={() => {
                  sound.playClick();
                  onReset();
                }}
                className="flex items-center gap-1 px-2 sm:px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-red-700 hover:bg-red-50 rounded-lg border border-slate-200 transition-colors"
                title="시뮬레이션 처음으로 리셋"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">처음으로</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Step Breadcrumb Bar (Visible during simulation) */}
      {currentStep !== 'INTRO' && (
        <div className="bg-[#f8fafc] border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="grid grid-cols-4 py-2 sm:py-2.5 gap-1.5 sm:gap-2 text-[11px] sm:text-xs">
              {steps.map((st, idx) => {
                const isCurrent = currentStep === st.key;
                const isPast =
                  (currentStep === 'PASSENGER' && idx < 1) ||
                  (currentStep === 'SEAT_MAP' && idx < 2) ||
                  (currentStep === 'RESULT' && idx < 3);

                return (
                  <div
                    key={st.key}
                    className={`flex items-center gap-1 sm:gap-2 pb-1 transition-colors border-b-2 min-w-0 ${
                      isCurrent
                        ? 'border-[#00256c] text-[#00256c] font-bold'
                        : isPast
                        ? 'border-sky-400 text-sky-800 font-medium'
                        : 'border-transparent text-slate-400 font-normal'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] font-bold ${
                        isCurrent
                          ? 'bg-[#00256c] text-white'
                          : isPast
                          ? 'bg-sky-500 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {st.num}
                    </span>
                    <span className="truncate">{st.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
