import React, { useState, useEffect } from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';
import { sound } from '../utils/audio';

interface ExitRowModalProps {
  seatId: string;
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isTutorialMode?: boolean;
}

export const ExitRowModal: React.FC<ExitRowModalProps> = ({
  seatId,
  isOpen,
  onConfirm,
  onCancel,
  isTutorialMode = false,
}) => {
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setAgreed(false);
      // Listen for Enter key to speed up confirmation
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Enter') {
          sound.playClick();
          onConfirm();
        } else if (e.key === 'Escape') {
          onCancel();
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onConfirm, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="bg-[#00256c] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-base tracking-tight">비상구 좌석 배정 및 이용 동의 ({seatId})</h3>
          </div>
          <button
            onClick={onCancel}
            className="text-white/80 hover:text-white transition-colors p-1 rounded-md"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-sm text-slate-700">
          {isTutorialMode && (
            <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-300 text-xs font-bold text-sky-900">
              📘 가이드: 비상구 좌석은 이 안전 동의 팝업을 거쳐야 선택됩니다. 아래 &lsquo;동의 및 좌석 확정&rsquo; 버튼을 눌러주세요!
            </div>
          )}
          <p className="font-semibold text-slate-900 leading-snug">
            비상구 좌석은 항공보안법 및 안전 규정에 따라 비상시 승무원의 탈출 지시를 수행할 수 있는 승객에게만 배정됩니다.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2 text-xs text-slate-600">
            <div className="font-semibold text-slate-800">탑승 조건 확인 (필수):</div>
            <ul className="list-disc list-inside space-y-1">
              <li>만 15세 이상으로 한국어 또는 영어로 의사소통이 가능한 승객</li>
              <li>비상시 탈출구를 개방하고 다른 승객의 탈출을 조력할 수 있는 신체적 능력</li>
              <li>임산부, 유아 동반 승객, 장애인 등 조력이 어려운 상태가 아닌 승객</li>
              <li>비행 중 이착륙 시 모든 수하물을 상단 선반에 보관하는 것에 동의</li>
            </ul>
          </div>

          <label className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked);
                sound.playClick();
              }}
              className="mt-0.5 w-4 h-4 text-[#00256c] rounded border-slate-300 focus:ring-[#00256c]"
            />
            <span className="text-xs font-medium text-slate-800">
              상기 비상구 좌석 배정 기준을 모두 충족하며, 비상시 승무원의 안내에 적극 협조할 것에 동의합니다.
            </span>
          </label>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onCancel();
            }}
            className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
          >
            취소
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onConfirm();
            }}
            className="px-5 py-2 text-xs font-bold text-white bg-[#00256c] hover:bg-[#001c52] rounded-lg transition-colors shadow-sm flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            동의 및 좌석 확정 (Enter)
          </button>
        </div>
      </div>
    </div>
  );
};
