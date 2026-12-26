import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const script = fileURLToPath(new URL('./check.mjs',import.meta.url));
function compare(left,right) {
  const dir=mkdtempSync(join(tmpdir(),'contract-'));
  const before=join(dir,'before.json'), after=join(dir,'after.json');
  try {
    writeFileSync(before,left);
    writeFileSync(after,right);
    return spawnSync(process.execPath,[script,before,after],{encoding:'utf8'});
  } finally {rmSync(dir,{recursive:true,force:true});}
}
test('matches ordinary keys regardless of key order',() => {
  assert.equal(compare('{"a":{"x":1,"y":2},"b":3}','{"b":3,"a":{"y":2,"x":1}}').status,0);
});
test('reports a resolved color becoming null',() => {
  const r=compare('{"color":"rust","control":42}','{"color":null,"control":42}');
  assert.equal(r.status,1);
  assert.equal(r.stderr.trim(),'"color" differs: "rust" -> null');
});
test('missing, extra and mismatched value types are reported',() => {
  const r=compare('{"a":null,"b":1}','{"c":null,"b":"1"}');
  assert.equal(r.status,1);
  assert.equal(r.stderr.trim(),'"a" missing in build\n"b" differs: 1 -> "1"\n"c" unexpected in build');
});
test('rejects malformed JSON, primitive or array roots, or empty contracts',() => {
  for (const s of ['{','[]','null','true','{}']) assert.equal(compare('{}',s).status,2);
});
test('handles own __proto__ without mistaking it for an inherited field',() => {
  const r=compare('{"__proto__":{"p":1}}','{"control":true}');
  assert.equal(r.status,1);
  assert.match(r.stderr,/"__proto__" missing in build/);
});
test('requires exactly two paths',() => {
  assert.equal(spawnSync(process.execPath,[script],{encoding:'utf8'}).status,2);
});
