import type { Mode } from './notes.js';

// localStorage ラッパ（プライベートモード等での例外を握りつぶす）
export const store = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* ignore */
    }
  },
};

export interface BestKeyOptions {
  sharpOn: boolean;
  flatOn: boolean;
}

// 自己ベストは「記号 × 調号の組み合わせ」ごと（現行テンプレートを維持）
export const bestScoreKey = (mode: Mode, options: BestKeyOptions): string =>
  `onpu-best-${mode}${options.sharpOn ? '-sharp' : ''}${options.flatOn ? '-flat' : ''}`;

// 壊れた保存値（Number('abc') が NaN 等）を null 扱いにする。'' は現行どおり 0。
export const parseBestScore = (raw: string | null): number | null => {
  if (raw === null) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
};
