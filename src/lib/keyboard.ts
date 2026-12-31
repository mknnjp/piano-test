import { NOTES, WHITE_SEMI, BLACK_KEYS } from './notes.js';
import { fullName } from './pitch.js';

export interface KeyboardView {
  keyBySemi: Record<number, HTMLButtonElement>;
  setBlackKeys: (enabled: boolean, key: number) => void;
}

// 白鍵・黒鍵ボタンを生成し、黒鍵の有効/無効と♯♭ラベルを管理する。
export const createKeyboard = (container: HTMLElement, onAnswer: (semi: number) => void): KeyboardView => {
  const keyBySemi: Record<number, HTMLButtonElement> = {};
  NOTES.forEach((noteDef, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'key';
    button.textContent = noteDef.name;
    button.setAttribute('aria-label', fullName(i));
    button.addEventListener('click', () => onAnswer(WHITE_SEMI[i]));
    container.appendChild(button);
    keyBySemi[WHITE_SEMI[i]] = button;
  });
  for (const blackKey of BLACK_KEYS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'black';
    button.style.left = `calc(100% * ${blackKey.after} / 8)`;
    button.addEventListener('click', () => onAnswer(blackKey.semi));
    container.appendChild(button);
    keyBySemi[blackKey.semi] = button;
  }

  // 黒鍵：♯と♭モードのときだけ答えに使う。名前は調号に合わせて♯か♭で表示
  const setBlackKeys = (enabled: boolean, key: number): void => {
    for (const blackKey of BLACK_KEYS) {
      const button = keyBySemi[blackKey.semi];
      button.disabled = !enabled;
      button.tabIndex = enabled ? 0 : -1;
      button.toggleAttribute('aria-hidden', !enabled);
      button.replaceChildren();
      if (!enabled) {
        button.removeAttribute('aria-label');
        continue;
      }
      const [base, sym] = key < 0 ? blackKey.flat : blackKey.sharp;
      const baseSpan = document.createElement('span');
      baseSpan.textContent = base;
      const symSpan = document.createElement('span');
      symSpan.className = 'sym';
      symSpan.textContent = sym;
      button.append(baseSpan, symSpan);
      button.setAttribute('aria-label', base + sym);
    }
  };

  return { keyBySemi, setBlackKeys };
};
