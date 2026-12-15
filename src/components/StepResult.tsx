import React, { useState } from 'react';
import { Award, RotateCcw, Share2, Check, ArrowRight, Zap, Trophy, ThumbsUp, Layers, HelpCircle, Film } from 'lucide-react';
import { SeatInfo, SimulationResult } from '../types';
import { evaluateSeatChoice } from '../utils/seatGenerator';
import { sound } from '../utils/audio';

interface StepResultProps {
  result: SimulationResult;
  onRetrySame: () => void;
  onResetSettings: () => void;
  onReplayCredits?: () => void;
  history: SimulationResult[];
}

export const StepResult: React.FC<StepResultProps> = ({
  result,
  onRetrySame,
  onResetSettings,
  onReplayCredits,
  history,
}) => {
  const [copiedShare, setCopiedShare] = useState(false);
  const evaluation = evaluateSeatChoice(result.selectedSeat);

  const formatMs = (ms: number) => {
    return (ms / 1000).toFixed(3);
  };

  const handleShare = () => {
    sound.playClick();
    const text = `[SeatCatch - 대한항공 좌석 지정 실전 시뮬레이터]\n` +
      `⏱️ 총 소요 시간: ${formatMs(result.totalTimeMs)}초 (${result.tier})\n` +
      `💺 선점 좌석: ${result.selectedSeat.id} (${result.selectedSeat.features.join(', ')})\n` +
      `📊 랭킹: 상위 ${result.rankPercentile}% (${result.speedRankDesc})\n` +
      `• 1단계(약관 동의): ${formatMs(result.step1TimeMs)}초\n` +
      `• 2단계(승객 인증): ${formatMs(result.step2TimeMs)}초\n` +
      `• 3단계(좌석 선점): ${formatMs(result.step3TimeMs)}초\n` +
      `실전 대한항공 오픈 48시간 전 좌석 선점을 완벽 대비하세요!`;

    navigator.clipboard.writeText(text);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  // Stage percentages for visual bar
  const total = result.totalTimeMs || 1;
  const p1 = Math.round((result.step1TimeMs / total) * 100);
  const p2 = Math.round((result.step2TimeMs / total) * 100);
  const p3 = Math.round((result.step3TimeMs / total) * 100);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Result Hero Banner */}
      <div className="bg-gradient-to-br from-[#00256c] via-[#003882] to-[#0064d2] rounded-2xl text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-bold text-sky-200 border border-white/20">
              {result.tierBadge}
            </span>
            <span className="text-xs text-sky-200 font-mono">
              측정 엔진: performance.now() 정밀 계측
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-sky-200 font-medium">대한항공 사전 좌석 지정 최종 기록</div>
            <div className="text-4xl sm:text-5xl font-extrabold tracking-tight font-mono text-white flex items-baseline gap-2">
              <span>{formatMs(result.totalTimeMs)}</span>
              <span className="text-xl font-normal text-sky-300">초</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
            <div className="bg-white/10 backdrop-blur-xs px-3.5 py-2 rounded-lg border border-white/15">
              <span className="text-sky-300 block text-[10px]">상위 백분위</span>
              <strong className="text-sm font-bold text-white">상위 {result.rankPercentile}%</strong>
            </div>
            <div className="bg-white/10 backdrop-blur-xs px-3.5 py-2 rounded-lg border border-white/15">
              <span className="text-sky-300 block text-[10px]">최종 선점 좌석</span>
              <strong className="text-sm font-bold text-amber-300">{result.selectedSeat.id}석</strong>
            </div>
            <div className="bg-white/10 backdrop-blur-xs px-3.5 py-2 rounded-lg border border-white/15">
              <span className="text-sky-300 block text-[10px]">실전 평가</span>
              <strong className="text-sm font-bold text-sky-100">{result.speedRankDesc}</strong>
            </div>
          </div>
        </div>

        <div className="absolute right-4 bottom-2 opacity-15 pointer-events-none hidden sm:block">
          <Trophy className="w-56 h-56 text-white" />
        </div>
      </div>

      {/* Stage Breakdown Timeline */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            <h2 className="font-bold text-base text-slate-900">구간별 소요 시간 정밀 분석</h2>
          </div>
          <span className="text-xs text-slate-500 font-medium">밀리초(ms) 단위</span>
        </div>

        {/* Visual Progress Bar Strip */}
        <div className="space-y-2">
          <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex">
            <div
              style={{ width: `${p1}%` }}
              className="bg-sky-500 transition-all"
              title={`약관 동의: ${p1}%`}
            />
            <div
              style={{ width: `${p2}%` }}
              className="bg-[#00256c] transition-all"
              title={`승객 인증: ${p2}%`}
            />
            <div
              style={{ width: `${p3}%` }}
              className="bg-amber-500 transition-all"
              title={`좌석 선점: ${p3}%`}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
              1구간: 약관 동의 ({p1}%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00256c]" />
              2구간: 승객 인증 ({p2}%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              3구간: 좌석 선점 ({p3}%)
            </span>
          </div>
        </div>

        {/* 3 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-[11px] font-bold text-slate-500">1단계 · 약관 및 규정 동의</div>
            <div className="text-2xl font-extrabold font-mono text-[#00256c]">
              {formatMs(result.step1TimeMs)}<span className="text-xs font-normal text-slate-500 ml-1">초</span>
            </div>
            <div className="text-[11px] text-slate-500">
              {result.step1TimeMs < 3000 ? '⚡ 초고속 스크롤 완료' : '스크롤 및 동의 무난함'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-[11px] font-bold text-slate-500">2단계 · 예약 및 승객 인증</div>
            <div className="text-2xl font-extrabold font-mono text-[#00256c]">
              {formatMs(result.step2TimeMs)}<span className="text-xs font-normal text-slate-500 ml-1">초</span>
            </div>
            <div className="text-[11px] text-slate-500">
              {result.step2TimeMs < 4000 ? '🔥 신의 손놀림 (붙여넣기 달인)' : '타건/붙여넣기 안정적'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-[11px] font-bold text-slate-500">3단계 · 캐빈 맵 & 좌석 선점</div>
            <div className="text-2xl font-extrabold font-mono text-[#00256c]">
              {formatMs(result.step3TimeMs)}<span className="text-xs font-normal text-slate-500 ml-1">초</span>
            </div>
            <div className="text-[11px] text-slate-500">
              {result.step3TimeMs < 3000 ? '🎯 초정밀 스나이핑' : '좌석 탐색 및 클릭 완료'}
            </div>
          </div>
        </div>
      </div>

      {/* Selected Seat Review & Comfort Analysis */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <ThumbsUp className="w-5 h-5 text-sky-600" />
            <h2 className="font-bold text-base text-slate-900">선점 좌석 정밀 분석 ({result.selectedSeat.id})</h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
            {evaluation.badge}
          </span>
        </div>

        <div className="space-y-3">
          <h3 className="font-bold text-sm text-slate-900">{evaluation.headline}</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-lg bg-emerald-50/50 border border-emerald-100 space-y-2">
              <div className="text-xs font-bold text-emerald-900">장점 (Pros)</div>
              <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                {evaluation.pros.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-lg bg-amber-50/50 border border-amber-100 space-y-2">
              <div className="text-xs font-bold text-amber-900">유의점 (Cons)</div>
              <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                {evaluation.cons.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-3 bg-sky-50 rounded-lg text-xs text-sky-900 font-medium">
            💡 {evaluation.recommendation}
          </div>
        </div>
      </div>

      {/* Pro Tips for Muscle Memory */}
      <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
          <HelpCircle className="w-5 h-5 text-sky-700" />
          <span>대한항공 실전 예매 단축 꿀팁 (Muscle Memory Cheat Sheet)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 space-y-1">
            <strong className="text-slate-900 block font-semibold">1. Tab 키로 폼 연속 이동</strong>
            <p>마우스로 입력창을 일일이 클릭하지 말고 Tab 키를 누르면 다음 폼으로 즉시 포커스가 이동합니다.</p>
          </div>
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 space-y-1">
            <strong className="text-slate-900 block font-semibold">2. 여권번호 클립보드 복사</strong>
            <p>미리 여권번호를 복사해둔 상태에서 창이 열리자마자 Ctrl+V로 붙여넣는 것이 0.8초를 단축합니다.</p>
          </div>
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 space-y-1">
            <strong className="text-slate-900 block font-semibold">3. 비상구 팝업 엔터(Enter)</strong>
            <p>비상구 좌석 클릭 시 뜨는 동의 팝업은 Enter 키를 누르면 즉시 확인 처리되어 마우스 이동을 아낍니다.</p>
          </div>
        </div>
      </div>

      {/* History Preview */}
      {history.length > 1 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
            <Layers className="w-4 h-4 text-slate-500" />
            <span>최근 훈련 기록 ({history.length}회차)</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-600">
              <thead className="text-[11px] uppercase bg-slate-50 text-slate-500 border-b">
                <tr>
                  <th className="py-2 px-3">일시</th>
                  <th className="py-2 px-3">총 시간</th>
                  <th className="py-2 px-3">선점 좌석</th>
                  <th className="py-2 px-3">난이도</th>
                  <th className="py-2 px-3">등급</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {history.slice(0, 5).map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3">{new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</td>
                    <td className="py-2 px-3 font-bold text-[#00256c]">{formatMs(h.totalTimeMs)}초</td>
                    <td className="py-2 px-3 font-semibold text-slate-800">{h.selectedSeat.id}</td>
                    <td className="py-2 px-3">Lv.{h.config.disturbance} ({h.config.occupancy}%)</td>
                    <td className="py-2 px-3 text-sky-700">{h.tier}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bottom Action CTAs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 pt-4 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            onClick={handleShare}
            className="w-full sm:w-auto px-5 py-3 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 rounded-xl border border-slate-300 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
          >
            {copiedShare ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
            <span>{copiedShare ? '결과 복사 완료!' : '기록 복사하기'}</span>
          </button>

          {onReplayCredits && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onReplayCredits();
              }}
              className="w-full sm:w-auto px-4 py-3 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl border border-slate-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Film className="w-4 h-4 text-[#00256c]" />
              <span>엔딩 크레딧 보기</span>
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onResetSettings();
            }}
            className="w-full sm:w-auto px-5 py-3 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 rounded-xl border border-slate-300 transition-colors text-center"
          >
            설정 변경하기
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onRetrySame();
            }}
            className="w-full sm:w-auto px-6 sm:px-8 py-3.5 text-xs font-extrabold text-white bg-[#00256c] hover:bg-[#001c52] rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>동일 조건으로 다시 도전 (연습 반복)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
