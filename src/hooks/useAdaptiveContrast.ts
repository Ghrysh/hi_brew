import { useEffect, useState, RefObject } from 'react';

function parseRgb(color: string): [number, number, number, number] | null {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!match) return null;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const a = match[4] !== undefined ? Number(match[4]) : 1;
  return [r, g, b, a];
}

function getLuminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

let sharedCanvas: HTMLCanvasElement | null = null;
function sampleImageLuminance(img: HTMLImageElement, clientX: number, clientY: number): number | null {
  try {
    if (!img.complete || img.naturalWidth === 0) return null;
    const rect = img.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    if (!sharedCanvas) {
      sharedCanvas = document.createElement('canvas');
      sharedCanvas.width = 1;
      sharedCanvas.height = 1;
    }
    const ctx = sharedCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    const relX = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 0.999);
    const relY = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 0.999);

    const style = window.getComputedStyle(img);
    let sx = Math.floor(relX * img.naturalWidth);
    let sy = Math.floor(relY * img.naturalHeight);

    if (style.objectFit === 'cover') {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = rect.width / rect.height;
      const posParts = (style.objectPosition || '50% 50%').split(' ');
      const posX = parseFloat(posParts[0]) / 100 || 0.5;
      const posY = parseFloat(posParts[1] ?? posParts[0]) / 100 || 0.5;

      if (imgRatio > boxRatio) {
        const visibleW = img.naturalHeight * boxRatio;
        const offsetX = (img.naturalWidth - visibleW) * posX;
        sx = Math.floor(offsetX + relX * visibleW);
      } else {
        const visibleH = img.naturalWidth / boxRatio;
        const offsetY = (img.naturalHeight - visibleH) * posY;
        sy = Math.floor(offsetY + relY * visibleH);
      }
    }

    sx = Math.min(Math.max(sx, 0), img.naturalWidth - 1);
    sy = Math.min(Math.max(sy, 0), img.naturalHeight - 1);

    ctx.drawImage(img, sx, sy, 1, 1, 0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    if (a < 80) return null;
    return getLuminance(r, g, b);
  } catch {
    return null;
  }
}

function samplePointLuminance(el: HTMLElement, x: number, y: number): number {
  const stack = document.elementsFromPoint(x, y);
  for (const node of stack) {
    if (el === node || el.contains(node)) continue;

    if (node instanceof HTMLImageElement) {
      const imgLum = sampleImageLuminance(node, x, y);
      if (imgLum !== null) return imgLum;
    }

    const style = window.getComputedStyle(node);
    const parsed = parseRgb(style.backgroundColor);
    if (parsed && parsed[3] > 0.25) {
      return getLuminance(parsed[0], parsed[1], parsed[2]);
    }
  }
  return 240; // default light cream
}

/**
 * Samples the actual background color (and images) behind a fixed/floating element
 * and returns `true` when the underlying surface is dark (so text/icons should be light).
 */
export function useAdaptiveContrast(
  ref: RefObject<HTMLElement | null>,
  enabled = true,
  watchKey?: unknown
): boolean {
  const [isOverDark, setIsOverDark] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setIsOverDark(false);
      return;
    }

    let rafId = 0;

    const checkContrast = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const y = Math.min(Math.max(rect.top + rect.height / 2, 1), window.innerHeight - 2);
      const x1 = Math.min(Math.max(rect.left + rect.width * 0.25, 1), window.innerWidth - 2);
      const x2 = Math.min(Math.max(rect.left + rect.width * 0.5, 1), window.innerWidth - 2);
      const x3 = Math.min(Math.max(rect.left + rect.width * 0.75, 1), window.innerWidth - 2);

      const avgLum =
        (samplePointLuminance(el, x1, y) +
          samplePointLuminance(el, x2, y) +
          samplePointLuminance(el, x3, y)) /
        3;

      setIsOverDark(avgLum < 145);
    };

    const scheduleCheck = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(checkContrast);
    };

    checkContrast();
    const timer = window.setTimeout(checkContrast, 120);
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
    };
  }, [ref, enabled, watchKey]);

  return isOverDark;
}
