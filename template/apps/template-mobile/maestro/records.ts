import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export type Outcome = 'passed' | 'checked' | 'unreadable' | { readonly lost: string };

export interface Flow {
  readonly name: string;
  readonly outcome: Outcome;
}

export interface Lost {
  readonly flow: string;
  readonly step: string;
}

interface Step {
  readonly number: number;
  readonly kind: string;
  readonly status: string;
  readonly message: string | undefined;
  readonly checked: boolean;
}

function isObject(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stepOf(entry: unknown): Step | undefined {
  if (!isObject(entry) || !isObject(entry.command) || !isObject(entry.metadata)) {
    return undefined;
  }
  const [kind] = Object.keys(entry.command);
  const { status, sequenceNumber, error, artifacts } = entry.metadata;
  if (kind === undefined || typeof status !== 'string' || typeof sequenceNumber !== 'number') {
    return undefined;
  }
  const failure = isObject(error) ? error : {};
  const kept: readonly unknown[] = Array.isArray(artifacts) ? artifacts : [];
  return {
    number: sequenceNumber + 1,
    kind: kind.replace(/Command$/, ''),
    status,
    message: typeof failure.message === 'string' ? failure.message : undefined,
    checked:
      typeof failure.debugMessage === 'string' ||
      kept.some((artifact) => isObject(artifact) && artifact.type === 'SCREENSHOT'),
  };
}

function latest(steps: readonly Step[]): Step | undefined {
  return steps.reduce<Step | undefined>(
    (found, step) => (found === undefined || step.number > found.number ? step : found),
    undefined
  );
}

function described(step: Step): string {
  const where = `step ${step.number}, ${step.kind}`;
  if (step.status === 'RUNNING') {
    return `stopped at ${where}, while the step was still running`;
  }
  return step.message === undefined
    ? `failed at ${where}, on an error outside Maestro's checks, with no message`
    : `failed at ${where}, on an error outside Maestro's checks: ${step.message}`;
}

export function outcomeOf(record: unknown): Outcome {
  if (!Array.isArray(record)) {
    return 'unreadable';
  }
  const steps: Step[] = [];
  for (const entry of record) {
    const step = stepOf(entry);
    if (step === undefined) {
      return 'unreadable';
    }
    steps.push(step);
  }
  const failed = steps.filter((step) => step.status === 'FAILED');
  if (failed.some((step) => step.checked)) {
    return 'checked';
  }
  const open = latest(failed) ?? latest(steps.filter((step) => step.status === 'RUNNING'));
  return open === undefined ? 'passed' : { lost: described(open) };
}

function read(file: string): Outcome {
  try {
    return outcomeOf(JSON.parse(readFileSync(file, 'utf8')));
  } catch {
    return 'unreadable';
  }
}

export function flowsIn(run: string): readonly Flow[] {
  return readdirSync(run, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .map((name) => ({ name, outcome: read(join(run, name, 'commands.json')) }));
}

export function lostIn(flows: readonly Flow[]): readonly Lost[] {
  if (flows.some(({ outcome }) => outcome === 'checked' || outcome === 'unreadable')) {
    return [];
  }
  return flows.flatMap(({ name, outcome }) =>
    typeof outcome === 'object' ? [{ flow: name, step: outcome.lost }] : []
  );
}

export function retryNotice(lost: readonly Lost[], seconds: number): string {
  return [
    ...lost.map(({ flow, step }) => `The flow "${flow}" ${step}.`),
    `Maestro gave no reason, which happens when the phone or Maestro's driver on it stops answering for a moment. So the screen tests run once more in ${seconds} seconds, on a fresh account.`,
    '',
  ].join('\n');
}

function data(text: string): string {
  return text.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
}

function property(text: string): string {
  return data(text).replaceAll(':', '%3A').replaceAll(',', '%2C');
}

export function retryNotes(lost: readonly Lost[], passed: boolean): string {
  const then = passed ? 'passed' : 'failed again';
  return lost
    .map(
      ({ flow, step }) =>
        `::warning title=${property(flow)}::${data(`It ${step}, and Maestro gave no reason. The screen tests ran once more, and ${then}.`)}\n`
    )
    .join('');
}
