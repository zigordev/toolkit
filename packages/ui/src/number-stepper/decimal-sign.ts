export interface OtherSign {
  readonly sign: '.' | ',';
  readonly isForThousands: boolean;
}

export function otherSign(locale?: string, format?: Intl.NumberFormatOptions): OtherSign {
  const oneDecimal = { ...format, minimumFractionDigits: 1, maximumFractionDigits: 1 };
  const sign = new Intl.NumberFormat(locale, oneDecimal).format(0.1).includes(',') ? '.' : ',';
  const isForThousands = [undefined, format].some((shape) =>
    new Intl.NumberFormat(locale, shape).format(1_234_567).includes(sign)
  );
  return { sign, isForThousands };
}

export function countSigns(text: string, sign: string): number {
  return text.split(sign).length - 1;
}

function isAThousand(text: string, sign: string): boolean {
  return new RegExp(`^\\D*0*[1-9]\\d{0,2}([${sign}]\\d{2,3})*[${sign}]\\d{3}\\D*$`).test(text);
}

export function inPageSign(
  text: string,
  { sign, isForThousands }: OtherSign,
  signsFromPage: number
): string {
  const at = text.search(new RegExp(`[${sign}]\\d+\\D*$`));
  const isTyped = countSigns(text.slice(0, at + 1), sign) > signsFromPage;
  if (!isTyped || (isForThousands && isAThousand(text, sign))) return text;
  return text.slice(0, at) + (sign === ',' ? '.' : ',') + text.slice(at + 1);
}
