import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { repo, sandbox } from '../test/sandbox.ts';
import { runStep, type StepRun, stepScript } from '../test/workflow.ts';

function read(path: string): string {
  return readFileSync(new URL(path, import.meta.url), 'utf8');
}

const workflow = read('../../../.github/workflows/check.yml');
const release = read('../../../.github/workflows/release.yml');
const publish = read('../../../.github/workflows/publish.yml');
const deploy = read('../../../.github/workflows/deploy.yml');
const caller = read('../../../.github/workflows/ci.yml');
const product = read('../../../template/.github/workflows/ci.yml');
const rerun = read('../../../.github/workflows/rerun.yml');
const productRerun = read('../../../template/.github/workflows/rerun.yml');
const template = JSON.parse(read('../../../template/package.json')) as {
  readonly scripts: Readonly<Record<string, string>>;
};
const toolkit = JSON.parse(read('../../../package.json')) as {
  readonly scripts: Readonly<Record<string, string>>;
};

function job(text: string, name: string): string {
  const rest = text.slice(text.indexOf(`\n  ${name}:\n`) + 1);
  const next = /\n {2}\w[\w-]*:\n/.exec(rest);
  return next === null ? rest : rest.slice(0, next.index + 1);
}

function jobs(text: string): string[] {
  const body = text.slice(text.indexOf('\njobs:\n'));
  return [...body.matchAll(/^ {2}([\w-]+):$/gm)].map((match) => match[1] ?? '');
}

function permissions(block: string): string[] {
  const listed = /^ {4}permissions:\n((?: {6}.+\n)+)/m.exec(block)?.[1] ?? '';
  return listed
    .trim()
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
}

function scripts(text: string): string[] {
  const lines = text.split('\n');
  return lines.flatMap((line, index) => {
    const found = /^( +)(?:- )?run: (.*)$/.exec(line);
    if (found === null) {
      return [];
    }
    if (found[2] !== '|') {
      return [found[2] ?? ''];
    }
    const indent = found[1]?.length ?? 0;
    const end = lines.findIndex(
      (next, after) => after > index && next.trim() !== '' && next.search(/\S/) <= indent
    );
    return [lines.slice(index + 1, end === -1 ? undefined : end).join('\n')];
  });
}

function setting(name: string): string | undefined {
  return new RegExp(`^ +${name}: (.+)$`, 'm').exec(workflow)?.[1];
}

