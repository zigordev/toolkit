const states = {
  'under a mouse': { held: /:hover/g, canHover: true },
  'under a finger': { held: /:hover|:active/g, canHover: false },
  'after a tap': { held: /:hover/g, canHover: false },
};

const mark = 'data-pointed-at';

function rulesIn(rules: CSSRuleList): CSSRule[] {
  return [...rules].flatMap((rule) =>
    rule instanceof CSSGroupingRule ? [rule, ...rulesIn(rule.cssRules)] : [rule]
  );
}

function finishTransitions() {
  for (const animation of document.getAnimations()) {
    if (animation instanceof CSSTransition) animation.finish();
  }
}

export function seenWhen<Look>(
  state: keyof typeof states,
  pointedAt: HTMLElement | HTMLElement[],
  look: () => Look
): Look {
  const { held, canHover } = states[state];
  const elements = [pointedAt].flat();
  const undo: (() => void)[] = [];
  for (const rule of [...document.styleSheets].flatMap((sheet) => rulesIn(sheet.cssRules))) {
    if (rule instanceof CSSMediaRule && rule.conditionText === '(hover: hover)') {
      const { mediaText } = rule.media;
      rule.media.mediaText = canHover ? 'all' : 'not all';
      undo.push(() => {
        rule.media.mediaText = mediaText;
      });
    } else if (rule instanceof CSSStyleRule) {
      const { selectorText } = rule;
      const selector = selectorText.replaceAll(held, `[${mark}]`);
      if (selector === selectorText) continue;
      rule.selectorText = selector;
      undo.push(() => {
        rule.selectorText = selectorText;
      });
    }
  }
  for (const element of elements) element.setAttribute(mark, '');
  try {
    finishTransitions();
    return look();
  } finally {
    for (const element of elements) element.removeAttribute(mark);
    for (const step of undo) step();
    finishTransitions();
  }
}

function luminance(colour: string): number {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('The canvas has no context');
  context.fillStyle = colour;
  context.fillRect(0, 0, 1, 1);
  const [red = 0, green = 0, blue = 0] = context.getImageData(0, 0, 1, 1).data;
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
}

export function contrast(first: string, second: string): number {
  const [lighter = 0, darker = 0] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}
