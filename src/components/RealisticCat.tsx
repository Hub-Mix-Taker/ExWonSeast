import React, { useEffect, useState } from 'react';
import peekingCuriousImg from '../assets/images/cat_peeking_ginger_1794815802247.jpg';
import peekingBlepImg from '../assets/images/cat_ginger_blep_1795421830566.jpg';
import walkingGingerImg from '../assets/images/cat_ginger_walker_1795421830645.jpg';
import loafGingerImg from '../assets/images/cat_ginger_loaf_1795421830801.jpg';
import pawGingerImg from '../assets/images/cat_ginger_paw_1795421830899.jpg';
import { processCatChromaKey } from '../utils/chromaKey';

export type CatPose = 'peek-curious' | 'peek-blep' | 'walker' | 'loaf' | 'paw-bat';

interface CatArtProps {
  pose: CatPose;
  isStartled?: boolean;
  isWalking?: boolean;
  /** Default walker image faces left; flip horizontally when moving left-to-right */
  flipX?: boolean;
  /** Optional alignment inside container */
  alignBottom?: boolean;
}

const POSE_IMAGES: Record<CatPose, string> = {
  'peek-curious': peekingCuriousImg,
  'peek-blep': peekingBlepImg,
  walker: walkingGingerImg,
  loaf: loafGingerImg,
  'paw-bat': pawGingerImg,
};

export function preloadRealCats() {
  Object.values(POSE_IMAGES).forEach((url) => {
    void processCatChromaKey(url);
  });
}

function useKeyedCatImage(rawSrc: string): string | null {
  const [keyedSrc, setKeyedSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    processCatChromaKey(rawSrc).then((url) => {
      if (!cancelled) {
        setKeyedSrc(url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [rawSrc]);

  return keyedSrc;
}

/**
 * Renders a chroma-keyed real photograph of our signature ginger tabby cat
 * in one of several playful poses while preserving the exact same breed.
 */
export const RealisticCatSprite: React.FC<CatArtProps> = ({
  pose,
  isStartled = false,
  isWalking = false,
  flipX = false,
  alignBottom = false,
}) => {
  const keyedSrc = useKeyedCatImage(POSE_IMAGES[pose]);

  if (!keyedSrc) return null;

  const animClass =
    pose === 'walker'
      ? isWalking
        ? 'animate-cat-bob'
        : ''
      : 'animate-cat-breathe';

  const startleTransform = isStartled
    ? pose === 'walker'
      ? 'translateY(-14px) scale(1.05) rotate(-3deg)'
      : 'translateY(-10px) scale(1.04)'
    : undefined;

  return (
    <div
      className={`w-full h-full flex ${alignBottom ? 'items-end' : 'items-center'} justify-center ${animClass}`}
      style={{
        transform: startleTransform,
        transition: 'transform 130ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <img
        src={keyedSrc}
        alt="화면 앞을 방해하는 귀여운 치즈 태비 고양이"
        referrerPolicy="no-referrer"
        draggable={false}
        style={flipX ? { transform: 'scaleX(-1)' } : undefined}
        className={`max-w-full max-h-full w-auto h-full object-contain ${
          alignBottom ? 'object-bottom' : ''
        } select-none pointer-events-none drop-shadow-[0_22px_34px_rgba(15,23,42,0.52)]`}
      />
    </div>
  );
};
