// ページ側で共通に使う DOM 取得ヘルパー（見つからないときは例外）
export const getElement = <TElement extends Element = HTMLElement>(selector: string): TElement => {
  const element = document.querySelector<TElement>(selector);
  if (!element) {
    throw new Error(`要素が見つかりません: ${selector}`);
  }
  return element;
};
