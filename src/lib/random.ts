// 乱数に差し替えられる共通ユーティリティ（テストでは固定値を渡す）
export type Rng = () => number;

export const rand = (max: number, rng: Rng = Math.random): number => {
  return Math.floor(rng() * max);
};

export const pick = <Item>(array: readonly Item[], rng: Rng = Math.random): Item => {
  return array[rand(array.length, rng)];
};

export const shuffle = <Item>(array: Item[], rng: Rng = Math.random): Item[] => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = rand(i + 1, rng);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};