describe('the machines of the pipeline', () => {
  const ubuntu = 'ubuntu-26.04';
  const files = {
    'check.yml': workflow,
    'release.yml': release,
    'publish.yml': publish,
    'deploy.yml': deploy,
    'ci.yml': caller,
    'rerun.yml': rerun,
    'template/.github/workflows/ci.yml': product,
    'template/.github/workflows/rerun.yml': productRerun,
  };
  const arm = new Set(['contract', 'journeys', 'image']);
  const mac = new Set(['screens-ios']);

  it("reads every job of the six workflows and of the template's two", () => {
    expect(jobs(workflow)).toEqual([
      'quality',
      'contract',
      'browser',
      'journeys',
      'mobile-changes',
      'screens-ios',
      'screens-android',
      'title',
      'dependencies',
      'scan',
    ]);
    expect(jobs(release)).toEqual(['version', 'pack', 'publish']);
    expect(jobs(publish)).toEqual(['plan', 'image']);
    expect(jobs(deploy)).toEqual(['deploy']);
    expect(jobs(caller)).toEqual(['pipeline', 'check', 'release']);
    expect(jobs(rerun)).toEqual(['unstarted']);
    expect(jobs(product)).toEqual(['pipeline', 'check', 'publish', 'deploy']);
    expect(jobs(productRerun)).toEqual(['unstarted']);
  });

  it('name Ubuntu 26.04 exactly on every job, macOS 26 for the iPhone, or call a workflow of this repo that does', () => {
    const wrong = Object.entries(files).flatMap(([file, text]) =>
      jobs(text).flatMap((name) => {
        const block = job(text, name);
        const label = /^ {4}runs-on: (.+)$/m.exec(block)?.[1];
        const calls =
          /^ {4}uses: \S*\.github\/workflows\/[\w-]+\.yml(?:@[0-9a-f]{40} # v\S+)?$/m.test(block);
        const named = mac.has(name) ? 'macos-26' : arm.has(name) ? `${ubuntu}-arm` : ubuntu;
        const right = label === undefined ? calls : label === named;
        return right ? [] : [`${file}: the job ${name} runs on ${label ?? 'no named machine'}`];
      })
    );

    expect(wrong).toEqual([]);
  });

  it('never name a machine that GitHub moves by itself', () => {
    for (const text of Object.values(files)) {
      expect(text).not.toMatch(/runs-on: \S*latest/);
    }
  });

  it('hand every value of an expression to a script through env, never inside the script', () => {
    const inline = Object.entries(files).flatMap(([file, text]) =>
      scripts(text)
        .filter((script) => script.includes('${{'))
        .map((script) => `${file}: ${script.trim().split('\n')[0]}`)
    );

    expect(scripts(deploy).length).toBeGreaterThan(2);
    expect(inline).toEqual([]);
  });
});

describe('the runs of one pull request', () => {
  const rule = `concurrency:\n  group: ci-\${{ github.ref }}\${{ contains(fromJSON('["edited", "labeled", "unlabeled"]'), github.event.action) && '-edits' || '' }}\n  cancel-in-progress: \${{ github.event_name == 'pull_request' && github.event.action == 'synchronize' }}\n`;

  it('wait in two queues, so a new push cancels the run of an earlier commit and never the run of an edit, here and in the template, as record 0103 says', () => {
    expect(caller).toContain(rule);
    expect(product).toContain(rule);
  });
});

describe('the re-run of the jobs that no machine picked up', () => {
  const script = stepScript(rerun, 'Re-run the jobs that no machine picked up');
  const head = '8f9ef26c2a4bd1e3f5a6b7c8d9e0f1a2b3c4d5e6';
  const env = {
    GH_REPO: 'zigordev/toolkit',
    WORKFLOW_ID: '426707230',
    RUN_ID: '51086192931',
    ATTEMPT: '3',
    HEAD_SHA: head,
    PULL_REQUEST: '320',
  };
  const pull = 'repos/zigordev/toolkit/pulls/320';
  const runs = `repos/zigordev/toolkit/actions/workflows/426707230/runs?head_sha=${head}&per_page=100`;
  const attempt = 'repos/zigordev/toolkit/actions/runs/51086192931/attempts/3/jobs?per_page=100';
  const again = {
    tool: 'gh',
    args: [
      'api',
      '--method',
      'POST',
      'repos/zigordev/toolkit/actions/runs/51086192931/rerun-failed-jobs',
    ],
  };

  function listed(name: string, conclusion: string, steps: number) {
    return {
      name,
      conclusion,
      steps: Array.from({ length: steps }, (_, index) => ({ number: index + 1 })),
    };
  }

  const missed = [
    listed('Pipeline / Quality', 'success', 8),
    listed('Pipeline / Screens (iOS)', 'cancelled', 0),
    listed('Pipeline / Screens (Android)', 'success', 17),
    listed('check', 'failure', 3),
    listed('Release', 'skipped', 0),
  ];

  function answers(
    jobs: readonly unknown[],
    instead: Readonly<Record<string, unknown>> = {}
  ): Record<string, unknown> {
    return {
      [pull]: { state: 'open', head: { sha: head } },
      [runs]: { workflow_runs: [{ id: 51086192931 }, { id: 51066115913 }] },
      [attempt]: { jobs },
      ...instead,
    };
  }

  function said(ran: StepRun): string {
    return `${ran.stdout}\n${ran.stderr}`;
  }

  it('is one file, the same here and in the template, so every product made from it has it', () => {
    expect(productRerun).toBe(rerun);
  });

  it('starts when a run of CI ends, and acts only on a failed run of a pull request before its sixth attempt, as record 0095 says', () => {
    expect(rerun).toContain(
      '\non:\n  workflow_run: # zizmor: ignore[dangerous-triggers]\n    workflows: [CI]\n    types: [completed]\n'
    );
    expect(job(rerun, 'unstarted')).toContain(
      "    if: github.event.workflow_run.event == 'pull_request' && github.event.workflow_run.conclusion == 'failure' && github.event.workflow_run.run_attempt < 6\n"
    );
    expect(caller).toMatch(/^name: CI$/m);
    expect(product).toMatch(/^name: CI$/m);
  });

  it('may run jobs again and nothing else: it checks out no code and reads no secret', () => {
    expect(rerun).toContain('\npermissions: {}\n');
    expect(permissions(job(rerun, 'unstarted'))).toEqual(['actions: write']);
    expect(rerun).not.toMatch(/actions\/checkout|secrets\./);
  });

  it("runs the failed jobs again when no machine picked up a job and nothing else failed, as with toolkit#320's iPhone job on 2026-12-22", () => {
    const ran = runStep(script, { cwd: tmpdir(), env, scenario: { api: answers(missed) } });

    expect(ran.code, said(ran)).toBe(0);
    expect(ran.calls).toContainEqual(again);
    expect(ran.summary).toContain(
      'No machine picked up Pipeline / Screens (iOS) in attempt 3 of run 51086192931, so its failed jobs run again.'
    );
  });

  it('runs nothing again when a job failed, was cancelled or ran out of time after it started, because then the code ran', () => {
    for (const failed of [
      listed('Pipeline / Journeys', 'failure', 11),
      listed('Pipeline / Browser', 'cancelled', 10),
      listed('Pipeline / Contract', 'timed_out', 8),
    ]) {
      const ran = runStep(script, {
        cwd: tmpdir(),
        env,
        scenario: { api: answers([...missed, failed]) },
      });

      expect(ran.code, said(ran)).toBe(0);
      expect(ran.calls).not.toContainEqual(again);
      expect(ran.summary).toContain(
        `In run 51086192931, ${failed.name} failed after starting, so nothing runs again.`
      );
    }
  });

  it('runs nothing again when every job got a machine, as when a test fails', () => {
    const ran = runStep(script, {
      cwd: tmpdir(),
      env,
      scenario: {
        api: answers([listed('Pipeline / Quality', 'failure', 8), listed('check', 'failure', 3)]),
      },
    });

    expect(ran.code, said(ran)).toBe(0);
    expect(ran.calls).not.toContainEqual(again);
    expect(ran.summary).toContain(
      'Every job of run 51086192931 got a machine, so nothing runs again.'
    );
  });

  it('leaves an old run alone when its pull request has a newer commit or is closed', () => {
    for (const moved of [
      { state: 'open', head: { sha: 'a'.repeat(40) } },
      { state: 'closed', head: { sha: head } },
    ]) {
      const ran = runStep(script, {
        cwd: tmpdir(),
        env,
        scenario: { api: answers(missed, { [pull]: moved }) },
      });

      expect(ran.code, said(ran)).toBe(0);
      expect(ran.calls).not.toContainEqual(again);
      expect(ran.summary).toContain(
        'Pull request #320 has moved on from run 51086192931, so nothing runs again.'
      );
    }
  });

  it('leaves a run alone when a newer run of the same commit exists, so that a re-run never cancels the newer one', () => {
    const newer = { workflow_runs: [{ id: 51086192931 }, { id: 51099999999 }] };
    const ran = runStep(script, {
      cwd: tmpdir(),
      env,
      scenario: { api: answers(missed, { [runs]: newer }) },
    });

    expect(ran.code, said(ran)).toBe(0);
    expect(ran.calls).not.toContainEqual(again);
    expect(ran.summary).toContain(
      'A newer run of the same commit exists, so run 51086192931 stays as it is.'
    );
  });

  it('asks GitHub nothing about a run that belongs to no pull request of this repo, such as one from a fork', () => {
    const ran = runStep(script, {
      cwd: tmpdir(),
      env: { ...env, PULL_REQUEST: '' },
      scenario: { api: answers(missed) },
    });

    expect(ran.code, said(ran)).toBe(0);
    expect(ran.calls).toEqual([]);
    expect(ran.summary).toContain(
      'Run 51086192931 belongs to no pull request of this repo, so nothing runs again.'
    );
  });

  it('fails and runs nothing again when GitHub does not answer', () => {
    const ran = runStep(script, { cwd: tmpdir(), env, scenario: { api: {} } });

    expect(ran.code).not.toBe(0);
    expect(ran.calls).not.toContainEqual(again);
    expect(ran.stderr).toContain('gh: Not Found (HTTP 404)');
  });
});

describe("the template's caller, which every product copies", () => {
  const pins = [
    ...product.matchAll(
      /uses: zigordev\/toolkit\/\.github\/workflows\/([\w-]+\.yml)@([0-9a-f]{40}) # (v\d+\.\d+\.\d+)\n/g
    ),
  ];

  function asked(text: string): string[] {
    return [...new Set(jobs(text).flatMap((name) => permissions(job(text, name))))].sort();
  }

  it('calls the three workflows of one commit of toolkit, with its version beside it', () => {
    expect(pins.map((pin) => pin[1])).toEqual(['check.yml', 'publish.yml', 'deploy.yml']);
    expect(new Set(pins.map((pin) => `${pin[2]} ${pin[3]}`)).size).toBe(1);
  });

  it('runs the pipeline on the product in the folder of the repo, behind the same gate as here', () => {
    expect(job(product, 'pipeline')).toContain('    with:\n      product-folder: .\n');
    expect(job(product, 'check')).toBe(job(caller, 'check'));
  });

  it('publishes and deploys on a push to main only, after the gate and in that order', () => {
    expect(job(product, 'publish')).toContain(
      "    needs: [check]\n    if: github.event_name == 'push'\n"
    );
    expect(job(product, 'deploy')).toContain(
      "    needs: [publish]\n    if: github.event_name == 'push'\n"
    );
  });

  it('grants each workflow it calls every permission that the jobs of that workflow ask for, and no more', () => {
    expect(permissions(job(product, 'pipeline')).sort()).toEqual(asked(workflow));
    expect(permissions(job(product, 'publish')).sort()).toEqual(asked(publish));
    expect(permissions(job(product, 'deploy')).sort()).toEqual(asked(deploy));
  });

  it("deploys the target named after the product, asks the product's own address, and hands on the one secret", () => {
    expect(job(product, 'deploy')).toContain(
      '    with:\n      target: template\n      health-url: https://template.zigordev.com/health\n'
    );
    expect(job(product, 'deploy')).toContain(
      `    secrets:\n      AWS_ACCOUNT_ID: \${{ secrets.AWS_ACCOUNT_ID }}\n`
    );
    expect(product).not.toContain('secrets: inherit');
  });
});

describe('the publish workflow', () => {
  it('is called with the folder of a product, the repo itself by default', () => {
    expect(publish).toMatch(
      /^ {2}workflow_call:\n {4}inputs:\n {6}product-folder:\n {8}description: .+\n {8}type: string\n {8}default: "\."\n/m
    );
  });

  it('builds each app in a job of its own, on an arm64 machine', () => {
    expect(job(publish, 'image')).toContain('    runs-on: ubuntu-26.04-arm\n');
    expect(job(publish, 'image')).toContain(
      `        include: \${{ fromJSON(needs.plan.outputs.apps) }}\n`
    );
  });

  it('lets the plan only read, and only the image job push and sign', () => {
    expect(permissions(job(publish, 'plan'))).toEqual(['contents: read']);
    expect(permissions(job(publish, 'image'))).toEqual([
      'contents: read',
      'packages: write',
      'id-token: write',
      'attestations: write',
    ]);
  });

  it("attests each image into the registry with GitHub's own action, with no storage record, which only an organisation can keep", () => {
    expect(job(publish, 'image')).toMatch(
      / {8}uses: actions\/attest@[0-9a-f]{40} # v\d+\.\d+\.\d+\n {8}with:\n {10}subject-name: \$\{\{ steps\.build\.outputs\.image \}\}\n {10}subject-digest: \$\{\{ steps\.build\.outputs\.digest \}\}\n {10}push-to-registry: true\n {10}create-storage-record: false\n/
    );
  });

  it('signs out of GHCR at the end, also after a failure', () => {
    expect(job(publish, 'image')).toMatch(
      / {6}- name: Sign out of GHCR\n {8}if: always\(\)\n {8}run: docker logout ghcr\.io\n$/
    );
  });

  it('installs no dependency in the job that can push and sign', () => {
    expect(job(publish, 'image')).not.toMatch(/pnpm|npm |mise/);
  });
});

describe('the deploy workflow', () => {
  it('takes a target, a folder and an address to ask, and the number of the AWS account as a secret', () => {
    expect(deploy).toMatch(
      / {6}target:\n {8}description: .+\n {8}type: string\n {8}required: true\n/
    );
    expect(deploy).toMatch(
      / {6}compose-dir:\n {8}description: .+\n {8}type: string\n {8}default: "\."\n/
    );
    expect(deploy).toMatch(
      / {6}health-url:\n {8}description: .+\n {8}type: string\n {8}default: ""\n/
    );
    expect(deploy).toMatch(
      / {4}secrets:\n {6}AWS_ACCOUNT_ID:\n {8}description: .+\n {8}required: true\n/
    );
  });

  it('runs in the environment production, one deploy per target at a time, and never cancels one', () => {
    const block = job(deploy, 'deploy');

    expect(block).toContain('    environment: production\n');
    expect(block).toContain(
      `    concurrency:\n      group: deploy-\${{ inputs.target }}\n      cancel-in-progress: false\n`
    );
  });

  it('may read the repo and its build records, and ask for the proof that AWS trusts, and nothing more', () => {
    expect(permissions(job(deploy, 'deploy'))).toEqual([
      'contents: read',
      'id-token: write',
      'attestations: read',
    ]);
  });

  it("signs in with the target's own role, whose address takes the account's number from the secret, and hides that number", () => {
    expect(deploy).toMatch(
      / {8}uses: aws-actions\/configure-aws-credentials@[0-9a-f]{40} # v\d+\.\d+\.\d+\n {8}with:\n {10}role-to-assume: arn:aws:iam::\$\{\{ secrets\.AWS_ACCOUNT_ID \}\}:role\/platform-deploy-\$\{\{ inputs\.target \}\}\n {10}role-session-name: .+\n {10}aws-region: eu-west-1\n {10}mask-aws-account-id: true\n/
    );
  });

  it('verifies every build record before it signs in to AWS', () => {
    expect(deploy.indexOf('gh attestation verify')).toBeGreaterThan(0);
    expect(deploy.indexOf('gh attestation verify')).toBeLessThan(
      deploy.indexOf('configure-aws-credentials')
    );
  });

  it('installs no dependency in the job that can deploy', () => {
    expect(job(deploy, 'deploy')).not.toMatch(/pnpm|npm |mise/);
  });
});

describe('the Dependencies job', () => {
  it('fails on a known flaw of any severity', () => {
    expect(setting('fail-on-severity')).toBe('low');
  });
});

describe('the Contract job', () => {
  it('runs only for a repo that names the folder of a product', () => {
    expect(workflow).toContain('      product-folder:\n');
    expect(workflow).toContain('        type: string\n        default: ""\n');
    expect(job(workflow, 'contract')).toContain("if: inputs.product-folder != ''");
  });

  it('runs on an arm64 machine, because the images are built for arm64 only', () => {
    expect(job(workflow, 'contract')).toContain('runs-on: ubuntu-26.04-arm');
  });

  it('may read the repo, and nothing else', () => {
    expect(job(workflow, 'contract')).toContain('    permissions:\n      contents: read\n');
    expect(job(workflow, 'contract')).not.toContain('write');
    expect(job(workflow, 'contract')).toContain('persist-credentials: false');
  });

  it('runs the script check:contract in that folder, and takes the folder as a variable', () => {
    const steps = job(workflow, 'contract');

    expect(steps).toMatch(/^ {10}PRODUCT_FOLDER: \$\{\{ inputs\.product-folder \}\}$/m);
    expect(steps).toContain('        run: pnpm --dir "$PRODUCT_FOLDER" run check:contract\n');
    expect(steps.match(/inputs\.product-folder/g)).toHaveLength(2);
  });

  it('sits behind the same gate as every other job', () => {
    expect(job(caller, 'check')).toContain('needs: [pipeline]');
    expect(job(caller, 'check')).toContain('test "$RESULT" = "success"');
  });

  it('is asked for by this repo, for the product template', () => {
    expect(job(caller, 'pipeline')).toContain('    with:\n      product-folder: template\n');
  });

  it('finds, in the template, the script that builds the images and holds them to the contract', () => {
    expect(template.scripts['check:contract']).toBe(
      'docker compose --file compose.yaml --file compose.local.yaml build && POSTGRES_PASSWORD=contract-only TEMPLATE_API_DATABASE_PASSWORD=contract-only KAFKA_PASSWORD=contract-only zigordev contract'
    );
  });
});

describe('the Browser job', () => {
  it('runs only for a repo that says it has browser tests', () => {
    expect(workflow).toContain('      browser:\n');
    expect(workflow).toContain('        type: boolean\n        default: false\n');
    expect(job(workflow, 'browser')).toContain('if: inputs.browser');
  });

  it("downloads the Chromium of the Playwright version that the product folder installs, without Ubuntu's packages, as the Journeys job does, and gives up on a stuck download after 3 minutes", () => {
    const steps = job(workflow, 'browser');
    const install =
      '      - name: Install Chromium\n        timeout-minutes: 3\n        run: pnpm --dir "$PRODUCT_FOLDER" exec playwright install --only-shell chromium\n';

    expect(steps).not.toContain('container:');
    expect(steps).toMatch(/^ {6}PRODUCT_FOLDER: \$\{\{ inputs\.product-folder \}\}$/m);
    expect(steps.match(/inputs\.product-folder/g)).toHaveLength(1);
    expect(steps).toContain(install);
    expect(steps.indexOf(install)).toBeLessThan(steps.indexOf('run: pnpm run test:browser'));
  });

  it("installs no Ubuntu package for Chromium in any job, and uses the libraries of GitHub's image", () => {
    expect(workflow).not.toContain('--with-deps');
    expect(workflow).not.toContain('install-deps');
  });

  it('may read the repo, and nothing else', () => {
    expect(job(workflow, 'browser')).toContain('    permissions:\n      contents: read\n');
    expect(job(workflow, 'browser')).not.toContain('write');
    expect(job(workflow, 'browser')).toContain('persist-credentials: false');
  });

  it('installs only Node.js and pnpm, runs no install script, builds, and runs the browser tests', () => {
    const steps = job(workflow, 'browser');

    expect(steps).toContain('          install_args: node pnpm\n');
    expect(steps).toContain('        run: pnpm install --frozen-lockfile --ignore-scripts\n');
    expect(steps).toContain('        run: pnpm run build\n');
    expect(steps).toContain('        run: pnpm run test:browser\n');
  });

  it('finds the browser tests of every package through one script at the root', () => {
    expect(toolkit.scripts['test:browser']).toBe(
      'pnpm --recursive --workspace-concurrency=1 --if-present run test:browser'
    );
  });

  it('is asked for by this repo and by the template, whose web app has browser tests', () => {
    expect(job(caller, 'pipeline')).toContain('      browser: true\n');
    expect(job(product, 'pipeline')).toContain('      browser: true\n');
  });
});

describe('the Journeys job', () => {
  it('runs only for a repo that says its web app has journeys', () => {
    expect(workflow).toContain('      journeys:\n');
    expect(job(workflow, 'journeys')).toContain('if: inputs.journeys');
  });

  it('runs on an arm64 machine, because the images are built for arm64 only', () => {
    expect(job(workflow, 'journeys')).toContain('runs-on: ubuntu-26.04-arm');
  });

  it('may read the repo, and nothing else', () => {
    expect(job(workflow, 'journeys')).toContain('    permissions:\n      contents: read\n');
    expect(job(workflow, 'journeys')).not.toContain('write');
    expect(job(workflow, 'journeys')).toContain('persist-credentials: false');
  });

  it("installs Chromium alone, without Ubuntu's packages, starts the containers as on a laptop with the group that owns the socket, and runs the journeys", () => {
    const steps = job(workflow, 'journeys');

    expect(steps).toMatch(/^ {6}PRODUCT_FOLDER: \$\{\{ inputs\.product-folder \}\}$/m);
    expect(steps).toContain(
      '        run: pnpm --dir "$PRODUCT_FOLDER" exec playwright install --only-shell chromium\n'
    );
    expect(steps).toContain(
      '        run: DOCKER_SOCKET_GROUP="$(stat -c %g /var/run/docker.sock)" pnpm --dir "$PRODUCT_FOLDER" run local:up\n'
    );
    expect(steps).toContain('        run: pnpm --dir "$PRODUCT_FOLDER" run test:journeys\n');
    expect(steps.match(/inputs\.product-folder/g)).toHaveLength(1);
  });

  it('is asked for by this repo and by the template, whose web app has a journey', () => {
    expect(job(caller, 'pipeline')).toContain('      journeys: true\n');
    expect(job(product, 'pipeline')).toContain('      journeys: true\n');
  });

  it("finds, in the template, the script that runs its web app's journeys", () => {
    expect(template.scripts['test:journeys']).toBe(
      'pnpm --dir apps/template-web run test:journeys'
    );
  });
});

describe('the screen tests of a mobile app', () => {
  const screens = ['screens-ios', 'screens-android'];
  const question = stepScript(workflow, 'Ask whether the changes reach the mobile app');
  const command = fileURLToPath(new URL('../bin/zigordev.js', import.meta.url));
  const pnpm = `#!/bin/sh\n[ "$1 $2" = "exec zigordev" ] || exit 1\nshift 2\nexec "${process.execPath}" "${command}" "$@"\n`;

  function asked(own: Readonly<Record<string, string>>): {
    readonly ran: StepRun;
    readonly main: string;
  } {
    const box = sandbox({ 'app/screen.tsx': 'export default 1;\n', 'docs/page.md': '# Page\n' });
    const add = (files: Readonly<Record<string, string>>, message: string) => {
      for (const [path, content] of Object.entries(files)) {
        box.write(path, content);
      }
      box.git('add', '--all');
      box.commit(message);
      return box.git('rev-parse', 'HEAD');
    };
    try {
      repo(box);
      add({}, 'feat: start');
      box.git('switch', '-q', '-c', 'feature');
      add(own, 'feat: change one thing');
      box.git('switch', '-q', 'main');
      const main = add({ 'app/screen.tsx': 'export default 2;\n' }, 'feat: change the app');
      box.git('merge', '-q', '--no-ff', '--no-edit', 'feature');
      const env = { MOBILE_APP: 'app' };
      return { ran: runStep(question, { cwd: box.root, env, tools: { pnpm } }), main };
    } finally {
      box.remove();
    }
  }

  it('look for changes only for a repo that names its mobile app, and only on a pull request', () => {
    expect(workflow).toContain('      mobile-app:\n');
    expect(job(workflow, 'mobile-changes')).toContain(
      "    if: inputs.mobile-app != '' && github.event_name == 'pull_request'\n"
    );
  });

  it('are asked for by a job that reads the merge GitHub made, and not the base that the event names, which can be older', () => {
    const steps = job(workflow, 'mobile-changes');

    expect(steps).toContain('          fetch-depth: 0\n');
    expect(steps).not.toMatch(/^ +ref:/m);
    expect(workflow).not.toContain('pull_request.base.sha');
    expect(steps).toContain(`      affected: \${{ steps.affected.outputs.affected }}\n`);
  });

  it('are not asked for by a change to the app that somebody else merged into main in the meantime', () => {
    const { ran, main } = asked({ 'docs/page.md': '# Another title\n' });

    expect(ran.code, ran.stderr).toBe(0);
    expect(ran.stdout).toContain(
      `No change since ${main} reaches app, .github/workflows/ci.yml, .github/workflows/check.yml\n`
    );
    expect(ran.outputs).toEqual({ affected: 'false' });
  });

  it("are asked for by the pull request's own change to the app, or to the workflows that test it", () => {
    for (const file of ['app/menu.tsx', '.github/workflows/check.yml']) {
      const { ran, main } = asked({ [file]: 'changed: true\n' });

      expect(ran.code, ran.stderr).toBe(0);
      expect(ran.stdout).toContain(
        `Changed in the folders: ${file}\nSo the changes since ${main} reach app, `
      );
      expect(ran.outputs).toEqual({ affected: 'true' });
    }
  });

  it('run on the iPhone and on Android only when the answer is yes', () => {
    for (const name of screens) {
      expect(job(workflow, name)).toContain(
        "    needs: [mobile-changes]\n    if: needs.mobile-changes.outputs.affected == 'true'\n"
      );
    }
  });

  it('may read the repo, and nothing else', () => {
    for (const name of [...screens, 'mobile-changes']) {
      expect(permissions(job(workflow, name))).toEqual(['contents: read']);
      expect(job(workflow, name)).toContain('persist-credentials: false');
    }
  });

  it('install Maestro from the mise.toml of the app, beside Node.js and pnpm', () => {
    for (const name of screens) {
      expect(job(workflow, name)).toContain(
        `          working_directory: \${{ inputs.mobile-app }}\n          install_args: node pnpm maestro\n`
      );
    }
  });

  it('pin Maestro by the name of its release, which mise looks up, such as cli-2.13.0', () => {
    expect(read('../../../template/apps/template-mobile/mise.toml')).toMatch(
      /^maestro = "cli-\d+\.\d+\.\d+"$/m
    );
  });

  it('start the API themselves, on a database of the job that no one else can reach', () => {
    for (const name of screens) {
      const steps = job(workflow, name);

      expect(steps).toContain(
        '      DATABASE_URL: postgresql://screens:screens-only@127.0.0.1:5432/screens\n'
      );
      expect(steps).toContain('--auth=trust');
      expect(steps).toContain('-p 5432 -k $RUNNER_TEMP');
      expect(steps).toMatch(
        / {10}pnpm --dir "\$MOBILE_APP" run test:screens -- --with-api --platform (ios|android)\n| run: pnpm --dir "\$MOBILE_APP" run test:screens -- --with-api --platform android\n/
      );
    }
  });

  it('let only the Android build reach the API on plain http', () => {
    expect(job(workflow, 'screens-android')).toContain('      EXPO_ALLOW_LOCAL_HTTP: "1"\n');
    expect(job(workflow, 'screens-ios')).not.toContain('EXPO_ALLOW_LOCAL_HTTP');
  });

  it("build the iPhone app for arm64 alone, the runner's processor, because a release build compiles every file once more for x86_64", () => {
    const steps = job(workflow, 'screens-ios');
    const named = steps.indexOf('      - name: Build the app and put it on the simulator\n');
    const config = steps.indexOf(
      `          XCODE_XCCONFIG_FILE: \${{ runner.temp }}/arm64.xcconfig\n`
    );
    const written = steps.indexOf(`          echo 'ARCHS = arm64' > "$XCODE_XCCONFIG_FILE"\n`);
    const build = steps.indexOf('exec expo run:ios --configuration Release');

    expect(config).toBeGreaterThan(named);
    expect(written).toBeGreaterThan(config);
    expect(build).toBeGreaterThan(written);
    expect(steps.indexOf('      - name: ', named + 1)).toBeGreaterThan(build);
    expect(steps.split('XCODE_XCCONFIG_FILE:')).toHaveLength(2);
  });

  it("let the Android build reach the API at the emulator's address for the runner, which needs no adb", () => {
    expect(job(workflow, 'screens-android')).toContain(
      '      EXPO_PUBLIC_API_URL: http://10.0.2.2:3000\n'
    );
    expect(job(workflow, 'screens-android')).not.toContain('adb reverse');
  });

  it('build the iPhone app for any simulator and install it with simctl, because opening it from Expo times out on the busy runner, and open the Simulator window as Expo did', () => {
    const steps = job(workflow, 'screens-ios');
    const build = steps.indexOf(
      '          pnpm --dir "$MOBILE_APP" exec expo run:ios --configuration Release --device generic --output "$RUNNER_TEMP/ios" --no-bundler\n'
    );
    const install = steps.indexOf(
      '          xcrun simctl install "$SIMULATOR" "$RUNNER_TEMP"/ios/*.app\n'
    );
    const shown = steps.indexOf(
      '          open -a Simulator --args -CurrentDeviceUDID "$SIMULATOR"\n'
    );

    expect(build).toBeGreaterThan(-1);
    expect(install).toBeGreaterThan(build);
    expect(shown).toBeGreaterThan(install);
    expect(steps.indexOf('run test:screens')).toBeGreaterThan(shown);
    expect(steps).not.toContain('--device "$SIMULATOR"');
    expect(steps).not.toContain('openurl');
  });

  it("keep only the screenshots of a failed flow and the pictures of the parts, for seven days, and never Maestro's logs, which keep the test passwords", () => {
    for (const name of screens) {
      const steps = job(workflow, name);
      const kept = [...steps.matchAll(/^ {10}path: (.+)$/gm)].map((match) => match[1]);

      expect(kept).toEqual(['~/.maestro/tests/**/*.png', '~/.maestro/tests/**/parts-*.png']);
      expect(steps).toMatch(
        / {6}- name: Keep the screenshots of a failed flow\n {8}if: failure\(\)\n {8}uses: actions\/upload-artifact@[0-9a-f]{40} # v\d+\.\d+\.\d+\n/
      );
      expect(steps.split('          retention-days: 7\n')).toHaveLength(3);
    }
  });

  it('keep the pictures of the parts on every run that is not cancelled, as parts-ios and parts-android', () => {
    for (const name of screens) {
      const steps = job(workflow, name);
      const step = steps.slice(steps.indexOf('      - name: Keep the pictures of the parts\n'));

      expect(step).toMatch(
        /^ {6}- name: Keep the pictures of the parts\n {8}if: \$\{\{ !cancelled\(\) \}\}\n {8}uses: actions\/upload-artifact@[0-9a-f]{40} # v\d+\.\d+\.\d+\n {8}with:\n/
      );
      expect(step).toContain(
        `          name: ${name.replace('screens', 'parts')}\n          path: ~/.maestro/tests/**/parts-*.png\n`
      );
    }
  });

  it("photograph the parts of toolkit's template app, under the names that the jobs keep", () => {
    const flows = '../../../template/apps/template-mobile/maestro/flows/';

    expect(read(`${flows}parts.yaml`)).toContain('file: steps/photograph-parts.yaml\n');
    expect(read(`${flows}steps/photograph-parts.yaml`)).toContain(
      "output.picture = 'parts-' + MODE + '-'"
    );
    expect(read(`${flows}steps/photograph-parts.yaml`)).toContain('- takeScreenshot:\n');
  });

  it('build both phone apps with the parts screen switched on, in their build steps alone', () => {
    const builds = {
      'screens-ios': '      - name: Build the app and put it on the simulator\n',
      'screens-android': '      - name: Build the app and put it on the emulator\n',
    };
    for (const [name, title] of Object.entries(builds)) {
      const steps = job(workflow, name);
      const named = steps.indexOf(title);
      const flag = steps.indexOf('          EXPO_PUBLIC_PARTS_SCREEN: "1"\n');

      expect(named).toBeGreaterThan(-1);
      expect(flag).toBeGreaterThan(named);
      expect(steps.indexOf('      - name: ', named + 1)).toBeGreaterThan(flag);
    }
    expect(workflow.split('EXPO_PUBLIC_PARTS_SCREEN')).toHaveLength(3);
  });

  it("show the phone's last screen and the app's log in the job's own log when a flow fails", () => {
    for (const name of screens) {
      const steps = job(workflow, name);

      expect(steps).toMatch(
        / {6}- name: Show the phone's last screen and the app's log\n {8}if: failure\(\)\n/
      );
      expect(steps).toContain('maestro hierarchy');
    }
    expect(job(workflow, 'screens-ios')).toContain('subsystem == "com.facebook.react.log"');
    expect(job(workflow, 'screens-ios')).toContain(
      'processImagePath CONTAINS "/Containers/Bundle/Application/" AND subsystem == "com.apple.CFNetwork" AND (category == "Summary" OR messageType == error'
    );
    expect(job(workflow, 'screens-android')).toContain('adb logcat -d -b crash');
  });

  it("keep the Mac's memory for the flows: no search index, and a simulator that starts once, stays off until the app is built, and comes back small", () => {
    const steps = job(workflow, 'screens-ios');
    const order = [
      '        run: sudo mdutil -a -i off > /dev/null\n',
      '          xcrun simctl boot "$udid"\n',
      '          xcrun simctl bootstatus "$udid" -b > /dev/null\n',
      ' xcrun simctl spawn "$udid" launchctl disable user/foreground/com.apple.{}\n',
      '          xcrun simctl shutdown "$udid"\n',
      '        run: pnpm install --frozen-lockfile\n',
      ' exec expo run:ios ',
      '          xcrun simctl boot "$SIMULATOR"\n',
      '          xcrun simctl bootstatus "$SIMULATOR" -b > /dev/null\n',
      '          xcrun simctl install "$SIMULATOR" ',
      ' run test:screens ',
    ].map((text) => steps.indexOf(text));

    expect(order).not.toContain(-1);
    expect(order).toEqual(order.toSorted((left, right) => left - right));
  });

  it("switch off the simulator's push service, live log, widgets and wallpapers, the wallet only together with the store it needs, and nothing that a product's flow may use", () => {
    const [, list = ''] = /services="\n([^"]+)"/.exec(job(workflow, 'screens-ios')) ?? [];
    const services = list.trim().split(/\s+/);

    expect(services).toEqual(
      expect.arrayContaining(['apsd', 'diagnosticd', 'chronod', 'PosterBoard'])
    );
    expect(services.includes('passd')).toBe(services.includes('financed'));
    expect(new Set(services).size).toBe(services.length);
    for (const used of ['assetsd', 'calaccessd', 'contactsd', 'geod', 'usernotificationsd']) {
      expect(services).not.toContain(used);
    }
  });

  it("read the app's log from the iPhone simulator's store, after the flows, and never stream it", () => {
    const steps = job(workflow, 'screens-ios');

    expect(steps).not.toMatch(/log stream\s/);
    expect(steps).toContain(
      'xcrun simctl spawn "$SIMULATOR" log show --start "$(cat "$RUNNER_TEMP/screens-started")" --style compact'
    );
  });

  it("give the iPhone job's PostgreSQL and API, the process that listens on the API's port, the highest priority, and leave Maestro at the runner's", () => {
    const steps = job(workflow, 'screens-ios');
    const started = steps.indexOf('--wait start\n');
    const database = steps.indexOf(
      '          sudo renice -20 -p "$(head -n 1 "$RUNNER_TEMP/postgres/postmaster.pid")"\n'
    );
    const tests = steps.indexOf('          pnpm --dir "$MOBILE_APP" run test:screens');
    const api = steps.lastIndexOf('lsof -nP -t -iTCP:3000 -sTCP:LISTEN', tests);

    expect(started).toBeGreaterThan(-1);
    expect(database).toBeGreaterThan(started);
    expect(steps.slice(started, database)).not.toContain('- name:');
    expect(api).toBeGreaterThan(-1);
    expect(steps.slice(api, tests)).toContain('                sudo renice -20 -p "$api"\n');
    expect(steps.slice(api, tests)).not.toContain('- name:');
    expect(steps).not.toMatch(/renice -n|renice [^\n]*"\$\$"/);
    expect(read('../../../template/apps/template-api/.env.development')).toContain('PORT=3000\n');
  });

  it("keep the Android emulator's phone where the emulator looks for it", () => {
    expect(job(workflow, 'screens-android')).toContain(
      '          export ANDROID_AVD_HOME="$HOME/.android/avd"\n'
    );
  });

  it('give the Android emulator five minutes to start, and show its log when it does not', () => {
    const steps = job(workflow, 'screens-android');

    expect(steps).toContain('          timeout 300 adb wait-for-device\n');
    expect(steps).toContain('        run: tail -n 80 "$RUNNER_TEMP/emulator.log"\n');
  });

  it("switch the Android emulator's Wi-Fi off only once its mobile network is up, and restart the Wi-Fi when the phone cannot reach the API's address before the build, because the Wi-Fi can start with no route and the mobile network not at all", () => {
    const steps = job(workflow, 'screens-android');
    const named = steps.indexOf('      - name: Wait for the emulator\n');
    const mobile = steps.indexOf('          if wait_for 60 mobile_up; then\n');
    const off = steps.indexOf('            adb shell svc wifi disable\n', mobile);
    const kept = steps.indexOf(
      '            echo "The phone has no mobile network after 60 seconds, so it keeps its Wi-Fi."\n            data_reasons\n'
    );
    const reach = steps.indexOf('          if ! wait_for 30 reaches_api; then\n');
    const restart = steps.indexOf(
      '            adb shell svc wifi disable\n            sleep 3\n            adb shell svc wifi enable\n'
    );
    const again = steps.indexOf('            if ! wait_for 90 reaches_api; then\n');
    const routes = steps.indexOf(
      "              adb shell ip route show table all | grep -v -E '^(local|broadcast|multicast) ' || true\n              data_reasons\n              exit 1\n"
    );
    const build = steps.indexOf('      - name: Build the app and put it on the emulator\n');

    expect(mobile).toBeGreaterThan(named);
    expect(steps.slice(named, mobile)).not.toContain('svc wifi');
    expect(off).toBeGreaterThan(mobile);
    expect(kept).toBeGreaterThan(off);
    expect(reach).toBeGreaterThan(kept);
    expect(restart).toBeGreaterThan(reach);
    expect(again).toBeGreaterThan(restart);
    expect(routes).toBeGreaterThan(again);
    expect(build).toBeGreaterThan(routes);
  });

  it("build the Android app for the emulator's ABI alone, x86_64, because a release build compiles the native code for four", () => {
    const steps = job(workflow, 'screens-android');
    const image = /^ {6}SYSTEM_IMAGE: system-images;android-\d+;[\w-]+;(\S+)$/m.exec(steps)?.[1];
    const named = steps.indexOf('      - name: Build the app and put it on the emulator\n');
    const abi = steps.indexOf(`          ORG_GRADLE_PROJECT_reactNativeArchitectures: ${image}\n`);
    const build = steps.indexOf('exec expo run:android --variant release');

    expect(image).toBe('x86_64');
    expect(abi).toBeGreaterThan(named);
    expect(build).toBeGreaterThan(abi);
    expect(steps.indexOf('      - name: ', named + 1)).toBeGreaterThan(build);
    expect(steps.split('reactNativeArchitectures')).toHaveLength(2);
  });

  it('are asked for by this repo, for the mobile app of the template', () => {
    expect(job(caller, 'pipeline')).toContain('      mobile-app: template/apps/template-mobile\n');
  });
});

