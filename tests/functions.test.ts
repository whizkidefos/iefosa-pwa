import assert from 'node:assert/strict';
import test from 'node:test';
import ts from 'typescript';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

test('Vercel web typecheck does not traverse Cloud Functions or its tests', () => {
  const config = ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
  const host = ts.createCompilerHost(parsed.options);
  const readFile = host.readFile;
  const fileExists = host.fileExists;
  const nestedDependency = (file: string) => file.replaceAll('\\', '/').includes('/functions/node_modules/');
  host.readFile = (file) => nestedDependency(file) ? undefined : readFile(file);
  host.fileExists = (file) => !nestedDependency(file) && fileExists(file);
  const program = ts.createProgram(parsed.fileNames, parsed.options, host);
  const missing = ts.getPreEmitDiagnostics(program).filter((diagnostic) => diagnostic.code === 2307).map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'));
  assert.deepEqual(missing, [], 'Web types must resolve without the nested Functions installation');
  const leaked = program.getSourceFiles().map((file) => path.relative(root, file.fileName).replaceAll('\\', '/')).filter((file) => file.startsWith('functions/') && !file.includes('node_modules/'));
  assert.deepEqual(leaked, [], 'Vercel only installs the root package; Functions must have a separate compilation boundary');
});
