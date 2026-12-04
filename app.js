import {keypair,publicFile,signRecord,check,digest,buildBytes} from './core.js';
const el = id => document.getElementById(id);
const cases = {
  quote: {title:'Purchase quote',ref:'FB–024',item:'Packing cases',sender:'Fubar Supply',receiver:'Lakitu Works',other:'Plover Supply',amount:'$480',detail:'12 cases at $40 each',label:'Received unit price ($)',value:40},
  limit: {title:'Travel instruction',ref:'MF–015',item:'Train ticket allowance',sender:'Mallow',receiver:'Finch',other:'Reed',amount:'$150',detail:'Maximum spend for one journey',label:'Received spending limit ($)',value:150},
  release: {title:'Release approval',ref:'KF–140',item:'Kestrel Foundry',sender:'Lark Review',receiver:'Kestrel Deploy',other:'Rook Review',amount:'v1.4.0',detail:'Approval bound to the SHA-256 build digest',label:'Build to check',value:0}
};
let type='quote', envelope, expected;
const c=()=>cases[type];
const algorithm=()=>el('alg').value;
const release=()=>type==='release';
const setText=(id,value)=>{el(id).textContent=value;};
function status(message,state='pending'){
  setText('result',message); el('result').dataset.state=state;
}
function sampleRecord(value,sha){
  const base={type,sender:c().sender,receiver:c().receiver};
  if(release()) return {...base,sha256:sha};
  if(type==='quote') return {...base,units:12,unitPriceUSD:value};
  return {...base,maxSpendUSD:value};
}
function received(){
  if(!envelope) throw Error('Sign the original first.');
  if(release()) return envelope;
  if(!el('value').validity.valid || el('value').value==='') throw Error('Enter a whole dollar amount from 0 to 999999.');
  const msg=JSON.parse(envelope.message);
  msg.record=sampleRecord(el('value').valueAsNumber);
  return {...envelope,message:JSON.stringify(msg)};
}
function updateCopy(){
  const amount=el('value').valueAsNumber;
  setText('received',release()?'The selected file is hashed when you verify.':Number.isFinite(amount)?(type==='quote'?'Received total · $'+(12*amount).toLocaleString():'Received limit · $'+amount.toLocaleString()):'Enter an amount.');
}
function setup(){
  envelope=expected=null;
  const entry=c();
  for(const id of ['title','ref','item','amount','detail']) setText(id,entry[id]);
  setText('parties',entry.sender+' to '+entry.receiver); setText('expect','Expected signer · '+entry.sender);
  setText('sign','Sign '+({quote:'quote',limit:'instruction',release:'approval'}[type]));
  setText('alternate','Sign copy as '+entry.other); setText('signed','');
  setText('editLabel',entry.label); el('editLabel').htmlFor=release()?'build':'value';
  el('value').value=entry.value; el('build').value='0'; el('value').hidden=release(); el('build').hidden=!release();
  el('exportBuild').hidden=!release();
  for(const id of ['verify','alternate','exportKey','exportRecord','value','build']) el(id).disabled=true;
  updateCopy(); status('Waiting for the sender’s signature.');
  document.querySelectorAll('[data-case]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.case===type)));
}
for(const b of document.querySelectorAll('[data-case]')) b.onclick=()=>{type=b.dataset.case;setup();};
el('alg').onchange=setup;
for(const id of ['value','build']) el(id).oninput=()=>{updateCopy();status('Changed since last check. Verify the received copy.');};
function action(id,fn){
  el(id).onclick=async()=>{try{await fn();}catch(e){status(e.message,'fail');}};
}
const originalBuildHash=digest(buildBytes(0));
action('sign',async()=>{
  const sha=await originalBuildHash;
  setup();
  const keys=keypair(algorithm());
  expected=publicFile(algorithm(),keys);
  envelope=signRecord(algorithm(),keys,sampleRecord(c().value,sha));
  keys.secretKey.fill(0);
  for(const id of ['verify','alternate','exportKey','exportRecord','value','build']) el(id).disabled=false;
  setText('signed','Signed using '+algorithm()+' · '+atob(envelope.signature).length.toLocaleString()+' signature bytes');
  status('Ready to verify.'); 
});
action('alternate',()=>{
  const record=JSON.parse(received().message).record;
  const keys=keypair(algorithm());
  envelope=signRecord(algorithm(),keys,record);
  keys.secretKey.fill(0);
  status('Received a new signature from '+c().other+'. Verify against the expected key.');
});
function report(r,matches){
  const lines=[r.valid?'Signature verified.':'Signature failed.',r.trusted?'Signer key matches the expected key.':'Signer key differs from the expected key.'];
  if(matches!==null) lines.push(matches?'Build digest matches the approval.':'Build digest differs from the approval.');
  return lines.join('\n');
}
action('verify',async()=>{
  const r=check(received(),expected);
  const matches=release()?await digest(buildBytes(Number(el('build').value)))===r.record.sha256:null;
  status(report(r,matches),r.valid && r.trusted && matches!==false?'pass':'fail');
});
function download(name,content){
  const a=document.createElement('a'); const url=URL.createObjectURL(new Blob([content]));
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
action('exportRecord',()=>download('record.json',JSON.stringify(received(),null,2)));
action('exportKey',()=>download('expected-key.json',JSON.stringify(expected,null,2)));
action('exportBuild',()=>download('build.txt',buildBytes(Number(el('build').value))));
for (const id of ['fileRecord','fileKey','fileBuild']) {
  el(id).onchange = () => {
    setText('fileResult','Files changed. Verify again.');
  };
}
el('importVerify').onclick=async()=>{
  try{
    const labels = {fileRecord:'signed record (record.json)', fileKey:'expected public key (expected-key.json)', fileBuild:'build file for this release approval'};
    const file = id => {
      const selected = el(id).files[0];
      if (!selected) throw Error('Select the ' + labels[id] + '.');
      if (selected.size > 1048576) throw Error(selected.name + ' exceeds the 1 MiB limit.');
      return selected;
    };
    const [record,key]=await Promise.all(['fileRecord','fileKey'].map(async id=>JSON.parse(await file(id).text())));
    if (record.format === 'signing-lab-key/1') throw Error('The signed-record field contains a public key. Choose record.json there.');
    if (typeof key.message === 'string') throw Error('The public-key field contains a signed record. Choose expected-key.json there.');
    const r=check(record,key);
    const matches=r.record.type==='release'?await digest(await file('fileBuild').arrayBuffer())===r.record.sha256:null;
    setText('fileResult',report(r,matches));
  }catch(e){setText('fileResult','Could not verify files. '+e.message);}
};
setup();
