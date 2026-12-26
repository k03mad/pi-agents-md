import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {test} from 'node:test';

import type {ExtensionAPI} from '@earendil-works/pi-coding-agent';

import agents from '../app/index.ts';

test('registers the before_agent_start hook', async t => {
  const on = t.mock.fn();
  await agents({on} as unknown as ExtensionAPI);
  const [name] = on.mock.calls[0]?.arguments ?? [];

  assert.equal(name, 'before_agent_start');
});

const project = {path: 'AGENTS.md', content: 'Local instructions'};
const global = {path: '/home/user/AGENTS.md', content: 'Global instructions'};

for (const existing of [[], [project], [global, project]]) {
  test(`prepends bundled instructions to ${existing.length} context files`, async t => {
    const on = t.mock.fn();
    await agents({on} as unknown as ExtensionAPI);
    const [, start] = on.mock.calls[0]?.arguments ?? [];
    const file = path.resolve(import.meta.dirname, '../app/context/instructions.md');

    const content = await readFile(file, 'utf8');

    assert.ok(content.trim());

    const contextFiles = structuredClone(existing);
    start({systemPromptOptions: {contextFiles}});
    assert.deepEqual(contextFiles, [{path: file, content}, ...existing]);
  });
}
