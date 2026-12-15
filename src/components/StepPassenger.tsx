import React, { useState } from 'react';
import { UserCheck, Plane, AlertTriangle, ArrowRight, X, Sparkles } from 'lucide-react';
import { PassengerData } from '../types';
import { sound } from '../utils/audio';
import { TutorialGuideBanner } from './TutorialGuideBanner';

interface StepPassengerProps {
  missionPassenger: PassengerData;
  onComplete: () => void;
  onPrev: () => void;
  isTutorialMode?: boolean;
}

export const StepPassenger: React.FC<StepPassengerProps> = ({
  missionPassenger,
  onComplete,
  onPrev,
  isTutorialMode = false,
}) => {
  const [bookingRef, setBookingRef] = useState('');
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [passportNo, setPassportNo] = useState('');

  // Modal alert on mismatch
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorDetails, setErrorDetails] = useState('');

  const clean = (str: string) => str.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const expectedRef = clean(missionPassenger.bookingRef);
    const expectedLast = clean(missionPassenger.lastName);
    const expectedFirst = clean(missionPassenger.firstName);
    const expectedBirth = clean(missionPassenger.birthDate);
    const expectedPassport = clean(missionPassenger.passportNo);

    const inputRef = clean(bookingRef);
    const inputLast = clean(lastName);
    const inputFirst = clean(firstName);
    const inputBirth = clean(birthDate);
    const inputPassport = clean(passportNo);

    // Strict validation per spec
    const mismatches: string[] = [];
    if (inputRef !== expectedRef) mismatches.push('예약번호 (6자리)');
    if (inputLast !== expectedLast) mismatches.push('승객 영문 성(Last Name)');
    if (inputFirst !== expectedFirst) mismatches.push('승객 영문 이름(First Name)');
    if (inputBirth !== expectedBirth) mismatches.push('생년월일 (8자리)');
    if (inputPassport !== expectedPassport) mismatches.push('여권번호');

    if (mismatches.length > 0) {
      sound.playSnatchWarning();
      setErrorDetails(`일치하지 않는 항목: ${mismatches.join(', ')}`);
      setShowErrorModal(true);
      return;
    }

    sound.playClick();
    onComplete();
  };

  // Quick helper to fill from mission if in rapid muscle-memory test
  const handleQuickPasteAll = () => {
    sound.playClick();
    setBookingRef(missionPassenger.bookingRef);
    setLastName(missionPassenger.lastName);
    setFirstName(missionPassenger.firstName);
    setBirthDate(missionPassenger.birthDate.replace(/-/g, ''));
    setPassportNo(missionPassenger.passportNo);
  };

  const isAllFilled =
    bookingRef.trim().length > 0 &&
    lastName.trim().length > 0 &&
    firstName.trim().length > 0 &&
    birthDate.trim().length > 0 &&
    passportNo.trim().length > 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 animate-in fade-in duration-150">
      {isTutorialMode && (
        <TutorialGuideBanner
          stepLabel="가이드 2 / 3 · 승객 정보 입력"
          title={isAllFilled ? '정보 입력 완료! 좌석 지정으로 넘어가세요' : '원클릭 일괄 입력 또는 미션 정보를 입력해 주세요'}
          description={
            isAllFilled
              ? "좋습니다! 이제 맨 아래 '좌석 지정하기' 버튼을 눌러 기내 좌석 배치도로 이동하세요."
              : "연습에서는 '원클릭 일괄 입력 (연습용)' 버튼을 누르면 한 번에 입력됩니다. 직접 타건 연습을 원하시면 하단/우측 미션 정보 카드를 참고해 입력해 주세요."
          }
          isReadyNext={isAllFilled}
        />
      )}

      {/* Flight Banner Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold text-sky-900 tracking-wide">사전 좌석 배정 가능 항공편</span>
          </div>
          <span className="text-xs font-mono bg-sky-50 text-sky-800 px-2.5 py-1 rounded border border-sky-200">
            e-Ticket 확인증 발급 완료
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00256c] text-white flex items-center justify-center font-bold text-sm">
              KE
            </div>
            <div>
              <div className="font-extrabold text-base text-slate-900">대한항공 KE081</div>
              <div className="text-xs text-slate-500">Boeing 777-300ER · 직항</div>
            </div>
          </div>

          <div className="flex items-center justify-between md:justify-center gap-4 text-center">
            <div>
              <div className="text-base font-extrabold text-slate-900">ICN</div>
              <div className="text-[11px] text-slate-500">서울/인천</div>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-sky-700 font-semibold">14시간 15분</span>
              <Plane className="w-5 h-5 text-[#00256c]" />
            </div>
            <div>
              <div className="text-base font-extrabold text-slate-900">JFK</div>
              <div className="text-[11px] text-slate-500">뉴욕</div>
            </div>
          </div>

          <div className="text-left sm:text-right text-xs text-slate-600 flex flex-wrap justify-between sm:block gap-1 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-100">
            <div>출발: <strong>2026.11.15 (일) 10:00</strong></div>
            <div>클래스: <strong className="text-sky-800">일반석 (Economy)</strong></div>
          </div>
        </div>
      </div>

      {/* Passenger Verification Form */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#00256c]" />
            <h2 className="font-bold text-base text-slate-900">예약 및 탑승객 본인 인증</h2>
          </div>
          <button
            type="button"
            onClick={handleQuickPasteAll}
            className={`text-xs font-bold text-sky-700 hover:text-sky-900 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-lg border border-sky-200 transition-colors flex items-center gap-1.5 ${
              isTutorialMode && !isAllFilled ? 'ring-2 ring-sky-500 animate-pulse' : ''
            }`}
            title="미션 정보 일괄 자동 입력"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            <span>원클릭 일괄 입력 (연습용)</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Booking Ref */}
          <div>
            <label className="block text-slate-700 font-bold mb-1.5">
              예약번호 (Booking Reference) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={6}
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              value={bookingRef}
              onChange={(e) => setBookingRef(e.target.value.toUpperCase())}
              placeholder="예: 6자리 영문/숫자 (예: K7R9XP)"
              className="w-full px-3.5 py-2.5 text-base sm:text-sm font-mono uppercase border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#00256c] focus:border-[#00256c]"
            />
            <span className="text-[11px] text-slate-400 mt-1 block">
              대한항공 e-Ticket 및 예약 확인서에 기재된 6자리 영문/숫자 조합
            </span>
          </div>

          {/* Name Split */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1.5">
                승객 영문 성 (Last Name) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                value={lastName}
                onChange={(e) => setLastName(e.target.value.toUpperCase())}
                placeholder="예: HONG"
                className="w-full px-3.5 py-2.5 text-base sm:text-sm font-mono uppercase border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#00256c] focus:border-[#00256c]"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1.5">
                승객 영문 이름 (First Name) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value.toUpperCase())}
                placeholder="예: GILDONG"
                className="w-full px-3.5 py-2.5 text-base sm:text-sm font-mono uppercase border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#00256c] focus:border-[#00256c]"
              />
            </div>
          </div>

          {/* Birth date & Passport */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-bold mb-1.5">
                생년월일 (8자리) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                maxLength={8}
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="예: 19950412"
                className="w-full px-3.5 py-2.5 text-base sm:text-sm font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#00256c] focus:border-[#00256c]"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1.5">
                여권번호 (Passport No.) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={9}
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                value={passportNo}
                onChange={(e) => setPassportNo(e.target.value.toUpperCase())}
                placeholder="예: M12345678"
                className="w-full px-3.5 py-2.5 text-base sm:text-sm font-mono uppercase border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#00256c] focus:border-[#00256c]"
              />
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onPrev();
              }}
              className="px-4 sm:px-5 py-3 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 rounded-xl border border-slate-300 transition-colors shrink-0"
            >
              이전 단계
            </button>

            <button
              type="submit"
              className={`px-5 sm:px-8 py-3.5 text-xs font-extrabold text-white bg-[#00256c] hover:bg-[#001c52] active:scale-[0.99] rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer ${
                isTutorialMode && isAllFilled ? 'ring-4 ring-amber-400 animate-pulse' : ''
              }`}
            >
              <span>좌석 지정하기</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Strict Validation Error Modal */}
      {showErrorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="bg-[#00256c] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-sm">예약 정보 확인 불가</h3>
              </div>
              <button
                onClick={() => setShowErrorModal(false)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-700">
              <p className="font-semibold text-slate-900 text-sm">
                입력하신 정보와 일치하는 항공권 정보가 존재하지 않습니다.
              </p>
              <div className="p-3 bg-red-50 rounded-lg border border-red-200 text-red-800 font-medium">
                {errorDetails}
              </div>
              <p className="text-slate-500 leading-normal">
                사전 설정된 미션 정보와 글자 하나라도 다를 경우 보안상 조회가 제한됩니다.
                우측 하단의 [미션 정보 카드]의 값을 정확히 확인해 주십시오.
              </p>
            </div>

            <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowErrorModal(false);
                }}
                className="px-5 py-2 text-xs font-bold text-white bg-[#00256c] hover:bg-[#001c52] rounded-lg transition-colors"
              >
                확인 및 다시 입력
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
