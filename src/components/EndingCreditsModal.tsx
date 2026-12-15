import React, { useEffect, useState, useRef } from 'react';
import { Film, Lock, FastForward, Sparkles, User, Cpu } from 'lucide-react';
import { sound } from '../utils/audio';

interface EndingCreditsModalProps {
  isOpen: boolean;
  allowSkip: boolean;
  onFinish: () => void;
}

const CREDIT_DURATION_MS = 8800;

const CREATOR_CREDITS = [
  { role: '총괄 기획 · 프로덕트 디렉팅', name: '이수성' },
  { role: '대한항공 3단계 예매 프로세스 설계', name: '이수성' },
  { role: '난이도 체계 기획 (Lv.0~3 스틸 · Lv.4~5 아케이드)', name: '이수성' },
  { role: '아케이드 고양이 연출 · 동일 품종 & 포즈 디렉팅', name: '이수성' },
  { role: '알림 중복 방지 & 닫기 버튼 안전 영역(90%) 설계', name: '이수성' },
  { role: '약관 즉시 동의 · 자동 스크롤 · 드래그 HUD 기획', name: '이수성' },
  { role: '모바일 환경 최적화 · 첫 방문 가이드 · 크레딧 기획', name: '이수성' },
];

const AI_CREDITS = [
  { role: 'React · TypeScript · Tailwind 프론트엔드 구현', name: 'AI Studio & Gemini' },
  { role: 'performance.now() 밀리초 타이머 & 등급 분석 엔진', name: 'AI Studio & Gemini' },
  { role: 'B777-300ER / B787-9 좌석 맵 & 실시간 스틸 로직', name: 'AI Studio & Gemini' },
  { role: 'Web Audio API 실시간 효과음 신디사이저', name: 'AI Studio & Gemini' },
  { role: '실사 고양이 이미지 생성 & 크로마키 배경 분리', name: 'AI Studio & Gemini' },
  { role: '드래그 HUD · 온보딩 가이드 · 반응형 UI 구현', name: 'AI Studio & Gemini' },
];

