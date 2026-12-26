import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

function load(file) {
  const value = JSON.parse(readFileSync(file, 'utf8'));
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Expected a JSON object in ' + file);
  }
  return value;
}

try {
  const [, , baseline, built, ...extra] = process.argv;
  if (!baseline || !built || extra.length) {
    throw new Error('Usage: node check.mjs baseline.json built.json');
  }
  const before = load(baseline);
  const after = load(built);
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort();
  if (keys.length === 0) throw new Error('Empty contracts cannot establish parity.');
  const diagnostics = [];
  for (const key of keys) {
    const label = JSON.stringify(key);
    if (!Object.hasOwn(after, key)) diagnostics.push(label + ' missing in build');
    else if (!Object.hasOwn(before, key)) diagnostics.push(label + ' unexpected in build');
    else if (!isDeepStrictEqual(before[key], after[key])) {
      diagnostics.push(label + ' differs: ' + JSON.stringify(before[key]) + ' -> ' + JSON.stringify(after[key]));
    }
  }
  if (diagnostics.length) {
    console.error(diagnostics.join('\n'));
    process.exitCode = 1;
  } else console.log('Contract matches (' + keys.length + ' keys).');
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
