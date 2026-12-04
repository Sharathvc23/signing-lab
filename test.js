import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {keypair,publicFile,signRecord,check,digest,buildBytes,suites} from './core.js';
for(const algorithm of suites.keys()){
  for(const type of ['limit','quote','release']){
    test(algorithm+' / '+type,async()=>{
      const keys=keypair(algorithm);
      const key=publicFile(algorithm,keys);
      const record={type, value:150};
      if(type==='release') record.sha256=await digest(buildBytes(0));
      const envelope=signRecord(algorithm,keys,record);
      const valid=check(envelope,key);
      assert.ok(valid.valid && valid.trusted);
      assert.equal(check({...envelope,message:envelope.message+' '},key).valid,false);
      const swapped=check(signRecord(algorithm,keypair(algorithm),record),key);
      assert.ok(swapped.valid && !swapped.trusted);
      const dir=mkdtempSync(join(tmpdir(),'signing-lab-'));
      try{
        const paths=['record','key','build'].map(name=>join(dir,name));
        writeFileSync(paths[0],JSON.stringify(envelope));writeFileSync(paths[1],JSON.stringify(key));writeFileSync(paths[2],buildBytes(0));
        const run=()=>spawnSync(process.execPath,['verify.js',...paths]).status;
        assert.equal(run(),0);
        if(type==='release'){writeFileSync(paths[2],buildBytes(1));assert.equal(run(),1);}
        writeFileSync(paths[0],JSON.stringify({...envelope,message:envelope.message+' '}));assert.equal(run(),1);
      }finally{rmSync(dir,{recursive:true,force:true});}
    });
  }
}
