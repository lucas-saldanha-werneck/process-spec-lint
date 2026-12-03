# process-spec-lint

Independent demo, not affiliated with FullStack.

A small command-line check for business-process specs written in markdown. Before anyone builds an automation or an AI workflow, the spec should say who owns it, what starts it, what can go wrong, where a person checks the output, and how to tell it worked. This tool reads a spec and lists what is missing.

I wrote it after reading a job description for an embedded AI consultant role. The work starts with mapping a process and writing a spec, so I built the checklist I would want to run on my own specs.

## Run it

Needs Node 20 or newer. No dependencies.

```
node src/cli.js examples/invoice-intake.md examples/lead-routing.md examples/weekly-report.md
```

It prints a score out of 100 and a list of findings per file. The exit code is 1 if any file has an error, 0 otherwise.

## What it checks

Sections it looks for (by heading): goal, owner, trigger, inputs, steps, exceptions, human review, success metric, and day 2 (monitoring and handoff).

Rules on content:

- The success metric must contain a number.
- The exceptions section should list at least two cases.
- If a step mentions an LLM, AI, a model or an agent, a human review section must exist.
- A spec with fewer than three steps gets a warning.
- Vague words such as "etc", "asap", "as needed" and "tbd" get a warning.

Each error costs 15 points and each warning costs 5.

## Examples

The three files in `examples/` are invented. They are not from any real client. One is complete, one has many gaps, one is in the middle.

## Tests

```
npm test
```

The tests run offline with `node --test`. GitHub Actions runs them on every push.

## What was tested

- Heading parsing, including case and trailing colons.
- A complete example scores 100 with no errors.
- The gappy example triggers six specific findings.
- The "AI step without human review" rule fires on the weekly report example.
- Empty input reports missing sections and scores 0.
- Vague words match whole words only.

## What was not tested

- Real specs from real projects. Only three invented examples were used.
- Headings in other languages. The section names are English only.
- Specs that are not markdown (Word, Confluence, slides).
- Whether the score predicts anything. The weights are my own guess.
- The AI-word detection is a keyword list. It will miss some AI steps and flag some non-AI steps.
