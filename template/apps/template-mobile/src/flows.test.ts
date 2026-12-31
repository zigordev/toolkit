import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const folder = new URL('../maestro/flows/', import.meta.url);
const scheme: string = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8'))
  .expo.scheme;

function flowFiles(): string[] {
  return readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith('.yaml'))
    .sort();
}

function indentOf(line: string): number {
  return line.length - line.trimStart().length;
}

function commands(flow: string, name: string): string[] {
  const lines = flow.split('\n');
  return lines.flatMap((line, index) => {
    if (!new RegExp(`^\\s*- ${name}\\b`).test(line)) {
      return [];
    }
    const rest = lines.slice(index + 1);
    const end = rest.findIndex((next) => next.trim() !== '' && indentOf(next) <= indentOf(line));
    return [[line, ...(end === -1 ? rest : rest.slice(0, end))].join('\n')];
  });
}

function copiesTheApp(flow: string): string[] {
  const launches = commands(flow, 'launchApp').filter(
    (launch) => !/\n\s+permissions:\n/.test(`${launch}\n`)
  );
  const everything = [...commands(flow, 'launchApp'), ...commands(flow, 'setPermissions')].filter(
    (command) => /\n\s+all:/.test(command)
  );
  return [...launches, ...everything, ...commands(flow, 'clearState')];
}

function foreignLinks(flow: string, own: string): string[] {
  return commands(flow, 'openLink').filter(
    (link) => !link.split(/[\s'"]+/).some((word) => word.startsWith(`${own}://`))
  );
}

function singleAnswers(flow: string): string[] {
  return commands(flow, 'runFlow').filter(
    (step) =>
      /^\s*- runFlow:\n\s+when:\n(\s+platform: \S+\n)?\s+visible: \S/.test(step) &&
      /\n\s+- tapOn\b/.test(step)
  );
}

describe('copiesTheApp', () => {
  it('finds a launch without its permissions, which Maestro takes as all of them', () => {
    expect(copiesTheApp('- stopApp\n- launchApp\n- tapOn:\n    id: account\n')).toEqual([
      '- launchApp',
    ]);
    expect(copiesTheApp('- launchApp:\n    clearState: true\n- stopApp\n')).toEqual([
      '- launchApp:\n    clearState: true',
    ]);
  });

  it('finds a launch inside a runFlow, and a permission list that names all', () => {
    expect(
      copiesTheApp(
        '- runFlow:\n    commands:\n      - launchApp:\n          permissions:\n            all: allow\n'
      )
    ).toEqual(['      - launchApp:\n          permissions:\n            all: allow\n']);
    expect(copiesTheApp('- setPermissions:\n    permissions:\n      all: deny\n')).toEqual([
      '- setPermissions:\n    permissions:\n      all: deny\n',
    ]);
  });

  it('finds the clearState command, which resets all permissions', () => {
    expect(copiesTheApp('- clearState\n')).toEqual(['- clearState\n']);
  });

  it('accepts a launch that names its permissions', () => {
    expect(
      copiesTheApp(
        '- launchApp:\n    clearState: true\n    permissions:\n      notifications: allow\n- stopApp\n'
      )
    ).toEqual([]);
  });
});

describe('foreignLinks', () => {
  it("finds a link that does not open the app's own scheme", () => {
    expect(foreignLinks('- openLink: other://parts?mode=light\n', 'shop')).toEqual([
      '- openLink: other://parts?mode=light\n',
    ]);
    expect(foreignLinks('- openLink:\n    link: https://example.com\n', 'shop')).toEqual([
      '- openLink:\n    link: https://example.com\n',
    ]);
    expect(foreignLinks('- openLink: workshop://parts\n', 'shop')).toEqual([
      '- openLink: workshop://parts\n',
    ]);
  });

  it("accepts a link to the app's own scheme, written plain or quoted", () => {
    expect(foreignLinks('- openLink: shop://parts?mode=dark\n', 'shop')).toEqual([]);
    expect(foreignLinks('- openLink:\n    link: "shop://parts"\n', 'shop')).toEqual([]);
  });
});

describe('singleAnswers', () => {
  it('finds a question of the phone that a flow answers with one press', () => {
    const answer =
      '      - runFlow:\n          when:\n            visible: Allow .*\n          commands:\n            - tapOn: Allow\n';
    const answerOnTheIphone =
      '- runFlow:\n    when:\n      platform: iOS\n      visible: Allow .*\n    commands:\n      - tapOn:\n          text: Allow\n';

    expect(
      singleAnswers(`- runFlow:\n    when:\n      platform: iOS\n    commands:\n${answer}`)
    ).toEqual([answer]);
    expect(singleAnswers(answerOnTheIphone)).toEqual([answerOnTheIphone]);
  });

  it('accepts a press on a part of the app, which has an id, and an answer through steps/answer-ios.yaml', () => {
    expect(
      singleAnswers(
        '- runFlow:\n    when:\n      visible:\n        id: sign-out\n    commands:\n      - tapOn:\n          id: sign-out\n'
      )
    ).toEqual([]);
    expect(
      singleAnswers(
        '- runFlow:\n    file: answer-ios.yaml\n    env:\n      QUESTION: Allow .*\n      ANSWER: Allow\n'
      )
    ).toEqual([]);
  });
});

describe('the screen test flows', () => {
  it('are found', () => {
    expect(flowFiles()).toContain('steps/start-clean.yaml');
  });

  it.each(flowFiles())(
    '%s names the permissions of every launch, so Maestro never copies the whole app off the phone',
    (name) => {
      expect(copiesTheApp(readFileSync(new URL(name, folder), 'utf8'))).toEqual([]);
    }
  );

  it.each(flowFiles())(
    "%s opens links in the app's own scheme from app.json, so a renamed copy still reaches its screens",
    (name) => {
      expect(foreignLinks(readFileSync(new URL(name, folder), 'utf8'), scheme)).toEqual([]);
    }
  );

  it.each(flowFiles())(
    '%s answers no question of the phone with a single press, which the phone can lose',
    (name) => {
      expect(singleAnswers(readFileSync(new URL(name, folder), 'utf8'))).toEqual([]);
    }
  );

  it('press an answer again only when the question is still there after a minute, so a late press never lands on the next screen', () => {
    expect(readFileSync(new URL('steps/answer-ios.yaml', folder), 'utf8')).toContain(
      `    while:
      visible: \${QUESTION}
    commands:
      - tapOn: \${ANSWER}
      - extendedWaitUntil:
          notVisible: \${QUESTION}
          timeout: 60000
`
    );
  });
});