export const EndingCreditsModal: React.FC<EndingCreditsModalProps> = ({
  isOpen,
  allowSkip,
  onFinish,
}) => {
  const [progress, setProgress] = useState(0);
  const finishedRef = useRef(false);
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    if (!isOpen) {
      finishedRef.current = false;
      setProgress(0);
      return;
    }

    const startTime = performance.now();
    let rafId: number;

    const triggerFinish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinishRef.current();
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / CREDIT_DURATION_MS) * 100);
      setProgress(pct);
      if (elapsed >= CREDIT_DURATION_MS + 250) {
        triggerFinish();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    // Allow ESC to skip only when allowSkip is true
    const handleKeyDown = (e: KeyboardEvent) => {
      if (allowSkip && (e.key === 'Escape' || e.key === ' ')) {
        e.preventDefault();
        sound.playClick();
        triggerFinish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, allowSkip]);

  if (!isOpen) return null;

  const remainingSec = Math.max(0, Math.ceil(((100 - progress) / 100) * (CREDIT_DURATION_MS / 1000)));

  return (
    <div className="fixed inset-0 z-[70] bg-[#040712] text-white flex flex-col justify-between overflow-hidden select-none">
      {/* Subtle Cinema Ambient Background */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(0, 68, 168, 0.28) 0%, rgba(4, 7, 18, 0.96) 68%)',
        }}
      />

      {/* Top Letterbox Bar */}
      <div className="relative z-20 px-4 sm:px-8 py-3.5 bg-gradient-to-b from-[#040712] via-[#040712]/90 to-transparent flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-sky-300 uppercase">
          <Film className="w-4 h-4 text-amber-400" />
          <span>SEATCATCH ENDING CREDITS</span>
        </div>

        {allowSkip ? (
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              if (!finishedRef.current) {
                finishedRef.current = true;
                onFinish();
              }
            }}
            className="px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold text-white flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>크레딧 건너뛰기</span>
            <FastForward className="w-3.5 h-3.5" />
          </button>
        ) : (
          <div className="px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-[11px] font-semibold text-amber-200 flex items-center gap-1.5">
            <Lock className="w-3 h-3 shrink-0" />
            <span>첫 완주 크레딧 ({remainingSec}초)</span>
          </div>
        )}
      </div>

      {/* Fast Rolling Cinema Credits Viewport */}
      <div className="relative flex-1 overflow-hidden px-4 sm:px-6">
        {/* Top & Bottom Soft Fade Masks */}
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-[#040712] to-transparent z-10" />
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#040712] to-transparent z-10" />

        <div
          onAnimationEnd={() => {
            if (!finishedRef.current) {
              finishedRef.current = true;
              onFinish();
            }
          }}
          className="max-w-2xl mx-auto text-center space-y-10 py-8 animate-credits-roll will-change-transform"
        >
          {/* Movie Title Card */}
          <div className="space-y-2 pb-4 border-b border-white/15">
            <div className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.25em] text-sky-300 uppercase font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>A KOREAN AIR SEAT SELECTION SIMULATOR</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-[0.18em] text-white">
              SEATCATCH
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-medium">
              대한항공 좌석 지정 실전 시뮬레이터
            </p>
          </div>

          {/* Human Creator Credits: 이수성 */}
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/15 border border-amber-300/35 text-amber-300 text-xs font-extrabold tracking-widest uppercase">
              <User className="w-3.5 h-3.5" />
              <span>CREATED & DIRECTED BY 이수성</span>
            </div>

            <div className="space-y-3.5">
              {CREATOR_CREDITS.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 items-center gap-1 sm:gap-4 text-xs sm:text-sm"
                >
                  <div className="sm:col-span-7 sm:text-right text-slate-300 font-medium">
                    {item.role}
                  </div>
                  <div className="sm:col-span-5 sm:text-left font-extrabold text-amber-200 tracking-wide">
                    {item.name}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Engineering Credits */}
          <div className="space-y-5 pt-2">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-400/15 border border-sky-300/35 text-sky-300 text-xs font-extrabold tracking-widest uppercase">
              <Cpu className="w-3.5 h-3.5" />
              <span>POWERED BY AI STUDIO & GEMINI</span>
            </div>

            <div className="space-y-3.5">
              {AI_CREDITS.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 items-center gap-1 sm:gap-4 text-xs sm:text-sm"
                >
                  <div className="sm:col-span-7 sm:text-right text-slate-300 font-medium">
                    {item.role}
                  </div>
                  <div className="sm:col-span-5 sm:text-left font-extrabold text-sky-200 tracking-wide">
                    {item.name}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Closing Card */}
          <div className="pt-8 pb-6 space-y-2 border-t border-white/15">
            <p className="text-xs sm:text-sm font-bold tracking-widest text-amber-300 uppercase">
              THANK YOU FOR FLYING WITH SEATCATCH
            </p>
            <p className="text-xs text-slate-400">
              Directed by 이수성 · Built with AI Studio &amp; Gemini
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Progress Bar */}
      <div className="relative z-20 px-4 sm:px-8 py-3 bg-gradient-to-t from-[#040712] via-[#040712]/90 to-transparent space-y-1.5">
        <div className="max-w-2xl mx-auto h-1 bg-white/15 rounded-full overflow-hidden">
          <div
            style={{ width: `${progress}%` }}
            className="h-full bg-gradient-to-r from-sky-400 via-amber-300 to-sky-400 transition-[width] duration-75"
          />
        </div>
        <div className="text-center text-[11px] text-slate-400">
          {allowSkip
            ? '잠시 후 결과 화면으로 이동합니다 (건너뛰기 가능)'
            : '첫 완주 크레딧 재생 후 결과 분석과 모든 난이도가 열립니다'}
        </div>
      </div>
    </div>
  );
};