describe('the reason of a failed flow, which both Screens jobs show', () => {
  const title = 'Show why each flow failed';
  const script = stepScript(job(workflow, 'screens-ios'), title);
  const run = '2026-12-23_082742';
  const parts = 'Photograph every part of the design system, in light and in dark';
  const password = 'screens-LClfITep_PC4u16u';
  const folders: string[] = [];

  interface Step {
    readonly kind: string;
    readonly depth: number;
    readonly status: 'COMPLETED' | 'WARNED' | 'SKIPPED' | 'FAILED' | 'RUNNING';
    readonly fields?: Readonly<Record<string, unknown>>;
    readonly seconds?: number;
    readonly error?: string;
    readonly shots?: boolean;
  }

  afterEach(() => {
    for (const folder of folders.splice(0)) {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  function stem(index: number, step: Step): string {
    return `step-${String(index + 1).padStart(3, '0')}-${step.kind.replace(/Command$/, '')}`;
  }

  function home(
    flows: Readonly<Record<string, readonly Step[] | string>>,
    screen: unknown = { attributes: {}, children: [] }
  ): string {
    const folder = mkdtempSync(join(tmpdir(), 'zigordev-maestro-'));
    folders.push(folder);
    for (const [flow, steps] of Object.entries(flows)) {
      const records = join(folder, '.maestro', 'tests', run, flow);
      mkdirSync(join(records, 'screen-hierarchy'), { recursive: true });
      if (typeof steps === 'string') {
        writeFileSync(join(records, 'commands.json'), steps);
        continue;
      }
      const commands = steps.map((step, index) => ({
        command: { [step.kind]: { ...step.fields, optional: false } },
        metadata: {
          status: step.status,
          timestamp: 1_797_000_000_000 + index * 1000,
          ...(step.seconds === undefined ? {} : { duration: step.seconds * 1000 }),
          ...(step.error === undefined
            ? {}
            : {
                error: { message: step.error, debugMessage: 'Possible causes: a wrong selector' },
              }),
          sequenceNumber: index,
          depth: step.depth,
          artifacts: step.shots
            ? [
                { type: 'SCREEN_HIERARCHY', path: `screen-hierarchy/${stem(index, step)}.json` },
                { type: 'SCREENSHOT', path: `screenshots/${stem(index, step)}.png` },
              ]
            : [],
        },
      }));
      writeFileSync(join(records, 'commands.json'), JSON.stringify(commands));
      for (const [index, step] of steps.entries()) {
        if (step.shots) {
          writeFileSync(
            join(records, 'screen-hierarchy', `${stem(index, step)}.json`),
            JSON.stringify(screen)
          );
        }
      }
    }
    return folder;
  }

  function shown(folder: string): StepRun {
    return runStep(script, { cwd: tmpdir(), env: { HOME: folder } });
  }

  it('runs in both Screens jobs right after their flows, only when the job fails, with one script', () => {
    for (const name of ['screens-ios', 'screens-android']) {
      const steps = job(workflow, name);
      const flows = steps.indexOf('      - name: Run the screen tests\n');

      expect(steps.slice(steps.indexOf('      - name: ', flows + 1))).toMatch(
        /^ {6}- name: Show why each flow failed\n {8}if: failure\(\)\n {8}run: \|\n/
      );
      expect(stepScript(steps, title)).toBe(script);
    }
  });

  it("prints the step that failed, the files of the flows it ran in, Maestro's reason, its screenshot and the texts on the screen, and notes the reason on the checks", () => {
    const folder = home(
      {
        [parts]: [
          {
            kind: 'defineVariablesCommand',
            depth: 0,
            status: 'COMPLETED',
            fields: { env: { MAESTRO_PASSWORD: password } },
          },
          {
            kind: 'runFlowCommand',
            depth: 0,
            status: 'FAILED',
            fields: { sourceDescription: 'steps/photograph-parts.yaml' },
          },
          { kind: 'inputTextCommand', depth: 1, status: 'COMPLETED', fields: { text: password } },
          {
            kind: 'runFlowCommand',
            depth: 1,
            status: 'FAILED',
            fields: { sourceDescription: 'open-the-parts.yaml' },
          },
          {
            kind: 'runFlowCommand',
            depth: 2,
            status: 'SKIPPED',
            fields: { condition: { platform: 'IOS' } },
          },
          {
            kind: 'assertConditionCommand',
            depth: 2,
            status: 'FAILED',
            seconds: 30.4,
            error: 'Assertion is false: id: parts-light is visible',
            shots: true,
          },
        ],
        'Sign in, write a note, stay signed in after a restart, and sign out': [
          { kind: 'launchAppCommand', depth: 0, status: 'COMPLETED' },
          { kind: 'assertConditionCommand', depth: 0, status: 'WARNED', seconds: 5, shots: true },
        ],
      },
      {
        attributes: {},
        children: [
          { attributes: { text: 'Open in “Template”?' } },
          { attributes: { 'resource-id': 'open', text: 'Open' } },
          { attributes: { accessibilityText: 'Cancel', text: '' } },
          { attributes: { bounds: '[0,0][402,874]' } },
        ],
      }
    );
    const ran = shown(folder);
    const where =
      'step 6, assertCondition, in steps/photograph-parts.yaml > open-the-parts.yaml, after 30 s';

    expect(ran.code).toBe(0);
    expect(ran.stdout).toBe(
      [
        `The flow "${parts}" failed at ${where}.`,
        "  Maestro's reason: Assertion is false: id: parts-light is visible",
        `  Its screenshot, in the screenshots this job keeps: ${run}/${parts}/screenshots/step-006-assertCondition.png`,
        '  The texts on the screen at that moment:',
        '    Open in “Template”?',
        '    open | Open',
        '    Cancel',
        `::error title=Photograph every part of the design system%2C in light and in dark::At ${where}: Assertion is false: id: parts-light is visible`,
        '',
      ].join('\n')
    );
    expect(ran.stdout).not.toContain(password);
  });

  it('names the step that was still running when a flow stopped without a reason', () => {
    const ran = shown(
      home({
        [parts]: [
          {
            kind: 'runFlowCommand',
            depth: 0,
            status: 'RUNNING',
            fields: { sourceDescription: 'steps/photograph-parts.yaml' },
          },
          { kind: 'tapOnElement', depth: 1, status: 'RUNNING' },
        ],
      })
    );

    expect(ran.code).toBe(0);
    expect(ran.stdout).toContain(
      `The flow "${parts}" failed at step 2, tapOnElement, in steps/photograph-parts.yaml.\n  Maestro's reason: none, because the step was still running when the flow stopped\n`
    );
  });

  it('prints the records in the order the attempts ran, and names the attempt, when the screen tests ran twice', () => {
    const signIn = 'Sign in, write a note, stay signed in after a restart, and sign out';
    const title = 'Sign in%2C write a note%2C stay signed in after a restart%2C and sign out';
    const folder = home({
      [signIn]: [
        {
          kind: 'runFlowCommand',
          depth: 0,
          status: 'RUNNING',
          fields: { sourceDescription: 'steps/sign-in.yaml' },
        },
        { kind: 'tapOnElement', depth: 1, status: 'RUNNING' },
      ],
    });
    const second = join(folder, '.maestro', 'tests', '2026-12-23_082901', signIn);
    mkdirSync(second, { recursive: true });
    writeFileSync(
      join(second, 'commands.json'),
      JSON.stringify([
        {
          command: { assertConditionCommand: { optional: false } },
          metadata: {
            status: 'FAILED',
            duration: 7000,
            error: { message: 'Assertion is false: id: notes-empty is visible' },
            sequenceNumber: 0,
            depth: 0,
          },
        },
      ])
    );
    const first = 'step 2, tapOnElement, in steps/sign-in.yaml, in attempt 1';
    const still = 'none, because the step was still running when the flow stopped';
    const then = 'step 1, assertCondition, after 7 s, in attempt 2';

    expect(shown(folder).stdout).toBe(
      [
        `The flow "${signIn}" failed at ${first}.`,
        `  Maestro's reason: ${still}`,
        `::error title=${title}::At ${first}: ${still}`,
        `The flow "${signIn}" failed at ${then}.`,
        "  Maestro's reason: Assertion is false: id: notes-empty is visible",
        `::error title=${title}::At ${then}: Assertion is false: id: notes-empty is visible`,
        '',
      ].join('\n')
    );
  });

  it("escapes the colons and commas of a flow's name, and the line breaks and percent signs of a reason, in the note, and indents the reason's other lines in the log", () => {
    const flow = 'Sign in: 100%, then sign out';
    const ran = shown(
      home({
        [flow]: [
          {
            kind: 'runScriptCommand',
            depth: 0,
            status: 'FAILED',
            seconds: 2,
            error: 'TypeError: 50% of\nthe script failed',
          },
        ],
      })
    );

    expect(ran.stdout).toContain(
      `The flow "${flow}" failed at step 1, runScript, after 2 s.\n  Maestro's reason: TypeError: 50% of\n  the script failed\n`
    );
    expect(ran.stdout).toContain(
      '::error title=Sign in%3A 100%25%2C then sign out::At step 1, runScript, after 2 s: TypeError: 50%25 of%0Athe script failed\n'
    );
  });

  it('says that a record could not be read, and goes on with the other flows', () => {
    const ran = shown(
      home({
        'A flow whose record broke': '[{"command": ',
        [parts]: [{ kind: 'tapOnElement', depth: 0, status: 'FAILED', seconds: 1, error: 'Gone' }],
      })
    );

    expect(ran.code).toBe(0);
    expect(ran.stdout).toContain(
      'The record of the flow "A flow whose record broke" could not be read.\n'
    );
    expect(ran.stdout).toContain(
      `The flow "${parts}" failed at step 1, tapOnElement, after 1 s.\n`
    );
  });

  it('says when no flow recorded a failed step, as when the app did not build, and passes', () => {
    const ran = shown(home({}));

    expect(ran.code).toBe(0);
    expect(ran.stdout).toBe(
      'No flow recorded a failed step, so the job failed before the flows or outside them. The lines above say where.\n'
    );
  });
});

describe('the release', () => {
  it('runs after the gate, and only on a push to main', () => {
    expect(job(caller, 'release')).toContain('needs: [check]');
    expect(job(caller, 'release')).toContain("if: github.event_name == 'push'");
  });

  it('lets only the Version job write to the repo', () => {
    expect(job(release, 'version')).toContain('contents: write');
    expect(job(release, 'pack')).not.toContain('write');
    expect(job(release, 'publish')).not.toContain('contents: write');
  });

  it('lets only the Publish job ask for the proof npm trusts, in the environment named release', () => {
    expect(job(release, 'publish')).toContain('id-token: write');
    expect(job(release, 'publish')).toContain('environment: release');
    expect(job(release, 'version')).not.toContain('id-token');
    expect(job(release, 'pack')).not.toContain('id-token');
  });

  it('installs no dependency in the job that can publish', () => {
    expect(job(release, 'publish')).not.toContain('pnpm');
  });

  it('hands npm each tarball as a path, which npm would otherwise read as a repo on GitHub', () => {
    expect(job(release, 'publish')).toContain('for tarball in ./out/*.tgz; do');
  });

  it('gives npm seven minutes to show a version that an earlier run handed in', () => {
    expect(job(release, 'version')).toContain('zigordev release plan --settle 420');
  });

  it('tags nothing while no package is public', () => {
    expect(job(release, 'version')).toContain("if: steps.packages.outputs.public != '0'");
  });
});

describe('the Publish job', () => {
  const script = stepScript(release, 'Publish each package that npm lacks');
  const api = '@zigordev/api@1.63.3';
  const auth = '@zigordev/auth@1.63.3';
  const apiFile = './out/zigordev-api-1.63.3.tgz';
  const authFile = './out/zigordev-auth-1.63.3.tgz';
  const folders: string[] = [];

  afterEach(() => {
    for (const folder of folders.splice(0)) {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  function packed(...ids: readonly string[]): string {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), 'zigordev-release-')));
    folders.push(folder);
    mkdirSync(join(folder, 'out'));
    for (const id of ids) {
      const name = id.slice(0, id.lastIndexOf('@'));
      const version = id.slice(id.lastIndexOf('@') + 1);
      const staging = mkdtempSync(join(folder, 'staging-'));
      mkdirSync(join(staging, 'package'));
      writeFileSync(join(staging, 'package', 'package.json'), JSON.stringify({ name, version }));
      const file = `${name.slice(1).replace('/', '-')}-${version}.tgz`;
      execFileSync('tar', ['-czf', join(folder, 'out', file), '-C', staging, 'package']);
    }
    return folder;
  }

  function publishes(ran: StepRun): string[] {
    return ran.calls
      .filter((call) => call.tool === 'npm' && call.args[0] === 'publish')
      .map((call) => call.args[1] ?? '');
  }

  function said(ran: StepRun): string {
    return `${ran.stdout}\n${ran.stderr}`;
  }

  it('hands npm each package it lacks and skips one it has, so the failed jobs can run again', () => {
    const ran = runStep(script, { cwd: packed(api, auth), env: {}, scenario: { onNpm: [api] } });

    expect(ran.code, said(ran)).toBe(0);
    expect(publishes(ran)).toEqual([authFile]);
    expect(ran.calls).toContainEqual({
      tool: 'npm',
      args: ['publish', authFile, '--access', 'public'],
    });
    expect(ran.stdout).toContain(`npm already has ${api}, so it is skipped.`);
  });

  it('counts a version that npm says it took before as done, since npm shows a new version only minutes later', () => {
    const ran = runStep(script, {
      cwd: packed(api, auth),
      env: {},
      scenario: { publishes: { 'zigordev-api-1.63.3.tgz': ['taken'] } },
    });

    expect(ran.code, said(ran)).toBe(0);
    expect(publishes(ran)).toEqual([apiFile, authFile]);
    expect(ran.stdout).toContain(`npm already has ${api}, so it is skipped.`);
  });

  it("tries a package again after 30 seconds when Sigstore's transparency log fails, as it did on 2026-12-11", () => {
    const ran = runStep(script, {
      cwd: packed(api, auth),
      env: {},
      scenario: { publishes: { 'zigordev-api-1.63.3.tgz': ['tlog', 'tlog', 'published'] } },
    });

    expect(ran.code, said(ran)).toBe(0);
    expect(publishes(ran)).toEqual([apiFile, apiFile, apiFile, authFile]);
    expect(ran.seconds).toBe(60);
  });

  it('gives up after five tries at a fault that lasts, and names the package', () => {
    const ran = runStep(script, {
      cwd: packed(api, auth),
      env: {},
      scenario: { publishes: { 'zigordev-api-1.63.3.tgz': ['unavailable'] } },
    });

    expect(ran.code).toBe(1);
    expect(publishes(ran)).toEqual(Array.from({ length: 5 }, () => apiFile));
    expect(ran.seconds).toBe(120);
    expect(ran.stdout).toContain(`npm did not take ${api}, for the reason above.`);
  });

  it('stops at once when npm refuses for a reason that does not pass', () => {
    const ran = runStep(script, {
      cwd: packed(api, auth),
      env: {},
      scenario: { publishes: { 'zigordev-api-1.63.3.tgz': ['refused'] } },
    });

    expect(ran.code).toBe(1);
    expect(publishes(ran)).toEqual([apiFile]);
    expect(ran.seconds).toBe(0);
    expect(said(ran)).toContain('npm error code ENEEDAUTH');
  });
});
