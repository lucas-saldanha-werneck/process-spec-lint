// Checks a business-process spec (markdown) for the gaps that usually
// hurt an automation later: no owner, no exceptions, no human check, no metric.

export const SECTIONS = [
  { key: 'goal', names: ['goal', 'objective', 'purpose'], level: 'error' },
  { key: 'owner', names: ['owner', 'process owner'], level: 'error' },
  { key: 'trigger', names: ['trigger', 'starts when'], level: 'error' },
  { key: 'inputs', names: ['inputs', 'input data'], level: 'error' },
  { key: 'steps', names: ['steps', 'process', 'flow'], level: 'error' },
  { key: 'exceptions', names: ['exceptions', 'edge cases', 'failure cases'], level: 'error' },
  { key: 'human', names: ['human review', 'human in the loop', 'approval'], level: 'warn' },
  { key: 'metric', names: ['success metric', 'success metrics', 'metrics'], level: 'error' },
  { key: 'day2', names: ['day 2', 'monitoring', 'handoff', 'operations'], level: 'warn' },
];

const VAGUE = ['etc', 'asap', 'as needed', 'somehow', 'and so on', 'tbd', 'as appropriate'];
const AI_WORDS = /\b(llm|ai|model|gpt|claude|classif\w+|extract\w*|summari[sz]\w*|agent)\b/i;

export function parseSections(md) {
  const sections = new Map();
  let current = null;
  for (const line of md.split(/\r?\n/)) {
    const m = /^#{1,4}\s+(.+?)\s*$/.exec(line);
    if (m) {
      current = m[1].toLowerCase().replace(/[:*]/g, '').trim();
      if (!sections.has(current)) sections.set(current, []);
    } else if (current) {
      sections.get(current).push(line);
    }
  }
  return new Map([...sections].map(([k, v]) => [k, v.join('\n').trim()]));
}

function findSection(sections, names) {
  for (const [title, body] of sections) {
    if (names.some((n) => title === n || title.startsWith(n))) return { title, body };
  }
  return null;
}

function listItems(body) {
  return body.split('\n').filter((l) => /^\s*([-*]|\d+[.)])\s+\S/.test(l));
}

export function lint(md) {
  const sections = parseSections(md);
  const findings = [];
  const add = (level, code, message) => findings.push({ level, code, message });
  const found = {};

  for (const s of SECTIONS) {
    const hit = findSection(sections, s.names);
    found[s.key] = hit;
    if (!hit) add(s.level, `missing-${s.key}`, `No "${s.names[0]}" section.`);
    else if (hit.body.length < 10) add('warn', `empty-${s.key}`, `Section "${hit.title}" is empty or too short.`);
  }

  if (found.exceptions && listItems(found.exceptions.body).length < 2)
    add('warn', 'thin-exceptions', 'Fewer than 2 exceptions listed. Real processes have more than one way to fail.');

  if (found.metric && !/\d/.test(found.metric.body))
    add('error', 'metric-no-number', 'Success metric has no number. How will anyone know it worked?');

  if (found.steps) {
    const steps = listItems(found.steps.body);
    if (steps.length < 3) add('warn', 'few-steps', `Only ${steps.length} step(s) listed.`);
    const usesAi = steps.some((s) => AI_WORDS.test(s));
    if (usesAi && !found.human)
      add('error', 'ai-without-human', 'A step uses AI, but there is no human review section.');
  }

  const lower = md.toLowerCase();
  for (const w of VAGUE) {
    const re = new RegExp(`\\b${w.replace(/ /g, '\\s+')}\\b`, 'i');
    if (re.test(lower)) add('warn', 'vague-word', `Vague wording: "${w}". Replace it with something a builder can test.`);
  }
  return findings;
}

export function score(findings) {
  const errors = findings.filter((f) => f.level === 'error').length;
  const warns = findings.filter((f) => f.level === 'warn').length;
  return Math.max(0, 100 - errors * 15 - warns * 5);
}

export function report(name, findings) {
  const lines = [`## ${name} — score ${score(findings)}/100`];
  if (!findings.length) lines.push('No findings.');
  for (const f of findings) lines.push(`- **${f.level}** \`${f.code}\`: ${f.message}`);
  return lines.join('\n');
}
