import React, { useState, useEffect, useCallback, useRef } from 'react';
import { X, Bell, BatteryWarning, RefreshCw, MessageSquare, ShoppingBag, Package, WifiOff } from 'lucide-react';
import { DisturbanceLevel } from '../types';
import { sound } from '../utils/audio';
import { CatPose, preloadRealCats, RealisticCatSprite } from './RealisticCat';

interface ArcadeDisturbanceOverlayProps {
  level: DisturbanceLevel;
  isActive: boolean;
}

interface CatObstacle {
  id: number;
  uid: string;
  mode: 'walker' | 'peeker' | 'side-peeker' | 'lounger';
  pose: CatPose;
  sideEdge?: 'left' | 'right';
  flipX: boolean;
  xPercent: number;
  yPercent: number;
  direction: 1 | -1; // 1 = left-to-right, -1 = right-to-left
  speedPerSec: number; // % of screen width per second
  pauseAtPercent: number;
  pauseRemainingMs: number;
  isWalking: boolean;
  isScurrying: boolean; // running off-screen after being shooed
  isDucking: boolean;   // peeker/side-peeker/lounger hiding off-screen
  isStartled: boolean;
  clicksLeft: number;
}

interface FakeNotification {
  id: number;
  title: string;
  body: string;
  kind: 'message' | 'system' | 'ad' | 'battery' | 'delivery' | 'wifi';
  xPercent: number;
  yPercent: number;
  dismissLabel: string;
}

const PEEK_POSES: CatPose[] = ['peek-curious', 'peek-blep'];
const LOUNGE_POSES: CatPose[] = ['loaf', 'paw-bat'];

const KAKAO_MESSAGES: string[] = [
  '엄마: 야 냉장고에 반찬 꺼내먹어!! 근데 너 비행기표 좌석 지정은 했니?',
  '동행자(민수): 야 나 무조건 비상구 아니면 창가!! 내 자리도 같이 잡았지??',
  '김대리: 죄송한데 방금 보낸 메일 첨부파일 지금 바로 확인 가능하실까요 ㅠㅠ',
  '친구(지은): 너 인천공항 가면 면세점에서 내 향수 하나만 대신 사다줘!!',
  '단톡방(뉴욕팸): 헐 대한항공 체크인 열렸대!! 다들 빨리 들어가봐 ㄷㄷ',
  '아빠: 여권 유효기간 확인했냐? 공항 가기 전에 사진 찍어서 보내놔라',
  '동생: 야 내 충전기 니가 가져갔지?? 지금 당장 카톡 확인해!!',
  '엄마: 나비(고양이) 밥 줬어? 문 단속 잘하고 가방 무게 넘지 않게 싸라',
];

const DELIVERY_MESSAGES: string[] = [
  '주문하신 [고양이 츄르 100개입] 상품이 문 앞에 도착했습니다.',
  '새벽배송 완료: 주문하신 [기내용 목베개 & 안대 세트]를 문 앞에 놓아두었습니다.',
  '로켓배송 도착! [해외여행용 만능 멀티 어댑터]가 현관문 앞에 배송 완료되었습니다.',
  '택배 도착 안내: 주문하신 [20000mAh 초고속 보조배터리]가 택배함에 보관되었습니다.',
  '배송 완료: [고양이 캣닙 낚시대 5종 세트] 상품이 문 앞에 도착했습니다. (사진 확인)',
  '고객님, 주문하신 [캐리어 압축 파우치 8종 세트] 배송이 완료되었습니다.',
  '당일배송 완료! [투명 여권 케이스 & 네임택]이 경비실에 안전하게 위탁되었습니다.',
  '해외직구 배송 완료: [면세 인기 립밤 & 핸드크림 세트]가 문 앞에 도착했습니다.',
];

