import {readFileSync} from 'node:fs';
import {check,digest} from './core.js';
try {
  const [record,key,artifact] = process.argv.slice(2);
  if (!key) throw Error('Usage: node verify.js record.json expected-key.json [artifact]');
  const json = path => JSON.parse(readFileSync(path,'utf8'));
  const result = check(json(record),json(key));
  console.log('Signature',result.valid,' | Expected key',result.trusted);
  let ok = result.valid && result.trusted;
  if (result.record.type === 'release') {
    if (!artifact) throw Error('Supply the build file to check the release approval.');
    const matches = await digest(readFileSync(artifact)) === result.record.sha256;
    console.log('Build digest matches',matches);
    ok &&= matches;
  }
  process.exitCode = ok ? 0 : 1;
} catch (error) { console.error(error.message); process.exitCode = 2; }
