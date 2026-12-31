export type SVGAttributes = Record<string, string | number>;

export const createSVGElement = <Tag extends keyof SVGElementTagNameMap>(
  tag: Tag,
  attributes: SVGAttributes = {},
): SVGElementTagNameMap[Tag] => {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, String(value));
  });
  return element;
};

// 親要素への append まで行う版（piano-test の SVG 生成で使用）
export const createSvg = <TTag extends keyof SVGElementTagNameMap>(
  tag: TTag,
  attrs: SVGAttributes = {},
  parent?: Element,
): SVGElementTagNameMap[TTag] => {
  const element = createSVGElement(tag, attrs);
  if (parent) parent.appendChild(element);
  return element;
};