const SYSTEM_NOTIFICATIONS: Omit<FakeNotification, 'id' | 'xPercent' | 'yPercent'>[] = [
  {
    title: 'Windows 업데이트',
    body: '중요한 보안 업데이트를 적용하려면 지금 다시 시작해야 합니다.',
    kind: 'system',
    dismissLabel: '나중에 하기',
  },
  {
    title: '배터리 부족 경고',
    body: '배터리가 3% 남았습니다. 지금 절전 모드로 전환하지 않으면 꺼질 수 있습니다.',
    kind: 'battery',
    dismissLabel: '확인 (닫기)',
  },
  {
    title: '[특가 광고] 인천공항 면세점',
    body: '출국 전 마지막 찬스! 인기 위스키 & 향수 최대 70% 타임세일 마감 10초 전!',
    kind: 'ad',
    dismissLabel: '오늘 그만 보기',
  },
  {
    title: 'Wi-Fi 연결 불안정',
    body: '현재 네트워크 응답 속도가 느립니다. 다시 연결을 시도할까요?',
    kind: 'wifi',
    dismissLabel: '무시하고 계속',
  },
];

export const ArcadeDisturbanceOverlay: React.FC<ArcadeDisturbanceOverlayProps> = ({
  level,
  isActive,
}) => {
  const [cats, setCats] = useState<CatObstacle[]>([]);
  const [notifState, setNotifState] = useState<{
    active: FakeNotification[];
    usedKakaoMessages: string[];
    usedDeliveryMessages: string[];
  }>({ active: [], usedKakaoMessages: [], usedDeliveryMessages: [] });

  const lastFrameRef = useRef<number>(performance.now());
  const prevNotifCountRef = useRef<number>(0);
  const lastCatPoseRef = useRef<CatPose | null>(null);

  // Play popup sound only when a new notification is actually added
  useEffect(() => {
    if (notifState.active.length > prevNotifCountRef.current) {
      sound.playPopup();
    }
    prevNotifCountRef.current = notifState.active.length;
  }, [notifState.active.length]);

  // Preload real cat photographs & clear when inactive or below Lv.4
  useEffect(() => {
    if (level >= 4) {
      preloadRealCats();
    }
    if (!isActive || level < 4) {
      setCats([]);
      setNotifState({ active: [], usedKakaoMessages: [], usedDeliveryMessages: [] });
      prevNotifCountRef.current = 0;
      lastCatPoseRef.current = null;
    }
  }, [isActive, level]);

  const spawnCat = useCallback(() => {
    setCats((prev) => {
      const activeCats = prev.filter((c) => !c.isScurrying && !c.isDucking);
      const maxCats = level === 5 ? 2 : 1;
      if (activeCats.length >= maxCats) return prev;

      sound.playMeow();

      const activeModes = new Set(activeCats.map((c) => c.mode));
      const allModes: CatObstacle['mode'][] = ['walker', 'peeker', 'side-peeker', 'lounger'];
      const preferredModes = allModes.filter((m) => !activeModes.has(m));
      const modePool = preferredModes.length > 0 ? preferredModes : allModes;
      const mode = modePool[Math.floor(Math.random() * modePool.length)];

      // Pick a pose that fits the behavior while avoiding immediate repeats
      const pickPose = (pool: CatPose[]): CatPose => {
        const activePoses = new Set(activeCats.map((c) => c.pose));
        const fresh = pool.filter((p) => !activePoses.has(p) && p !== lastCatPoseRef.current);
        const candidates = fresh.length > 0 ? fresh : pool;
        return candidates[Math.floor(Math.random() * candidates.length)];
      };

      const direction: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
      const clicksLeft = level === 5 ? 3 : 2;
      let pose: CatPose = 'walker';
      let sideEdge: 'left' | 'right' | undefined;
      let flipX = false;
      let xPercent = 50;
      let yPercent = 55;

      if (mode === 'walker') {
        pose = 'walker';
        // Walker photo faces left by default, so flip horizontally when walking left-to-right
        flipX = direction === 1;
        xPercent = direction === 1 ? -32 : 132;
        yPercent = 40 + Math.random() * 26;
      } else if (mode === 'peeker') {
        pose = pickPose(PEEK_POSES);
        xPercent = 28 + Math.random() * 44;
        yPercent = 100;
      } else if (mode === 'side-peeker') {
        pose = pickPose(PEEK_POSES);
        sideEdge = Math.random() > 0.5 ? 'left' : 'right';
        yPercent = 34 + Math.random() * 34;
      } else {
        pose = pickPose(LOUNGE_POSES);
        flipX = Math.random() > 0.5;
        xPercent = 30 + Math.random() * 40;
        yPercent = 44 + Math.random() * 26;
      }

      lastCatPoseRef.current = pose;

      const newCat: CatObstacle = {
        id: Date.now() + Math.random(),
        uid: `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        mode,
        pose,
        sideEdge,
        flipX,
        xPercent,
        yPercent,
        direction,
        speedPerSec: level === 5 ? 24 : 18,
        pauseAtPercent: 38 + Math.random() * 24,
        pauseRemainingMs: level === 5 ? 3400 : 2800,
        isWalking: mode === 'walker',
        isScurrying: false,
        isDucking: false,
        isStartled: false,
        clicksLeft,
      };
      return [...prev, newCat];
    });
  }, [level]);

  // Compute safe [minX%, maxX%] and [minY%, maxY%] so close buttons stay <= 90% from screen center
  const getSafeNotifBounds = useCallback(() => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const cardW = vw >= 640 ? 320 : 288;
    const cardH = 168;

    // 90% around screen center => [5%..95%] of half-axes, plus stricter <= 90% right/bottom guard
    const minCenterX = Math.max(vw * 0.05 + cardW / 2, vw * 0.10 - cardW / 2 + 32);
    const maxCenterX = Math.max(minCenterX, Math.min(vw * 0.95 - cardW / 2, vw * 0.90 - cardW / 2 + 8));

    const minCenterY = Math.max(88 + cardH / 2, vh * 0.08 + cardH / 2);
    const maxCenterY = Math.max(minCenterY, Math.min(vh - 88 - cardH / 2, vh * 0.90 - cardH / 2));

    return {
      minX: (minCenterX / vw) * 100,
      maxX: (maxCenterX / vw) * 100,
      minY: (minCenterY / vh) * 100,
      maxY: (maxCenterY / vh) * 100,
    };
  }, []);

  const spawnNotification = useCallback(() => {
    setNotifState((prev) => {
      const maxNotifs = level === 5 ? 3 : 2;
      if (prev.active.length >= maxNotifs) return prev;

      const usedKakaoSet = new Set(prev.usedKakaoMessages);
      const remainingKakao = KAKAO_MESSAGES.filter((msg) => !usedKakaoSet.has(msg));

      const usedDeliverySet = new Set(prev.usedDeliveryMessages);
      const remainingDelivery = DELIVERY_MESSAGES.filter((msg) => !usedDeliverySet.has(msg));

      // Pick KakaoTalk (unique per run), Delivery (unique per run), or System notification (duplicates allowed)
      const weightedPools: { type: 'kakao' | 'delivery' | 'system'; weight: number }[] = [
        { type: 'system', weight: 40 },
      ];
      if (remainingKakao.length > 0) weightedPools.push({ type: 'kakao', weight: 35 });
      if (remainingDelivery.length > 0) weightedPools.push({ type: 'delivery', weight: 25 });

      const totalWeight = weightedPools.reduce((sum, item) => sum + item.weight, 0);
      let pickCursor = Math.random() * totalWeight;
      let category: 'kakao' | 'delivery' | 'system' = 'system';
      for (const pool of weightedPools) {
        pickCursor -= pool.weight;
        if (pickCursor <= 0) {
          category = pool.type;
          break;
        }
      }

      let template: Omit<FakeNotification, 'id' | 'xPercent' | 'yPercent'>;
      let nextUsedKakao = prev.usedKakaoMessages;
      let nextUsedDelivery = prev.usedDeliveryMessages;

      if (category === 'kakao') {
        const chosenBody = remainingKakao[Math.floor(Math.random() * remainingKakao.length)];
        template = {
          title: '카카오톡 알림',
          body: chosenBody,
          kind: 'message',
          dismissLabel: '읽음 처리',
        };
        nextUsedKakao = [...prev.usedKakaoMessages, chosenBody];
      } else if (category === 'delivery') {
        const chosenBody = remainingDelivery[Math.floor(Math.random() * remainingDelivery.length)];
        template = {
          title: '택배 배송 완료 알림',
          body: chosenBody,
          kind: 'delivery',
          dismissLabel: '닫기',
        };
        nextUsedDelivery = [...prev.usedDeliveryMessages, chosenBody];
      } else {
        template = SYSTEM_NOTIFICATIONS[Math.floor(Math.random() * SYSTEM_NOTIFICATIONS.length)];
      }

      const { minX, maxX, minY, maxY } = getSafeNotifBounds();
      const randomX = () => minX + Math.random() * Math.max(0, maxX - minX);
      const randomY = () => minY + Math.random() * Math.max(0, maxY - minY);

      // Pick a position inside safe bounds that avoids overlapping existing notifications
      let bestX = randomX();
      let bestY = randomY();
      if (prev.active.length > 0) {
        let bestMinDist = -1;
        for (let attempt = 0; attempt < 12; attempt++) {
          const cx = randomX();
          const cy = randomY();
          const minDist = Math.min(
            ...prev.active.map((n) => Math.hypot(n.xPercent - cx, n.yPercent - cy))
          );
          if (minDist > bestMinDist) {
            bestMinDist = minDist;
            bestX = cx;
            bestY = cy;
          }
        }
      }

      const newNotif: FakeNotification = {
        ...template,
        id: Date.now() + Math.random(),
        xPercent: bestX,
        yPercent: bestY,
      };
      return {
        active: [...prev.active, newNotif],
        usedKakaoMessages: nextUsedKakao,
        usedDeliveryMessages: nextUsedDelivery,
      };
    });
  }, [level, getSafeNotifBounds]);

  // Smooth real-time movement loop for walking cats
  useEffect(() => {
    if (!isActive || level < 4) return;

    let rafId: number;
    lastFrameRef.current = performance.now();

    const tick = (now: number) => {
      const dtSec = Math.min(0.1, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      setCats((prev) => {
        if (prev.length === 0) return prev;

        let changed = false;
        const nextCats: CatObstacle[] = [];

        for (const cat of prev) {
          if (cat.mode !== 'walker') {
            nextCats.push(cat);
            continue;
          }

          // Walker cat movement physics
          changed = true;
          let { xPercent, pauseRemainingMs, isWalking, isScurrying } = cat;

          if (isScurrying) {
            xPercent += cat.direction * 72 * dtSec;
            isWalking = true;
          } else if (pauseRemainingMs > 0 && ((cat.direction === 1 && xPercent >= cat.pauseAtPercent) || (cat.direction === -1 && xPercent <= cat.pauseAtPercent))) {
            // Pause mid-screen right in front of the user's seats/buttons
            isWalking = false;
            pauseRemainingMs = Math.max(0, pauseRemainingMs - dtSec * 1000);
          } else {
            isWalking = true;
            xPercent += cat.direction * cat.speedPerSec * dtSec;
          }

          // Remove once completely off-screen
          if ((cat.direction === 1 && xPercent > 142) || (cat.direction === -1 && xPercent < -42)) {
            continue;
          }

          nextCats.push({
            ...cat,
            xPercent,
            pauseRemainingMs,
            isWalking,
            isScurrying,
          });
        }

        return changed ? nextCats : prev;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActive, level]);

  // Spawner intervals for Lv.4 and Lv.5 (Lv.4 frequency reduced by 20%: interval / 0.8)
  useEffect(() => {
    if (!isActive || level < 4) return;

    const initialTimer = setTimeout(() => {
      spawnCat();
    }, level === 5 ? 1100 : 2250);

    const catInterval = setInterval(() => {
      spawnCat();
    }, level === 5 ? 4200 : 7750);

    const notifInterval = setInterval(() => {
      spawnNotification();
    }, level === 5 ? 2900 : 5750);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(catInterval);
      clearInterval(notifInterval);
    };
  }, [isActive, level, spawnCat, spawnNotification]);



  const handleCatClick = (catId: number) => {
    setCats((prev) =>
      prev.map((c) => {
        if (c.id !== catId || c.isScurrying || c.isDucking) return c;
        const nextClicks = c.clicksLeft - 1;

        if (nextClicks <= 0) {
          sound.playShoo();
          if (c.mode === 'walker') {
            return { ...c, clicksLeft: 0, isScurrying: true, isStartled: true, isWalking: true };
          }
          // Peeker slides down off the bottom edge
          setTimeout(() => {
            setCats((curr) => curr.filter((item) => item.id !== catId));
          }, 260);
          return { ...c, clicksLeft: 0, isDucking: true, isStartled: true };
        }

        sound.playMeow();
        return { ...c, clicksLeft: nextClicks, isStartled: true };
      })
    );

    // Clear startled look shortly after tap
    setTimeout(() => {
      setCats((prev) =>
        prev.map((c) => (c.id === catId && !c.isScurrying ? { ...c, isStartled: false } : c))
      );
    }, 320);
  };

  const handleDismissNotif = (notifId: number) => {
    sound.playShoo();
    setNotifState((prev) => ({
      ...prev,
      active: prev.active.filter((n) => n.id !== notifId),
    }));
  };

  if (!isActive || level < 4) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
      {/* Realistic Same-Breed Ginger Tabby Cats in Varied Poses */}
      {cats.map((cat) => {
        if (cat.mode === 'peeker') {
          return (
            <div
              key={cat.id}
              style={{
                left: `${cat.xPercent}%`,
                bottom: '-8px',
                transform: cat.isDucking
                  ? 'translate(-50%, 105%)'
                  : 'translate(-50%, 0)',
                transition: 'transform 260ms cubic-bezier(0.4, 0, 1, 1)',
              }}
              className="absolute pointer-events-auto select-none"
            >
              <button
                type="button"
                onClick={() => handleCatClick(cat.id)}
                className="group relative flex flex-col items-center cursor-pointer focus:outline-hidden animate-cat-rise"
                title="클릭해서 고양이를 비켜주세요"
              >
                <div
                  className={`${
                    level === 5
                      ? 'w-[95vw] max-w-[990px] h-[56vh] sm:h-[66vh] min-h-[280px] sm:min-h-[420px]'
                      : 'w-[88vw] max-w-[900px] h-[50vh] sm:h-[58vh] min-h-[240px] sm:min-h-[360px]'
                  }`}
                >
                  <RealisticCatSprite
                    pose={cat.pose}
                    isStartled={cat.isStartled}
                    alignBottom
                  />
                </div>

                {cat.clicksLeft > 0 && (
                  <span className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-xs text-white text-[11px] font-semibold tracking-tight opacity-85 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                    {cat.pose === 'peek-blep'
                      ? `메롱 고양이 쓰다듬어 비키기 (${cat.clicksLeft}회)`
                      : `고양이 쓰다듬어 비키기 (${cat.clicksLeft}회)`}
                  </span>
                )}
              </button>
            </div>
          );
        }

        if (cat.mode === 'side-peeker') {
          const isLeft = cat.sideEdge === 'left';
          const rotDeg = isLeft ? 90 : -90;
          const hiddenX = isLeft ? '-110%' : '110%';

          return (
            <div
              key={cat.id}
              style={{
                ...(isLeft ? { left: '-8px' } : { right: '-8px' }),
                top: `${cat.yPercent}%`,
                transform: cat.isDucking
                  ? `translate(${hiddenX}, -50%)`
                  : 'translate(0, -50%)',
                transition: 'transform 260ms cubic-bezier(0.4, 0, 1, 1)',
              }}
              className="absolute pointer-events-auto select-none"
            >
              <button
                type="button"
                onClick={() => handleCatClick(cat.id)}
                className="group relative flex items-center justify-center cursor-pointer focus:outline-hidden animate-cat-pop"
                title="클릭해서 고양이를 비켜주세요"
              >
                <div
                  style={{ transform: `rotate(${rotDeg}deg)` }}
                  className={`${
                    level === 5
                      ? 'w-[42vh] h-[42vh] sm:w-[56vh] sm:h-[56vh] max-w-[60vw] max-h-[60vw] min-w-[200px] min-h-[200px] sm:min-w-[290px] sm:min-h-[290px]'
                      : 'w-[36vh] h-[36vh] sm:w-[48vh] sm:h-[48vh] max-w-[54vw] max-h-[54vw] min-w-[180px] min-h-[180px] sm:min-w-[250px] sm:min-h-[250px]'
                  }`}
                >
                  <RealisticCatSprite
                    pose={cat.pose}
                    isStartled={cat.isStartled}
                    alignBottom
                  />
                </div>

                {cat.clicksLeft > 0 && (
                  <span
                    className={`absolute bottom-4 ${
                      isLeft ? 'left-4' : 'right-4'
                    } px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-xs text-white text-[11px] font-semibold tracking-tight opacity-85 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md`}
                  >
                    빼꼼 고양이 비키기 ({cat.clicksLeft}회)
                  </span>
                )}
              </button>
            </div>
          );
        }

        if (cat.mode === 'lounger') {
          return (
            <div
              key={cat.id}
              style={{
                left: `${cat.xPercent}%`,
                top: `${cat.yPercent}%`,
                transform: cat.isDucking
                  ? 'translate(-50%, -25%) scale(0.55)'
                  : 'translate(-50%, -50%) scale(1)',
                opacity: cat.isDucking ? 0 : 1,
                transition: 'transform 250ms cubic-bezier(0.4, 0, 1, 1), opacity 220ms ease-out',
              }}
              className="absolute pointer-events-auto select-none"
            >
              <button
                type="button"
                onClick={() => handleCatClick(cat.id)}
                className="group relative flex flex-col items-center cursor-pointer focus:outline-hidden animate-cat-pop"
                title="클릭해서 고양이를 비켜주세요"
              >
                <div
                  className={`${
                    level === 5
                      ? 'w-[84vw] max-w-[880px] h-[46vh] sm:h-[58vh] min-h-[220px] sm:min-h-[340px]'
                      : 'w-[76vw] max-w-[780px] h-[40vh] sm:h-[52vh] min-h-[200px] sm:min-h-[300px]'
                  }`}
                >
                  <RealisticCatSprite
                    pose={cat.pose}
                    isStartled={cat.isStartled}
                    flipX={cat.flipX}
                  />
                </div>

                {cat.clicksLeft > 0 && (
                  <span className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-xs text-white text-[11px] font-semibold tracking-tight opacity-85 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                    {cat.pose === 'loaf'
                      ? `식빵 굽는 고양이 쓰다듬기 (${cat.clicksLeft}회)`
                      : `앞발 장난 고양이 토닥이기 (${cat.clicksLeft}회)`}
                  </span>
                )}
              </button>
            </div>
          );
        }

        // Walker cat strolling across the monitor
        return (
          <div
            key={cat.id}
            style={{
              left: `${cat.xPercent}%`,
              top: `${cat.yPercent}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute pointer-events-auto select-none"
          >
            <button
              type="button"
              onClick={() => handleCatClick(cat.id)}
              className="group relative cursor-pointer focus:outline-hidden"
              title="클릭해서 고양이를 비켜주세요"
            >
              <div
                className={`${
                  level === 5
                    ? 'w-[88vw] max-w-[1040px] h-[46vh] sm:h-[62vh] min-h-[220px] sm:min-h-[350px]'
                    : 'w-[80vw] max-w-[920px] h-[40vh] sm:h-[55vh] min-h-[200px] sm:min-h-[300px]'
                }`}
              >
                <RealisticCatSprite
                  pose="walker"
                  isStartled={cat.isStartled}
                  isWalking={cat.isWalking}
                  flipX={cat.flipX}
                />
              </div>

              {!cat.isScurrying && cat.clicksLeft > 0 && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-slate-900/75 backdrop-blur-xs text-white text-[10px] font-semibold opacity-80 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-sm">
                  클릭해서 쫓아내기 ({cat.clicksLeft})
                </span>
              )}
            </button>
          </div>
        );
      })}

      {/* Fake OS / Messenger / Ad Notifications (rendered above cats so close buttons are always clickable) */}
      {notifState.active.map((notif) => {
        const { minX, maxX, minY, maxY } = getSafeNotifBounds();
        const clampedX = Math.min(maxX, Math.max(minX, notif.xPercent));
        const clampedY = Math.min(maxY, Math.max(minY, notif.yPercent));

        return (
          <div
            key={notif.id}
            style={{
              left: `${clampedX}%`,
              top: `${clampedY}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute z-20 pointer-events-auto w-72 sm:w-80 bg-white rounded-xl shadow-2xl border-2 border-slate-300 overflow-hidden animate-cat-pop"
          >
          {/* Notification Titlebar */}
          <div
            className={`px-3.5 py-2 flex items-center justify-between text-xs font-bold ${
              notif.kind === 'battery'
                ? 'bg-red-600 text-white'
                : notif.kind === 'message'
                ? 'bg-amber-300 text-slate-900'
                : notif.kind === 'ad'
                ? 'bg-indigo-600 text-white'
                : notif.kind === 'wifi'
                ? 'bg-orange-500 text-white'
                : 'bg-slate-800 text-white'
            }`}
          >
            <div className="flex items-center gap-2">
              {notif.kind === 'battery' && <BatteryWarning className="w-4 h-4" />}
              {notif.kind === 'message' && <MessageSquare className="w-4 h-4" />}
              {notif.kind === 'system' && <RefreshCw className="w-4 h-4" />}
              {notif.kind === 'ad' && <ShoppingBag className="w-4 h-4" />}
              {notif.kind === 'delivery' && <Package className="w-4 h-4" />}
              {notif.kind === 'wifi' && <WifiOff className="w-4 h-4" />}
              {!['battery', 'message', 'system', 'ad', 'delivery', 'wifi'].includes(notif.kind) && (
                <Bell className="w-4 h-4" />
              )}
              <span>{notif.title}</span>
            </div>

            <button
              type="button"
              onClick={() => handleDismissNotif(notif.id)}
              className="p-0.5 rounded hover:bg-black/15 transition-colors cursor-pointer"
              aria-label="알림 닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Notification Body */}
          <div className="p-3.5 space-y-3 bg-white">
            <p className="text-xs text-slate-700 font-medium leading-relaxed">{notif.body}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDismissNotif(notif.id)}
                className="px-3 py-1.5 text-[11px] font-bold bg-slate-900 hover:bg-slate-700 text-white rounded-lg transition-colors cursor-pointer"
              >
                {notif.dismissLabel} ✕
              </button>
            </div>
          </div>
        </div>
        );
      })}
    </div>
  );
};
