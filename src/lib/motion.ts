let mediaQuery: MediaQueryList | undefined;

// モジュール読み込み時に matchMedia を呼ばない（Node テスト対策）。
// 初回利用時に遅延取得し、その後は同じ MediaQueryList の .matches を読む。
export const prefersReducedMotion = (): boolean => {
  if (typeof matchMedia === 'undefined') return false;
  mediaQuery ??= matchMedia('(prefers-reduced-motion: reduce)');
  return mediaQuery.matches;
};
