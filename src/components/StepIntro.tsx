import React, { useState, useEffect } from 'react';
import { Play, Settings2, ShieldCheck, Sparkles, User, AlertCircle, PlaneTakeoff, Crosshair, Award, Lock } from 'lucide-react';
import { AircraftType, ChallengeGoal, DisturbanceLevel, OccupancyRate, PassengerData, SimulationConfig } from '../types';
import { getStoredUserPreset, saveStoredUserPreset, generateRandomMissionPassenger } from '../utils/dummyData';
import { sound } from '../utils/audio';
import { TutorialGuideBanner } from './TutorialGuideBanner';

interface StepIntroProps {
  onStartSimulation: (config: SimulationConfig, passenger: PassengerData) => void;
  bestRecord?: number;
  isTutorialMode?: boolean;
}

export const StepIntro: React.FC<StepIntroProps> = ({
  onStartSimulation,
  bestRecord,
  isTutorialMode = false,
}) => {
  const [infoMode, setInfoMode] = useState<'CUSTOM' | 'RANDOM'>('RANDOM');
  const [occupancy, setOccupancy] = useState<OccupancyRate>(isTutorialMode ? 0 : 70);
  const [disturbance, setDisturbance] = useState<DisturbanceLevel>(isTutorialMode ? 0 : 3);
  const [aircraft, setAircraft] = useState<AircraftType>('B777-300ER');
  const [goal, setGoal] = useState<ChallengeGoal>('EXIT_ROW');

  useEffect(() => {
    if (isTutorialMode) {
      setOccupancy(0);
      setDisturbance(0);
    }
  }, [isTutorialMode]);

  // Custom User Preset State
  const [customData, setCustomData] = useState<PassengerData>(getStoredUserPreset());
  const [savedSuccessNotice, setSavedSuccessNotice] = useState(false);

  // Pre-generated random passenger for preview
  const [randomPreview, setRandomPreview] = useState<PassengerData>(generateRandomMissionPassenger());

  useEffect(() => {
    // Regenerate random preview on mount
    setRandomPreview(generateRandomMissionPassenger());
  }, []);

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredUserPreset(customData);
    sound.playClick();
    setSavedSuccessNotice(true);
    setTimeout(() => setSavedSuccessNotice(false), 2000);
  };

  const handleStart = () => {
    sound.playChime();
    const activePassenger = infoMode === 'CUSTOM' ? customData : randomPreview;
    onStartSimulation(
      {
        infoMode,
        occupancy: isTutorialMode ? 0 : occupancy,
        disturbance: isTutorialMode ? 0 : disturbance,
        aircraft,
        goal,
        soundEnabled: true,
      },
      activePassenger
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* First-Visit Onboarding Guide */}
      {isTutorialMode && (
        <TutorialGuideBanner
          stepLabel="FIRST VISIT GUIDE · 첫 방문 가이드"
          title="처음 오셨군요! 가이드와 함께 가볍게 첫 판을 체험해 보세요"
          description="첫 방문 시에는 기본 설정(사전 예매율 0% · 방해 요소 Lv.0)으로 약관 동의부터 좌석 선택 완료까지 순서대로 안내해 드립니다. 아래 '실전 연습 시작' 버튼을 눌러 시작하세요!"
        />
      )}

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#00256c] via-[#003882] to-[#0064d2] text-white p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-semibold text-sky-200 border border-white/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>대한항공 실전 예매 머슬메모리 훈련기</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            SeatCatch : 대한항공 좌석 지정 실전 시뮬레이터
          </h1>

          <p className="text-sm text-sky-100/90 max-w-2xl leading-relaxed">
            실제 대한항공 온라인 체크인 및 사전 좌석 지정 시스템과 100% 동일한 환경입니다.
            약관 동의부터 승객 인증, 비상구 및 꿀자리 좌석 선점까지 <strong>밀리초(ms) 단위</strong>로 계측하여
            실전에서 원하는 좌석을 가장 빠르게 낚아채는 근육 기억을 만듭니다.
          </p>

          {bestRecord && (
            <div className="pt-2 flex items-center gap-2 text-xs text-amber-300 font-medium">
              <Award className="w-4 h-4" />
              <span>나의 최고 기록: {(bestRecord / 1000).toFixed(3)}초</span>
            </div>
          )}
        </div>

        {/* Ambient Airplane Graphic */}
        <div className="absolute right-4 bottom-2 opacity-15 pointer-events-none hidden md:block">
          <PlaneTakeoff className="w-64 h-64 text-white" />
        </div>
      </div>

      {/* Main Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Column: Passenger Information Selection (Choice 1 vs Choice 2) */}
        <div className="md:col-span-7 bg-white rounded-xl shadow-xs border border-slate-200 p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-[#00256c]" />
              <h2 className="font-bold text-base text-slate-900">1. 탑승객 정보 모드 설정</h2>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>로컬 저장 (안전)</span>
            </div>
          </div>

          {/* Mode Switch Tabs */}
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setInfoMode('RANDOM');
                sound.playClick();
              }}
              className={`py-2.5 sm:py-2 px-2 sm:px-3 text-[11px] sm:text-xs font-bold rounded-md transition-all flex items-center justify-center gap-1 sm:gap-1.5 ${
                infoMode === 'RANDOM'
                  ? 'bg-white text-[#00256c] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">[선택 2] 랜덤 미션</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setInfoMode('CUSTOM');
                sound.playClick();
              }}
              className={`py-2.5 sm:py-2 px-2 sm:px-3 text-[11px] sm:text-xs font-bold rounded-md transition-all flex items-center justify-center gap-1 sm:gap-1.5 ${
                infoMode === 'CUSTOM'
                  ? 'bg-white text-[#00256c] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Settings2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">[선택 1] 내 정보 세팅</span>
            </button>
          </div>

          {/* Tab 1: Random Mission Preview */}
          {infoMode === 'RANDOM' && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-sky-50/60 border border-sky-100 text-xs space-y-2.5">
                <div className="flex items-center justify-between font-semibold text-sky-950">
                  <span>이번 훈련에 부여된 미션 승객 카드</span>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setRandomPreview(generateRandomMissionPassenger());
                    }}
                    className="text-[11px] font-bold text-sky-700 hover:text-sky-900 underline"
                  >
                    새로고침
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1 text-slate-700">
                  <div>
                    <span className="text-slate-400 block text-[10px]">예약번호 (6자리 PNR)</span>
                    <strong className="font-mono text-sm text-[#00256c]">{randomPreview.bookingRef}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">영문 성 / 이름</span>
                    <strong className="font-mono text-sm text-slate-900">
                      {randomPreview.lastName} / {randomPreview.firstName}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">생년월일 (8자리)</span>
                    <span className="font-mono text-slate-800">{randomPreview.birthDate.replace(/-/g, '')}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">여권번호</span>
                    <span className="font-mono text-slate-800">{randomPreview.passportNo}</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                💡 <strong>훈련 팁:</strong> 시작 후 우측 하단의 [미션 정보 카드]를 통해 클릭 한 번으로 복사하거나,
                화면을 보며 타이핑하는 타건 반응 속도를 함께 훈련할 수 있습니다.
              </p>
            </div>
          )}

          {/* Tab 2: Custom Real Info Settings */}
          {infoMode === 'CUSTOM' && (
            <form onSubmit={handleSaveCustom} className="space-y-3.5 text-xs">
              <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-amber-800 text-[11px] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <span>
                  입력하신 개인정보는 서버로 절대 전송되지 않으며, 사용자 브라우저의 <strong>Local Storage</strong>에만
                  안전하게 암호화 보관됩니다. 실제 예매 전 타건 연습용으로 활용하세요.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">예약번호 (6자리)</label>
                  <input
                    type="text"
                    maxLength={6}
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    value={customData.bookingRef}
                    onChange={(e) => setCustomData({ ...customData, bookingRef: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-xs border border-slate-300 rounded-md font-mono uppercase focus:ring-1 focus:ring-[#00256c] focus:border-[#00256c]"
                    placeholder="예: K7R9XP"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">여권번호</label>
                  <input
                    type="text"
                    maxLength={9}
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    value={customData.passportNo}
                    onChange={(e) => setCustomData({ ...customData, passportNo: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-xs border border-slate-300 rounded-md font-mono uppercase focus:ring-1 focus:ring-[#00256c] focus:border-[#00256c]"
                    placeholder="예: M12345678"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">승객 영문 성 (Last Name)</label>
                  <input
                    type="text"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    value={customData.lastName}
                    onChange={(e) => setCustomData({ ...customData, lastName: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-xs border border-slate-300 rounded-md font-mono uppercase focus:ring-1 focus:ring-[#00256c] focus:border-[#00256c]"
                    placeholder="예: HONG"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">승객 영문 이름 (First Name)</label>
                  <input
                    type="text"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    value={customData.firstName}
                    onChange={(e) => setCustomData({ ...customData, firstName: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-xs border border-slate-300 rounded-md font-mono uppercase focus:ring-1 focus:ring-[#00256c] focus:border-[#00256c]"
                    placeholder="예: GILDONG"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">생년월일 (YYYY-MM-DD)</label>
                <input
                  type="date"
                  value={customData.birthDate}
                  onChange={(e) => setCustomData({ ...customData, birthDate: e.target.value })}
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-xs border border-slate-300 rounded-md focus:ring-1 focus:ring-[#00256c] focus:border-[#00256c]"
                  required
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-emerald-600 font-medium">
                  {savedSuccessNotice ? '✓ 로컬 저장 완료!' : ''}
                </span>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-md font-medium transition-colors"
                >
                  내 정보 저장하기
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Column: Simulation Parameters & Difficulty */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 space-y-5">
            <h2 className="font-bold text-base text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Crosshair className="w-5 h-5 text-sky-600" />
              <span>2. 시뮬레이션 환경 & 난이도</span>
            </h2>

            {/* Occupancy Rate Selection */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 flex justify-between">
                <span>사전 예매율 (선점된 좌석 비율)</span>
                <span className="text-[#00256c] font-bold">
                  {occupancy}% {isTutorialMode && '(첫 체험 고정)'}
                </span>
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {([0, 30, 70, 95] as OccupancyRate[]).map((rate) => {
                  const isLocked = isTutorialMode && rate !== 0;
                  return (
                    <button
                      key={rate}
                      type="button"
                      disabled={isLocked}
                      title={isLocked ? '첫 가이드 체험 완료 후 선택 가능' : undefined}
                      onClick={() => {
                        if (isLocked) return;
                        setOccupancy(rate);
                        sound.playClick();
                      }}
                      className={`relative py-2 text-xs font-bold rounded-lg border transition-all ${
                        isLocked
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-65'
                          : occupancy === rate
                          ? 'bg-[#00256c] text-white border-[#00256c]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span className="inline-flex items-center gap-0.5">
                        {isLocked && <Lock className="w-2.5 h-2.5" />}
                        {rate}%
                      </span>
                      <span className="block text-[9px] font-normal opacity-85">
                        {rate === 0 ? '텅텅' : rate === 30 ? '여유' : rate === 70 ? '보통' : '피켓팅'}
                      </span>
                    </button>
                  );
                })}
              </div>
              {isTutorialMode && (
                <p className="text-[11px] text-sky-700 font-medium flex items-center gap-1">
                  <Lock className="w-3 h-3 shrink-0" />
                  <span>첫 방문에서는 0%만 선택 가능하며, 1회 완주 후 전체 해금됩니다.</span>
                </p>
              )}
            </div>

            {/* Disturbance Difficulty (0 to 5) */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 flex justify-between">
                <span>방해 요소 & 아케이드 난이도</span>
                <span className={`font-bold ${disturbance >= 4 ? 'text-rose-600' : 'text-amber-700'}`}>
                  {disturbance === 0
                    ? '0단계 (순수 피지컬)'
                    : disturbance === 1
                    ? '1단계 (스틸 약)'
                    : disturbance === 2
                    ? '2단계 (스틸 중)'
                    : disturbance === 3
                    ? '3단계 (스틸 강)'
                    : disturbance === 4
                    ? '4단계 (아케이드: 냥냥+알림)'
                    : '5단계 (아케이드: 극한 카오스)'}
                </span>
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-1">
                {([0, 1, 2, 3, 4, 5] as DisturbanceLevel[]).map((lvl) => {
                  const isArcade = lvl >= 4;
                  const isSelected = disturbance === lvl;
                  const isLocked = isTutorialMode && lvl !== 0;
                  const subLabel =
                    lvl === 0
                      ? '무방해'
                      : lvl === 1
                      ? '약'
                      : lvl === 2
                      ? '중'
                      : lvl === 3
                      ? '강'
                      : lvl === 4
                      ? '아케이드'
                      : '카오스';

                  return (
                    <button
                      key={lvl}
                      type="button"
                      disabled={isLocked}
                      title={isLocked ? '첫 가이드 체험 완료 후 선택 가능' : undefined}
                      onClick={() => {
                        if (isLocked) return;
                        setDisturbance(lvl);
                        sound.playClick();
                      }}
                      className={`py-1.5 text-xs font-bold rounded-md border transition-all ${
                        isLocked
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-65'
                          : isSelected
                          ? isArcade
                            ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                            : 'bg-amber-600 text-white border-amber-600 shadow-xs'
                          : isArcade
                          ? 'bg-rose-50/70 text-rose-700 border-rose-200 hover:bg-rose-100'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span className="inline-flex items-center gap-0.5">
                        {isLocked && <Lock className="w-2.5 h-2.5" />}
                        Lv.{lvl}
                      </span>
                      <span className="block text-[9px] font-normal opacity-85">{subLabel}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500">
                {isTutorialMode
                  ? '🔒 첫 체험에서는 Lv.0(무방해)만 선택 가능하며, 1회 완주 후 Lv.1~5가 열립니다.'
                  : disturbance === 0
                  ? '남아있는 좌석이 변하지 않는 순수 타건 및 마우스 동선 훈련'
                  : disturbance === 1
                  ? '여유로운 속도로 다른 예매자가 좌석을 하나씩 선점합니다'
                  : disturbance === 2
                  ? '실전 평균 속도로 빈 좌석이 실시간으로 사라집니다'
                  : disturbance === 3
                  ? '눈앞에서 파란색 좌석이 빠르게 잿빛으로 변하는 고속 피켓팅!'
                  : disturbance === 4
                  ? '🐱 [아케이드] 장난꾸러기 고양이가 화면을 가리고 가짜 알림 팝업이 방해합니다!'
                  : '🔥 [극한 아케이드] 대왕 고양이 다중 난입 + 동시 다발 가짜 알림 + 초고속 좌석 스틸까지 총동원!'}
              </p>
            </div>

            {/* Target Seat Goal */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700">챌린지 목표 좌석</label>
              <select
                value={goal}
                onChange={(e) => {
                  setGoal(e.target.value as ChallengeGoal);
                  sound.playClick();
                }}
                className="w-full text-base sm:text-xs font-medium px-3 py-2.5 sm:py-2 border border-slate-300 rounded-md bg-white focus:ring-1 focus:ring-[#00256c]"
              >
                <option value="EXIT_ROW">비상구 좌석 선점 (28열 또는 40열 - 난이도 최상)</option>
                <option value="FORWARD_WINDOW">전방 창가 좌석 선점 (29~32열 A/J석)</option>
                <option value="AISLE_PREF">전방 복도 좌석 선점 (빠른 하기용 C/D/F/G석)</option>
                <option value="ANY">자유 선택 (최대한 빠른 꿀자리 자율 낚아채기)</option>
              </select>
            </div>

            {/* Aircraft Model */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">기종 선택</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {(['B777-300ER', 'B787-9'] as AircraftType[]).map((ac) => (
                  <button
                    key={ac}
                    type="button"
                    onClick={() => {
                      setAircraft(ac);
                      sound.playClick();
                    }}
                    className={`py-2 px-2.5 text-center font-bold rounded-lg border transition-all ${
                      aircraft === ac
                        ? 'bg-sky-50 text-sky-900 border-sky-500 ring-1 ring-sky-500'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {ac}
                    <span className="block text-[10px] font-normal text-slate-500">
                      {ac === 'B777-300ER' ? '대한항공 주력 장거리기' : '드림라이너 최신기'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action CTA Box */}
          <div
            className={`bg-gradient-to-b from-sky-50 to-white rounded-xl border p-5 space-y-3 ${
              isTutorialMode ? 'border-sky-400 ring-2 ring-sky-400/50 shadow-md' : 'border-sky-200'
            }`}
          >
            {isTutorialMode && (
              <div className="text-center text-xs font-extrabold text-[#00256c] animate-bounce">
                👇 여기를 눌러 첫 가이드 한 판을 시작하세요!
              </div>
            )}
            <button
              type="button"
              onClick={handleStart}
              className="w-full py-4 px-6 rounded-xl bg-[#00256c] hover:bg-[#001c52] active:scale-[0.99] text-white font-extrabold text-base tracking-wide shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-3 cursor-pointer group"
            >
              <Play className="w-5 h-5 fill-white group-hover:scale-110 transition-transform" />
              <span>{isTutorialMode ? '가이드 체험 시작 (0% · Lv.0)' : '실전 연습 시작 (타이머 ON)'}</span>
            </button>
            <div className="text-center text-[11px] text-slate-500">
              클릭 즉시 백그라운드 밀리초 타이머가 작동하며 1단계 약관 페이지로 진입합니다.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
