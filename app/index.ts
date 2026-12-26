import {readFile} from 'node:fs/promises';
import path from 'node:path';

import type {ExtensionAPI} from '@earendil-works/pi-coding-agent';

export default async function agents(pi: ExtensionAPI): Promise<void> {
  const file = path.join(import.meta.dirname, 'context', 'instructions.md');
  const content = await readFile(file, 'utf8');

  pi.on('before_agent_start', ({systemPromptOptions}) => {
    systemPromptOptions.contextFiles.unshift({path: file, content});
  });
}
