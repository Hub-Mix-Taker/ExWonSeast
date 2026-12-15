import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Copy, Check, Info, ChevronDown, ChevronUp, GripHorizontal } from 'lucide-react';
import { PassengerData } from '../types';
import { sound } from '../utils/audio';

interface MissionDrawerProps {
  passenger: PassengerData;
  goalDesc: string;
}

interface DrawerPosition {
  left: number;
  top: number;
}

export const MissionDrawer: React.FC<MissionDrawerProps> = ({ passenger, goalDesc }) => {
  const [isOpen, setIsOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [position, setPosition] = useState<DrawerPosition | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    active: boolean;
    didMove: boolean;
    startX: number;
    startY: number;
    originLeft: number;
    originTop: number;
    width: number;
    height: number;
  } | null>(null);
  const suppressNextClickRef = useRef(false);

  const clampPosition = useCallback((left: number, top: number, width: number, height: number): DrawerPosition => {
    const margin = 8;
    const maxLeft = Math.max(margin, window.innerWidth - width - margin);
    const maxTop = Math.max(margin, window.innerHeight - height - margin);
    return {
      left: Math.min(Math.max(margin, left), maxLeft),
      top: Math.min(Math.max(margin, top), maxTop),
    };
  }, []);

  // Re-clamp position on window resize or panel expand/collapse
  useEffect(() => {
    if (!position || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clamped = clampPosition(position.left, position.top, rect.width, rect.height);
    if (clamped.left !== position.left || clamped.top !== position.top) {
      setPosition(clamped);
    }
  }, [isOpen, position, clampPosition]);

  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;
      setPosition((prev) => {
        if (!prev || !containerRef.current) return prev;
        const rect = containerRef.current.getBoundingClientRect();
        return clampPosition(prev.left, prev.top, rect.width, rect.height);
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [clampPosition]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const state = dragStateRef.current;
      if (!state || !state.active) return;

      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;

      if (!state.didMove && Math.hypot(dx, dy) > 4) {
        state.didMove = true;
        suppressNextClickRef.current = true;
        setIsDragging(true);
      }

      if (state.didMove) {
        const nextPos = clampPosition(
          state.originLeft + dx,
          state.originTop + dy,
          state.width,
          state.height
        );
        setPosition(nextPos);
      }
    };

    const handlePointerUp = () => {
      const state = dragStateRef.current;
      if (!state) return;
      const moved = state.didMove;
      dragStateRef.current = null;
      setIsDragging(false);

      if (moved) {
        setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 50);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [clampPosition]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    dragStateRef.current = {
      active: true,
      didMove: false,
      startX: e.clientX,
      startY: e.clientY,
      originLeft: rect.left,
      originTop: rect.top,
      width: rect.width,
      height: rect.height,
    };
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressNextClickRef.current) {
      e.stopPropagation();
      e.preventDefault();
      suppressNextClickRef.current = false;
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    sound.playClick();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey(null);
    }, 1500);
  };

  return (
    <div
      ref={containerRef}
      style={
        position
          ? {
              left: `${position.left}px`,
              top: `${position.top}px`,
              right: 'auto',
              bottom: 'auto',
            }
          : undefined
      }
      className={`fixed z-40 max-w-sm w-[calc(100vw-1.5rem)] sm:w-full ${
        position ? '' : 'bottom-32 right-3 sm:bottom-20 sm:right-4'
      } ${isDragging ? 'select-none' : 'transition-shadow'}`}
    >
      <div
        onPointerDown={handlePointerDown}
        onClickCapture={handleClickCapture}
        className={`bg-white/95 backdrop-blur-md rounded-xl border overflow-hidden text-xs touch-none ${
          isDragging
            ? 'shadow-2xl border-sky-400 ring-2 ring-sky-400/50 cursor-grabbing'
            : 'shadow-xl border-sky-200'
        }`}
      >
        {/* Header Toggle & Drag Handle */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          title="드래그하여 원하는 위치로 이동 · 클릭하여 접기/펼치기"
          className={`w-full bg-gradient-to-r from-[#00256c] to-[#004b9c] text-white px-4 py-2.5 flex items-center justify-between font-semibold touch-none select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <div className="flex items-center gap-2">
            <GripHorizontal className="w-4 h-4 text-sky-200/80 shrink-0" />
            <Info className="w-4 h-4 text-sky-300 shrink-0" />
            <span>실전 미션 정보 (빠른 복사)</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-normal text-sky-200">
            <span>{isOpen ? '접기' : '펼치기'}</span>
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </div>
        </button>

        {/* Content */}
        {isOpen && (
          <div className="p-3.5 space-y-2.5 bg-slate-50/50">
            <div
              className={`text-[11px] text-slate-500 flex items-center justify-between border-b border-slate-200 pb-1.5 select-none touch-none ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              <span>목표: <strong className="text-slate-800">{goalDesc}</strong></span>
              <span className="text-sky-700 font-medium">드래그 이동 · 클릭 복사</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* Booking Ref */}
              <button
                type="button"
                onClick={() => copyToClipboard(passenger.bookingRef, 'pnr')}
                className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 hover:border-sky-500 hover:bg-sky-50/40 text-left transition-colors group cursor-pointer"
              >
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">예약번호 (6자리)</div>
                  <div className="font-mono font-bold text-slate-900 text-xs">{passenger.bookingRef}</div>
                </div>
                {copiedKey === 'pnr' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600" />
                )}
              </button>

              {/* Last Name */}
              <button
                type="button"
                onClick={() => copyToClipboard(passenger.lastName, 'last')}
                className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 hover:border-sky-500 hover:bg-sky-50/40 text-left transition-colors group cursor-pointer"
              >
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">영문 성 (Last Name)</div>
                  <div className="font-mono font-bold text-slate-900 text-xs">{passenger.lastName}</div>
                </div>
                {copiedKey === 'last' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600" />
                )}
              </button>

              {/* First Name */}
              <button
                type="button"
                onClick={() => copyToClipboard(passenger.firstName, 'first')}
                className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 hover:border-sky-500 hover:bg-sky-50/40 text-left transition-colors group cursor-pointer"
              >
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">영문 이름 (First Name)</div>
                  <div className="font-mono font-bold text-slate-900 text-xs">{passenger.firstName}</div>
                </div>
                {copiedKey === 'first' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600" />
                )}
              </button>

              {/* Birth Date */}
              <button
                type="button"
                onClick={() => copyToClipboard(passenger.birthDate.replace(/-/g, ''), 'birth')}
                className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 hover:border-sky-500 hover:bg-sky-50/40 text-left transition-colors group cursor-pointer"
              >
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">생년월일 (8자리)</div>
                  <div className="font-mono font-bold text-slate-900 text-xs">{passenger.birthDate.replace(/-/g, '')}</div>
                </div>
                {copiedKey === 'birth' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600" />
                )}
              </button>
            </div>

            {/* Passport */}
            <button
              type="button"
              onClick={() => copyToClipboard(passenger.passportNo, 'passport')}
              className="w-full flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 hover:border-sky-500 hover:bg-sky-50/40 text-left transition-colors group cursor-pointer"
            >
              <div>
                <div className="text-[10px] text-slate-400 font-medium">여권번호 (Passport No.)</div>
                <div className="font-mono font-bold text-slate-900 text-xs">{passenger.passportNo}</div>
              </div>
              {copiedKey === 'passport' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600" />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
