import React, { useState } from 'react';
import { AlertCircle, ChevronRight, FileText } from 'lucide-react';
import { sound } from '../utils/audio';
import { TutorialGuideBanner } from './TutorialGuideBanner';

interface StepTermsProps {
  onComplete: () => void;
  onPrev: () => void;
  isTutorialMode?: boolean;
}

export const StepTerms: React.FC<StepTermsProps> = ({
  onComplete,
  onPrev,
  isTutorialMode = false,
}) => {
  const [agree1, setAgree1] = useState(false);
  const [agree2, setAgree2] = useState(false);
  const [agree3, setAgree3] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAllAgree = (checked: boolean) => {
    sound.playClick();
    setErrorMsg(null);
    setAgree1(checked);
    setAgree2(checked);
    setAgree3(checked);
  };

  const handleCheck1 = () => {
    sound.playClick();
    setErrorMsg(null);
    setAgree1(!agree1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agree1 || !agree2 || !agree3) {
      sound.playSnatchWarning();
      setErrorMsg('모든 필수 약관에 동의하셔야 다음 단계로 진행하실 수 있습니다.');
      return;
    }
    sound.playClick();
    onComplete();
  };

  const isAllChecked = agree1 && agree2 && agree3;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 animate-in fade-in duration-150">
      {isTutorialMode && (
        <TutorialGuideBanner
          stepLabel="가이드 1 / 3 · 약관 동의"
          title={isAllChecked ? '약관 동의 완료! 다음 단계로 이동하세요' : '먼저 전체 약관 동의 체크박스를 눌러주세요'}
          description={
            isAllChecked
              ? "잘하셨습니다! 이제 화면 맨 아래 '동의 및 다음 단계로 이동' 버튼을 눌러 승객 정보 입력 단계로 넘어가세요."
              : "가장 위 파란 줄의 '전체 약관 및 규정에 모두 동의합니다'를 누르면 3개 필수 약관이 한 번에 체크됩니다."
          }
          isReadyNext={isAllChecked}
        />
      )}

      {/* Title & Instruction */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-sky-700 tracking-wide">
          <FileText className="w-4 h-4" />
          <span>STEP 01</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#00256c]">
          사전 좌석 배정 및 전자항공권 규정 동의
        </h1>
        <p className="text-xs text-slate-500">
          실제 대한항공 예매 프로세스와 동일한 규정 동의 단계입니다. 신속하게 내용을 확인하고 체크를 완료하세요.
        </p>
      </div>

      {/* Error Alert Banner */}
      {errorMsg && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-3 animate-shake">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span className="font-medium">{errorMsg}</span>
        </div>
      )}

      {/* Main Terms Box */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Master Checkbar */}
        <div
          className={`bg-[#f0f5fa] px-6 py-4 border-b border-slate-200 flex items-center justify-between transition-all ${
            isTutorialMode && !isAllChecked ? 'ring-2 ring-inset ring-sky-500 bg-sky-50' : ''
          }`}
        >
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAllChecked}
              onChange={(e) => handleAllAgree(e.target.checked)}
              className="w-5 h-5 text-[#00256c] rounded border-slate-300 focus:ring-[#00256c]"
            />
            <span className="font-extrabold text-sm text-[#00256c]">
              전체 약관 및 규정에 모두 동의합니다 (필수)
            </span>
          </label>
        </div>

        {/* Term 1: Scrollable Airline Policy Container */}
        <div className="p-6 space-y-3 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-2 cursor-pointer font-bold text-xs text-slate-800">
              <input
                type="checkbox"
                checked={agree1}
                onChange={handleCheck1}
                className="w-4 h-4 text-[#00256c] rounded border-slate-300 focus:ring-[#00256c]"
              />
              <span>[필수] 항공권 사전 좌석 지정 서비스 이용 약관</span>
            </label>
          </div>

          <div
            className="h-36 overflow-y-auto p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2 leading-relaxed custom-scrollbar select-none"
          >
            <p className="font-semibold text-slate-800">제1조 (목적 및 적용 범위)</p>
            <p>
              본 약관은 대한항공(주)이 제공하는 전자항공권 사전 좌석 지정(Advance Seat Selection) 서비스의 이용 조건 및 절차에 관한 제반 사항을 규정함을 목적으로 합니다.
            </p>
            <p className="font-semibold text-slate-800">제2조 (좌석 배정의 확정 및 변경 권한)</p>
            <p>
              사전 지정된 좌석은 확정 상태이나, 항공기의 기종 변경, 운항 스케줄 변동, 항공기 중량 배분(Weight & Balance) 또는 비상 상황 발생 시 항공사의 안전 규정에 따라 사전 고지 없이 재배정될 수 있습니다.
            </p>
            <p className="font-semibold text-slate-800">제3조 (비상구 좌석 특별 규정)</p>
            <p>
              비상구 좌석은 국토교통부 고시 항공운송사업 운항기술기준에 따라 만 15세 이상이며, 비상 발생 시 객실 승무원의 안내에 따라 비상탈출구를 개방하고 다른 승객의 탈출을 능동적으로 도울 수 있는 승객에게만 배정이 허용됩니다.
            </p>
            <p className="font-semibold text-slate-800">제4조 (체크인 마감 시간)</p>
            <p>
              사전 좌석을 지정하였더라도, 출발 예정 시각 기준 국제선 60분 전(미주/유럽 노선 90분 전 권장)까지 탑승권 발급 및 수하물 위탁을 완료하지 아니할 경우 사전 지정된 좌석이 자동으로 취소될 수 있습니다.
            </p>
            <p className="font-bold text-[#00256c] pt-2 text-center bg-sky-50/70 p-2 rounded">
              ── 본 약관의 끝입니다. ──
            </p>
          </div>
        </div>

        {/* Term 2: Dangerous Goods & Security */}
        <div className="p-6 space-y-2 border-b border-slate-200 bg-slate-50/40">
          <label className="flex items-center gap-2 cursor-pointer font-bold text-xs text-slate-800">
            <input
              type="checkbox"
              checked={agree2}
              onChange={(e) => {
                sound.playClick();
                setAgree2(e.target.checked);
              }}
              className="w-4 h-4 text-[#00256c] rounded border-slate-300 focus:ring-[#00256c]"
            />
            <span>[필수] 항공보안법에 따른 기내 반입 금지 및 위험물 소지 안내</span>
          </label>
          <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs text-slate-600 leading-normal">
            보조배터리 및 전자담배는 반드시 기내 휴대 수하물로만 소지하셔야 하며 위탁수하물(부치는 짐)로 부치실 수 없습니다. 100ml 초과 액체류는 기내 반입이 엄격히 금지됩니다.
          </div>
        </div>

        {/* Term 3: Privacy */}
        <div className="p-6 space-y-2">
          <label className="flex items-center gap-2 cursor-pointer font-bold text-xs text-slate-800">
            <input
              type="checkbox"
              checked={agree3}
              onChange={(e) => {
                sound.playClick();
                setAgree3(e.target.checked);
              }}
              className="w-4 h-4 text-[#00256c] rounded border-slate-300 focus:ring-[#00256c]"
            />
            <span>[필수] 여객 정보 수집 및 출입국관리기관 제3자 제공 동의</span>
          </label>
          <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs text-slate-600 leading-normal">
            출입국 관리법 및 APIS 규정에 따라 승객의 성명, 여권번호, 생년월일 정보가 목적지 국가의 이민국 및 보안당국으로 전송됩니다.
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-2 pt-2">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onPrev();
          }}
          className="px-4 sm:px-5 py-3 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 rounded-xl border border-slate-300 transition-colors shrink-0"
        >
          이전 (인트로)
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          className={`px-5 sm:px-8 py-3.5 text-xs font-extrabold rounded-xl transition-all shadow-md flex items-center gap-1.5 sm:gap-2 ${
            isAllChecked
              ? `bg-[#00256c] hover:bg-[#001c52] text-white cursor-pointer hover:shadow-lg ${
                  isTutorialMode ? 'ring-4 ring-amber-400 animate-pulse' : ''
                }`
              : 'bg-slate-300 text-slate-500 cursor-not-allowed'
          }`}
        >
          <span>동의 및 다음 단계로 이동</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  );
};
