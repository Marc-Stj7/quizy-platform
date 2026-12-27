// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const workflows = readdirSync('.github/workflows').map((name) => ({
  name,
  text: read(`.github/workflows/${name}`),
}));

/** Découpe un workflow en jobs (2 espaces), puis chaque job en étapes (6 espaces). */
function jobsOf(text) {
  const [, ...parts] = text.slice(text.indexOf('\njobs:')).split(/\n {2}(?=[\w-]+:\n)/);
  return parts.map((part) => ({
    name: part.slice(0, part.indexOf(':')),
    steps: part.split(/\n {6}(?=- )/).slice(1),
  }));
}

const stepsUsing = (action) =>
  workflows.flatMap(({ name, text }) =>
    jobsOf(text)
      .map((job) => ({
        job: `${name} › ${job.name}`,
        steps: job.steps.filter((step) => step.includes(`uses: ${action}@`)),
      }))
      .filter(({ steps }) => steps.length > 0),
  );

const cacheDir = (step) => step.match(/^ +cache-dir: (.+)$/m)?.[1];

describe('CI : base de vulnérabilités de Trivy (P07)', () => {
  const jobs = stepsUsing('aquasecurity/trivy-action');

  it('trouve les quatre jobs qui lancent Trivy', () => {
    expect(jobs.map(({ job }) => job)).toEqual([
      'ci.yml › sca',
      'ci.yml › iac',
      'ci.yml › image',
      'security-scheduled.yml › trivy-main',
    ]);
  });

  it.each(jobs)('$job : seule la première étape recharge le cache', ({ steps }) => {
    const [first, ...others] = steps;
    expect(first).not.toMatch(/cache: 'false'|skip-setup-trivy/);
    for (const step of others) {
      expect(step).toContain("cache: 'false'");
      expect(step).toContain("skip-setup-trivy: 'true'");
      expect(cacheDir(step)).toBe(cacheDir(first));
    }
  });

  it('iac, qui ne lit pas la base, a son propre cache', () => {
    const own = jobs.filter(({ steps }) => cacheDir(steps[0]));
    expect(own.map(({ job }) => job)).toEqual(['ci.yml › iac']);
  });
});

describe('CI : image ZAP figée (P10)', () => {
  it('donne la même version et la même empreinte partout', () => {
    const images = stepsUsing('zaproxy/action-baseline').flatMap(({ steps }) =>
      steps.map((step) => step.match(/^ +docker_name: '(.+)'$/m)?.[1]),
    );
    expect(images).toHaveLength(2);
    expect(new Set(images).size).toBe(1);
    expect(images[0]).toMatch(/^ghcr\.io\/zaproxy\/zaproxy:\d+\.\d+\.\d+@sha256:[0-9a-f]{64}$/);
  });
});

describe('Dependabot', () => {
  const [, ...entries] = read('.github/dependabot.yml').split(/\n {2}- package-ecosystem: /);

  it.each(entries.map((text) => ({ name: text.split('\n')[0], text })))(
    '$name : attend 7 jours avant de proposer une version',
    ({ text }) => {
      expect(text).toMatch(/^ {4}cooldown: \{ default-days: 7 \}/m);
    },
  );
});
