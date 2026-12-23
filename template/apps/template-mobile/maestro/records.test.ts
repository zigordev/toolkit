import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { type Flow, flowsIn, lostIn, outcomeOf, retryNotes, retryNotice } from './records.ts';

const signIn = 'Sign in, write a note, stay signed in after a restart, and sign out';
const parts = 'Photograph every part of the design system, in light and in dark';
const offline = "Command failed (host:transport:emulator-5554): device 'emulator-5554' not found";

function step(
  kind: string,
  status: string,
  number: number,
  metadata: Readonly<Record<string, unknown>> = {}
): unknown {
  return {
    command: { [kind]: { optional: false } },
    metadata: {
      status,
      timestamp: 1_798_023_690_165 + number * 1000,
      sequenceNumber: number,
      depth: 0,
      ...metadata,
    },
  };
}

const started = [
  step('defineVariablesCommand', 'COMPLETED', 0),
  step('applyConfigurationCommand', 'COMPLETED', 1),
  step('launchAppCommand', 'COMPLETED', 2),
];

describe('the outcome of a flow, from the record Maestro writes of its steps', () => {
  it('passes a flow whose steps all completed, warned or were skipped', () => {
    expect(
      outcomeOf([
        ...started,
        step('assertConditionCommand', 'WARNED', 3, {
          artifacts: [{ type: 'SCREENSHOT', path: 'screenshots/step-004-assertCondition.png' }],
        }),
        step('runFlowCommand', 'SKIPPED', 4),
      ])
    ).toBe('passed');
  });

  it('names the innermost step that was still running when the flow stopped, as when the driver lost the phone during a tap', () => {
    expect(
      outcomeOf([
        ...started,
        step('runFlowCommand', 'RUNNING', 3),
        step('tapOnElement', 'RUNNING', 16, { depth: 1 }),
      ])
    ).toEqual({ lost: 'stopped at step 17, tapOnElement, while the step was still running' });
  });

  it("names the failed step and its error when the error is not one of Maestro's checks, as when adb lost the phone", () => {
    expect(
      outcomeOf([
        step('defineVariablesCommand', 'COMPLETED', 0),
        step('applyConfigurationCommand', 'COMPLETED', 1),
        step('launchAppCommand', 'FAILED', 2, { duration: 2, error: { message: offline } }),
      ])
    ).toEqual({
      lost: `failed at step 3, launchApp, on an error outside Maestro's checks: ${offline}`,
    });
  });

  it('names the failed step rather than a running one around it, and says when its error has no message', () => {
    expect(
      outcomeOf([
        ...started,
        step('runFlowCommand', 'RUNNING', 3),
        step('inputTextCommand', 'FAILED', 5, { depth: 1, error: {} }),
      ])
    ).toEqual({
      lost: "failed at step 6, inputText, on an error outside Maestro's checks, with no message",
    });
  });

  it("counts a failed step that holds Maestro's own explanation as one of its checks", () => {
    expect(
      outcomeOf([
        ...started,
        step('runFlowCommand', 'RUNNING', 3),
        step('assertConditionCommand', 'FAILED', 4, {
          error: {
            message: 'Assertion is false: id: notes-empty is visible',
            debugMessage: 'Possible causes: a wrong selector',
          },
        }),
      ])
    ).toBe('checked');
  });

  it('counts a failed step with a screenshot as one of its checks, because the phone answered, as when the app crashed', () => {
    expect(
      outcomeOf([
        ...started,
        step('tapOnElement', 'FAILED', 3, {
          error: { message: 'App crashed or stopped while executing flow' },
          artifacts: [
            { type: 'SCREEN_HIERARCHY', path: 'screen-hierarchy/step-004-tapOnElement.json' },
            { type: 'SCREENSHOT', path: 'screenshots/step-004-tapOnElement.png' },
          ],
        }),
      ])
    ).toBe('checked');
  });

  it('cannot read a record that is not a list of steps', () => {
    for (const record of [
      null,
      {},
      [{}],
      [{ command: {}, metadata: { status: 'FAILED', sequenceNumber: 0 } }],
      [{ command: { tapOnElement: {} }, metadata: { status: 2, sequenceNumber: 0 } }],
      [{ command: { tapOnElement: {} }, metadata: { status: 'FAILED' } }],
    ]) {
      expect(outcomeOf(record)).toBe('unreadable');
    }
  });
});

