import type { Names } from './names.ts';

type Step = readonly [RegExp, (names: Names) => string];

const toolkitLink = /(https:\/\/github\.com\/zigordev\/toolkit\/[^\s)>"'`]*)/;

const steps: readonly Step[] = [
  [/\btemplate\/(?=(?:apps|packages)\/)/g, () => ''],
  [/\bpnpm --dir template (?:run )?/g, () => 'pnpm '],
  [/\btemplate_template\b/g, ({ name }) => `${name}_${name}`],
  [/Template(?=ApiClient\b)/g, ({ pascal }) => pascal],
  [/\bcom\.zigordev\.template\b/g, ({ bare }) => `com.zigordev.${bare}`],
  [
    /(?<!\bgrid-)\btemplate(?=:\/\/|-[a-z]|\.(?:localhost|zigordev\.com|greetings|phone_app|session_token|mode)\b)/g,
    ({ name }) => name,
  ],
  [/\btemplate_/g, ({ snake }) => `${snake}_`],
  [/\bTEMPLATE_/g, ({ upper }) => `${upper}_`],
  [/(?<=(['"]))template(?=\1)/g, ({ name }) => name],
  [/(?<!(?:requestId|deviceId)`, `|labels `)(?<=`)template(?=`)/g, ({ name }) => name],
  [/(?<=^name: )template$/gm, ({ name }) => name],
  [/(?<=\[(?:zigordev, )?)template(?=\])/g, ({ name }) => name],
  [/(?<=^ {2})template(?=: \{\}$)/gm, ({ name }) => name],
  [/(?<=\/)template(?=\/[A-Z$<])/g, ({ name }) => name],
  [/(?<=\bzigordev\/)template\b(?!-)/g, ({ name }) => name],
  [/(?<=\bcd )template\b/g, ({ name }) => name],
  [/(?<=\btarget: )template\b/g, ({ name }) => name],
  [/(?<=--path \/)template\b/g, ({ name }) => name],
  [/(?<=\bnames the product )template\b/g, ({ name }) => name],
  [/\bTemplate\b/g, ({ shown }) => shown],
];

const own =
  /\bgrid-template\b|\b(?:templateUrl|postgresTemplateUrl)\b|\btemplate: (?:'[a-z-]+'|message\.kind)|\b(?:tags|line)\.template\b|(?:(?:requestId|deviceId)`, |labels )`template`|`template on this Mac`/g;

export function renamed(text: string, names: Names): string {
  return text
    .split(toolkitLink)
    .map((part, index) =>
      index % 2 === 1
        ? part
        : steps.reduce((changed, [pattern, to]) => changed.replace(pattern, () => to(names)), part)
    )
    .join('');
}

export function leftOver(path: string, text: string): string[] {
  return text.split('\n').flatMap((line, index) => {
    const rest = line
      .split(toolkitLink)
      .filter((_, part) => part % 2 === 0)
      .join('')
      .replace(own, '');
    return /template/i.test(rest) ? [`${path}:${index + 1}: ${line.trim().slice(0, 160)}`] : [];
  });
}
