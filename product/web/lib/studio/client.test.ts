import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const HERE = dirname(fileURLToPath(import.meta.url));

/** Everything a file brings into the browser: what is left of its imports once the types are gone, followed all the way down. */
function brought(file: string, seen = new Set<string>()): Set<string> {
  if (seen.has(file)) return seen;
  seen.add(file);
  const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, verbatimModuleSyntax: true },
  });
  for (const { fileName } of ts.preProcessFile(outputText).importedFiles) {
    if (fileName.startsWith('.')) brought(join(dirname(file), fileName), seen);
    else seen.add(fileName);
  }
  return seen;
}
const names = (file: string) =>
  [...brought(join(HERE, file))].map((one) => one.replace(`${HERE}/`, '')).sort();

describe('what a browser loads', () => {
  it('takes only the types of the calls, never a call or a check', () => {
    expect(names('call.ts')).toEqual(['call.ts']);
    expect(names('draft.ts')).toEqual(['@hrizzup/page', 'call.ts', 'draft-box.ts', 'draft.ts']);
  });

  it('sees a server file that slips in', () => {
    expect(names('handle.ts')).toContain('node:crypto');
  });
});