describe('the flows of one run of Maestro', () => {
  const folders: string[] = [];

  afterEach(() => {
    for (const folder of folders.splice(0)) {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  it("reads each flow's record in the order of their names, leaves out Maestro's own log, and cannot read a broken or missing record", () => {
    const run = mkdtempSync(join(tmpdir(), 'template-maestro-'));
    folders.push(run);
    const write = (flow: string, record: string | undefined): void => {
      mkdirSync(join(run, flow, 'logs'), { recursive: true });
      if (record !== undefined) {
        writeFileSync(join(run, flow, 'commands.json'), record);
      }
    };
    write(signIn, JSON.stringify([...started, step('tapOnElement', 'RUNNING', 16)]));
    write(parts, JSON.stringify(started));
    write('A flow whose record broke', '[{"command": ');
    write('A flow with no record', undefined);
    writeFileSync(join(run, 'maestro.log'), 'the log of the whole run');

    expect(flowsIn(run)).toEqual([
      { name: 'A flow whose record broke', outcome: 'unreadable' },
      { name: 'A flow with no record', outcome: 'unreadable' },
      { name: parts, outcome: 'passed' },
      {
        name: signIn,
        outcome: { lost: 'stopped at step 17, tapOnElement, while the step was still running' },
      },
    ]);
  });
});

describe('whether the screen tests run once more', () => {
  const running = 'stopped at step 17, tapOnElement, while the step was still running';
  const failing = `failed at step 3, launchApp, on an error outside Maestro's checks: ${offline}`;
  const stopped: Flow = { name: signIn, outcome: { lost: running } };
  const cut: Flow = { name: parts, outcome: { lost: failing } };

  it('gives every flow that lost the phone, when no flow failed on one of the checks', () => {
    expect(lostIn([stopped, cut])).toEqual([
      { flow: signIn, step: running },
      { flow: parts, step: failing },
    ]);
    expect(lostIn([stopped, { name: parts, outcome: 'passed' }])).toEqual([
      { flow: signIn, step: running },
    ]);
  });

  it("gives nothing when a flow failed on one of Maestro's checks, or a record could not be read, so that such a run fails at once", () => {
    expect(lostIn([stopped, { name: parts, outcome: 'checked' }])).toEqual([]);
    expect(lostIn([stopped, { name: parts, outcome: 'unreadable' }])).toEqual([]);
  });

  it('gives nothing when Maestro wrote no record, as when it stopped before the flows, or every flow passed', () => {
    expect(lostIn([])).toEqual([]);
    expect(lostIn([{ name: parts, outcome: 'passed' }])).toEqual([]);
  });
});

describe('what the runner says about a second attempt', () => {
  const lost = [
    { flow: signIn, step: 'stopped at step 17, tapOnElement, while the step was still running' },
  ];

  it('names each flow that lost the phone, and says that the screen tests run once more', () => {
    expect(retryNotice(lost, 10)).toBe(
      [
        `The flow "${signIn}" stopped at step 17, tapOnElement, while the step was still running.`,
        "Maestro gave no reason, which happens when the phone or Maestro's driver on it stops answering for a moment. So the screen tests run once more in 10 seconds, on a fresh account.",
        '',
      ].join('\n')
    );
  });

  it('notes on the checks how the second attempt ended, escaping the commas and colons of the name and the line breaks and percent signs of the text', () => {
    expect(retryNotes(lost, true)).toBe(
      '::warning title=Sign in%2C write a note%2C stay signed in after a restart%2C and sign out::It stopped at step 17, tapOnElement, while the step was still running, and Maestro gave no reason. The screen tests ran once more, and passed.\n'
    );
    expect(
      retryNotes(
        [
          {
            flow: 'Pay: 100%',
            step: "failed at step 2, tapOnElement, on an error outside Maestro's checks: 50%\ngone",
          },
        ],
        false
      )
    ).toBe(
      "::warning title=Pay%3A 100%25::It failed at step 2, tapOnElement, on an error outside Maestro's checks: 50%25%0Agone, and Maestro gave no reason. The screen tests ran once more, and failed again.\n"
    );
  });
});
