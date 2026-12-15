import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { AppStep, PassengerData, SeatInfo, SimulationConfig, SimulationResult } from './types';
import { Header } from './components/Header';
import { StepIntro } from './components/StepIntro';
import { StepTerms } from './components/StepTerms';
import { StepPassenger } from './components/StepPassenger';
import { StepSeatMap } from './components/StepSeatMap';
import { StepResult } from './components/StepResult';
import { MissionDrawer } from './components/MissionDrawer';
import { ArcadeDisturbanceOverlay } from './components/ArcadeDisturbanceOverlay';
import { EndingCreditsModal } from './components/EndingCreditsModal';
import { SuccessSplashModal } from './components/SuccessSplashModal';
import {
  getStoredHistory,
  saveHistoryRecord,
  getHasCompletedOnboarding,
  markOnboardingCompleted,
} from './utils/dummyData';
import { sound } from './utils/audio';

export default function App() {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(() =>
    getHasCompletedOnboarding()
  );
  const [isTutorialRun, setIsTutorialRun] = useState<boolean>(() => !getHasCompletedOnboarding());
  const [showSuccessSplash, setShowSuccessSplash] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [creditsAllowSkip, setCreditsAllowSkip] = useState(true);

  const [currentStep, setCurrentStep] = useState<AppStep>('INTRO');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Config and Passenger state
  const [config, setConfig] = useState<SimulationConfig>(() => {
    const firstVisit = !getHasCompletedOnboarding();
    return {
      infoMode: 'RANDOM',
      occupancy: firstVisit ? 0 : 70,
      disturbance: firstVisit ? 0 : 3,
      aircraft: 'B777-300ER',
      goal: 'EXIT_ROW',
      soundEnabled: true,
    };
  });
  const [passenger, setPassenger] = useState<PassengerData | null>(null);

  // High precision timing state via performance.now()
  const tStartRef = useRef<number>(0);
  const tStep1EndRef = useRef<number>(0);
  const tStep2EndRef = useRef<number>(0);
  const tStep3EndRef = useRef<number>(0);

  const [elapsedMs, setElapsedMs] = useState(0);
  const isTimerRunning = currentStep === 'TERMS' || currentStep === 'PASSENGER' || currentStep === 'SEAT_MAP';

  // Ensure every page/step transition starts cleanly at the top of the viewport
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [currentStep]);

  // Live stopwatch requestAnimationFrame loop
  useEffect(() => {
    let animId: number;
    if (isTimerRunning) {
      const update = () => {
        setElapsedMs(performance.now() - tStartRef.current);
        animId = requestAnimationFrame(update);
      };
      animId = requestAnimationFrame(update);
    }
    return () => cancelAnimationFrame(animId);
  }, [isTimerRunning]);

  // Simulation Results & History
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [history, setHistory] = useState<SimulationResult[]>(() => getStoredHistory());

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    sound.setEnabled(next);
  };

  const handleStartSimulation = (newConfig: SimulationConfig, activePassenger: PassengerData) => {
    const tutorialActive = !hasCompletedOnboarding;
    setIsTutorialRun(tutorialActive);
    setConfig(
      tutorialActive
        ? { ...newConfig, occupancy: 0, disturbance: 0 }
        : newConfig
    );
    setPassenger(activePassenger);
    setElapsedMs(0);

    // Start Master Timer
    tStartRef.current = performance.now();
    setCurrentStep('TERMS');
  };

  const handleCompleteTerms = () => {
    tStep1EndRef.current = performance.now();
    setCurrentStep('PASSENGER');
  };

  const handleCompletePassenger = () => {
    tStep2EndRef.current = performance.now();
    setCurrentStep('SEAT_MAP');
  };

  const handleCompleteSeatMap = (selectedSeat: SeatInfo) => {
    tStep3EndRef.current = performance.now();

    const tStart = tStartRef.current;
    const tStep1End = tStep1EndRef.current;
    const tStep2End = tStep2EndRef.current;
    const tStep3End = tStep3EndRef.current;

    const step1TimeMs = Math.max(0, tStep1End - tStart);
    const step2TimeMs = Math.max(0, tStep2End - tStep1End);
    const step3TimeMs = Math.max(0, tStep3End - tStep2End);
    const totalTimeMs = Math.max(0, tStep3End - tStart);

    // Compute Tier & Ranking
    let tier = 'C등급 (일반 탑승객)';
    let tierBadge = '✈️ 일반석 승객 (무난한 속도)';
    let rankPercentile = 60;
    let speedRankDesc = '실전에서 일반 좌석 선점 가능권';

    if (totalTimeMs < 5000) {
      tier = 'SSS등급 (퍼스트클래스 스나이퍼)';
      tierBadge = '🏆 대한항공 상위 0.1% 신의 손';
      rankPercentile = 0.1;
      speedRankDesc = '실전 48시간 전 오픈 즉시 1순위 비상구 선점 확정!';
    } else if (totalTimeMs < 7500) {
      tier = 'S등급 (골든핑거 예매의 신)';
      tierBadge = '🥇 최상위권 스피드러너';
      rankPercentile = 1.8;
      speedRankDesc = '비상구 및 전방 창가 명당 무조건 확보 가능한 초고속';
    } else if (totalTimeMs < 11000) {
      tier = 'A등급 (비상구 명당 사냥꾼)';
      tierBadge = '🥈 상위 7% 베테랑 여행러';
      rankPercentile = 7.2;
      speedRankDesc = '대부분의 원하는 선호 좌석을 안정적으로 선점 가능';
    } else if (totalTimeMs < 16000) {
      tier = 'B등급 (안정적인 프로 여행러)';
      tierBadge = '🥉 상위 25% 준수한 실력';
      rankPercentile = 25;
      speedRankDesc = '창가/복도석을 무리 없이 확보할 수 있는 속도';
    }

    const newResult: SimulationResult = {
      id: `sim_${Date.now()}`,
      timestamp: Date.now(),
      totalTimeMs,
      step1TimeMs,
      step2TimeMs,
      step3TimeMs,
      selectedSeat,
      passenger: passenger!,
      config,
      tier,
      tierBadge,
      rankPercentile,
      speedRankDesc,
    };

    setResult(newResult);
    saveHistoryRecord(newResult);
    setHistory((prev) => [newResult, ...prev.slice(0, 19)]);
    setCurrentStep('RESULT');

    // First show celebratory "성공! 몇 초!" splash, then transition directly into ending credits
    setCreditsAllowSkip(hasCompletedOnboarding);
    setShowSuccessSplash(true);
  };

  const handleSuccessSplashFinish = () => {
    setShowSuccessSplash(false);
    setShowCredits(true);
  };

  const handleCreditsFinish = () => {
    if (!hasCompletedOnboarding) {
      markOnboardingCompleted();
      setHasCompletedOnboarding(true);
    }
    setIsTutorialRun(false);
    setShowCredits(false);
  };

  const handleReset = () => {
    setCurrentStep('INTRO');
    setElapsedMs(0);
    setShowSuccessSplash(false);
    setShowCredits(false);
    setIsTutorialRun(!hasCompletedOnboarding);
  };

  const handleRetrySame = () => {
    if (!passenger) {
      handleReset();
      return;
    }
    setElapsedMs(0);
    setIsTutorialRun(!hasCompletedOnboarding);
    tStartRef.current = performance.now();
    setCurrentStep('TERMS');
  };

  const bestRecord = history.length > 0 ? Math.min(...history.map((h) => h.totalTimeMs)) : undefined;

  const goalDescriptions = {
    EXIT_ROW: '비상구 좌석 (28열 또는 40열)',
    FORWARD_WINDOW: '전방 창가석 (A/J석)',
    AISLE_PREF: '전방 복도석 (C/D/F/G석)',
    ANY: '자유 선택 (최고의 명당)',
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-slate-900 flex flex-col font-sans">
      <Header
        currentStep={currentStep}
        elapsedMs={elapsedMs}
        isTimerRunning={isTimerRunning}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onReset={handleReset}
      />

      <main className="flex-1 pb-16">
        {currentStep === 'INTRO' && (
          <StepIntro
            onStartSimulation={handleStartSimulation}
            bestRecord={bestRecord}
            isTutorialMode={!hasCompletedOnboarding}
          />
        )}

        {currentStep === 'TERMS' && (
          <StepTerms
            onComplete={handleCompleteTerms}
            onPrev={handleReset}
            isTutorialMode={isTutorialRun}
          />
        )}

        {currentStep === 'PASSENGER' && passenger && (
          <StepPassenger
            missionPassenger={passenger}
            onComplete={handleCompletePassenger}
            onPrev={() => setCurrentStep('TERMS')}
            isTutorialMode={isTutorialRun}
          />
        )}

        {currentStep === 'SEAT_MAP' && passenger && (
          <StepSeatMap
            aircraft={config.aircraft}
            occupancy={config.occupancy}
            disturbance={config.disturbance}
            goal={config.goal}
            passenger={passenger}
            onComplete={handleCompleteSeatMap}
            isTutorialMode={isTutorialRun}
          />
        )}

        {currentStep === 'RESULT' && result && (
          <StepResult
            result={result}
            onRetrySame={handleRetrySame}
            onResetSettings={handleReset}
            onReplayCredits={() => {
              setCreditsAllowSkip(true);
              setShowCredits(true);
            }}
            history={history}
          />
        )}
      </main>

      {/* Celebratory "성공! X.XXX초!" Splash right before Ending Credits */}
      <SuccessSplashModal
        isOpen={showSuccessSplash}
        result={result}
        onFinish={handleSuccessSplashFinish}
      />

      {/* Movie-style Ending Credits Overlay */}
      <EndingCreditsModal
        isOpen={showCredits}
        allowSkip={creditsAllowSkip}
        onFinish={handleCreditsFinish}
      />

      {/* Floating Mission Helper HUD (visible during in-flight steps) */}
      {isTimerRunning && passenger && (
        <MissionDrawer
          passenger={passenger}
          goalDesc={goalDescriptions[config.goal] || '자유 선택'}
        />
      )}

      {/* Arcade Mode Disturbance Overlay (Lv.4 & Lv.5) */}
      <ArcadeDisturbanceOverlay
        level={config.disturbance}
        isActive={isTimerRunning}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto px-4 space-y-1">
          <p className="font-semibold text-slate-700">
            SeatCatch · 대한항공 좌석 지정 실전 시뮬레이터 (Korean Air Seat Selection Simulator)
          </p>
          <p className="text-[11px] text-slate-400">
            본 서비스는 사용자 브라우저 로컬에서 안전하게 구동되는 연습 시뮬레이터입니다.
            개인정보는 서버에 저장되지 않습니다.
          </p>
        </div>
      </footer>
    </div>
  );
}
