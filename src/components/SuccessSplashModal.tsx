import React, { useEffect, useRef } from 'react';
import { CheckCircle2, Sparkles, Clock } from 'lucide-react';
import { SimulationResult } from '../types';

interface SuccessSplashModalProps {
  isOpen: boolean;
  result: SimulationResult | null;
  onFinish: () => void;
}

const SPLASH_DURATION_MS = 1850;

export const SuccessSplashModal: React.FC<SuccessSplashModalProps> = ({
  isOpen,
  result,
  onFinish,
}) => {
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    if (!isOpen || !result) return;
    const timer = setTimeout(() => {
      onFinishRef.current();
    }, SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, [isOpen, result]);

  if (!isOpen || !result) return null;

  const formattedSeconds = (result.totalTimeMs / 1000).toFixed(3);

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-[#001845]/92 backdrop-blur-md text-white select-none animate-in fade-in duration-150">
      <div className="max-w-md w-full text-center space-y-5 animate-cat-pop">
        {/* Success Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-xs sm:text-sm font-extrabold tracking-wide">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>좌석 선점 성공!</span>
        </div>

        {/* Big Celebratory Headline + Time */}
        <div className="space-y-2">
          <div className="text-2xl sm:text-3xl font-black tracking-tight text-amber-300 flex items-center justify-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-300 shrink-0" />
            <span>성공!</span>
            <Sparkles className="w-6 h-6 text-amber-300 shrink-0" />
          </div>

          <div className="flex items-baseline justify-center gap-2 font-mono">
            <span className="text-5xl sm:text-6xl font-black tracking-tight text-white drop-shadow-[0_6px_20px_rgba(56,189,248,0.45)]">
              {formattedSeconds}
            </span>
            <span className="text-2xl sm:text-3xl font-bold text-sky-300">초</span>
          </div>
        </div>

        {/* Selected Seat & Tier Summary */}
        <div className="bg-white/10 border border-white/20 rounded-2xl px-5 py-4 space-y-1.5 shadow-xl">
          <div className="text-sm sm:text-base font-extrabold text-white">
            확보 좌석: <span className="text-amber-300">{result.selectedSeat.id}석</span>
          </div>
          <div className="text-xs font-semibold text-sky-200">{result.tierBadge}</div>
        </div>

        {/* Transition Cue */}
        <div className="flex items-center justify-center gap-1.5 text-xs text-sky-200/85 font-medium pt-1">
          <Clock className="w-3.5 h-3.5 animate-spin" />
          <span>잠시 후 엔딩 크레딧으로 이어집니다...</span>
        </div>
      </div>
    </div>
  );
};
