/**
 * Fast client-side green-screen removal (border flood-fill + edge feathering + green despill)
 * so real DSLR cat photographs float seamlessly over the UI without green boxes or halos.
 * Note: Border flood-fill ensures enclosed green/amber cat eyes are never keyed out.
 */

const processedCache = new Map<string, string>();
const inFlightCache = new Map<string, Promise<string>>();

export function processCatChromaKey(srcUrl: string): Promise<string> {
  const cached = processedCache.get(srcUrl);
  if (cached) return Promise.resolve(cached);

  const pending = inFlightCache.get(srcUrl);
  if (pending) return pending;

  const promise = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        // Cap processing size for ultra-fast load (<30ms) while preserving crisp retina detail
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(srcUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const totalPixels = w * h;

        // 1. Border Flood-Fill (BFS) to identify connected green studio background
        const isBg = new Uint8Array(totalPixels);
        const visited = new Uint8Array(totalPixels);
        const queue = new Int32Array(totalPixels);
        let qHead = 0;
        let qTail = 0;

        const isGreenBg = (idx: number): boolean => {
          const i = idx * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const maxRB = r > b ? r : b;
          const greenness = g - maxRB;
          // Handles bright studio green as well as softer floor shadow green under paws
          return greenness > 20 && g > 48 && g > r * 1.18 && g > b * 1.15;
        };

        const enqueue = (idx: number) => {
          if (visited[idx]) return;
          visited[idx] = 1;
          if (isGreenBg(idx)) {
            isBg[idx] = 1;
            queue[qTail++] = idx;
          }
        };

        // Seed all 4 edges
        for (let x = 0; x < w; x++) {
          enqueue(x);
          enqueue((h - 1) * w + x);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueue(y * w);
          enqueue(y * w + (w - 1));
        }

        while (qHead < qTail) {
          const curr = queue[qHead++];
          const cx = curr % w;
          const cy = (curr - cx) / w;

          if (cx > 0) enqueue(curr - 1);
          if (cx < w - 1) enqueue(curr + 1);
          if (cy > 0) enqueue(curr - w);
          if (cy < h - 1) enqueue(curr + w);
        }

        // 2. Find fringe pixels (within 3px of keyed background) for smooth fur matting & despill
        const distToBg = new Uint8Array(totalPixels);
        distToBg.fill(255);
        for (let i = 0; i < totalPixels; i++) {
          if (isBg[i]) {
            distToBg[i] = 0;
          }
        }

        for (let pass = 1; pass <= 3; pass++) {
          for (let y = 1; y < h - 1; y++) {
            const row = y * w;
            for (let x = 1; x < w - 1; x++) {
              const idx = row + x;
              if (distToBg[idx] <= pass - 1) continue;
              if (
                distToBg[idx - 1] === pass - 1 ||
                distToBg[idx + 1] === pass - 1 ||
                distToBg[idx - w] === pass - 1 ||
                distToBg[idx + w] === pass - 1
              ) {
                distToBg[idx] = pass;
              }
            }
          }
        }

        // 3. Apply transparency + green spill suppression on fur edges
        for (let idx = 0; idx < totalPixels; idx++) {
          const i = idx * 4;
          if (isBg[idx]) {
            data[i + 3] = 0;
            continue;
          }

          const d = distToBg[idx];
          if (d <= 3) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const maxRB = r > b ? r : b;
            const greenness = g - maxRB;

            // Soft alpha ramp for stray green-tinted edge pixels
            if (greenness > 6) {
              const fade = Math.max(0, Math.min(1, 1 - (greenness - 6) / 28));
              data[i + 3] = Math.round(255 * (d === 1 ? fade * 0.72 : fade * 0.92));
            }

            // Despill green bounce light on edge fur & whiskers
            if (g > maxRB) {
              const neutral = Math.round(maxRB * 0.75 + ((r + b) * 0.5) * 0.25);
              data[i + 1] = Math.min(g, neutral + 4);
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);

        // Trim transparent outer margins so sizing & hitboxes match the cat tightly!
        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;
        for (let y = 0; y < h; y++) {
          const row = y * w;
          for (let x = 0; x < w; x++) {
            if (data[(row + x) * 4 + 3] > 24) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX > minX && maxY > minY) {
          const pad = 4;
          const sx = Math.max(0, minX - pad);
          const sy = Math.max(0, minY - pad);
          const sw = Math.min(w - sx, maxX - minX + pad * 2);
          const sh = Math.min(h - sy, maxY - minY + pad * 2);

          const trimmed = document.createElement('canvas');
          trimmed.width = sw;
          trimmed.height = sh;
          const tCtx = trimmed.getContext('2d');
          if (tCtx) {
            tCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
            const resultUrl = trimmed.toDataURL('image/png');
            processedCache.set(srcUrl, resultUrl);
            resolve(resultUrl);
            return;
          }
        }

        const fallbackUrl = canvas.toDataURL('image/png');
        processedCache.set(srcUrl, fallbackUrl);
        resolve(fallbackUrl);
      } catch {
        resolve(srcUrl);
      }
    };
    img.onerror = () => resolve(srcUrl);
    img.src = srcUrl;
  });

  inFlightCache.set(srcUrl, promise);
  return promise;
}
