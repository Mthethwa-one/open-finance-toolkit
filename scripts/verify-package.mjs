import {mkdtempSync,mkdirSync,rmSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root=process.cwd(), scratch=mkdtempSync(join(tmpdir(),'oft-package-'));
const npm=process.platform==='win32'?'npm.cmd':'npm';
const npmCache=process.env.npm_config_cache??join(scratch,'npm-cache');
const run=(args,cwd=root)=>execFileSync(npm,args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe'],env:{...process.env,npm_config_cache:npmCache}});
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const toolchain={node:process.version,npm:run(['--version']).trim(),platform:process.platform,arch:process.arch};
try{
 const pack=folder=>{
  const dest=join(scratch,folder);mkdirSync(dest);
  rmSync(resolve(root,'dist'),{recursive:true,force:true});
  run(['run','build']);
  const [metadata]=JSON.parse(run(['pack','--json','--ignore-scripts','--pack-destination',dest]));
  assert.ok(metadata.files.every(f=>f.path.startsWith('dist/')||['package.json','README.md','LICENSE'].includes(f.path)));
  assert.ok(metadata.files.some(f=>f.path==='dist/index.d.ts'));
  const files=metadata.files.map(f=>({path:f.path,bytes:f.size,sha256:hash(resolve(root,f.path))})).sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
  return {archive:join(dest,metadata.filename),files};
 };
 const first=pack('first'),second=pack('second');
 assert.equal(hash(first.archive),hash(second.archive),'Package must be reproducible across two clean builds');
 assert.deepEqual(first.files,second.files,'Package input content must be reproducible');
 const consumer=join(scratch,'consumer');mkdirSync(consumer);writeFileSync(join(consumer,'package.json'),JSON.stringify({name:'fictional-consumer',version:'0.0.0',private:true,type:'module'}));
 run(['install','--ignore-scripts','--offline','--no-audit','--no-fund','--package-lock=false',first.archive],consumer);
 const check="import assert from 'node:assert/strict';import {validateJournal,zaVatEstimate,reconcileGrouped} from 'open-finance-toolkit';assert.equal(validateJournal({id:'demo',postings:[{account:'a',debit:1n,credit:0n},{account:'b',debit:0n,credit:1n}]}).debit,1n);assert.equal(zaVatEstimate(10000n,'2026-12-01',false).vat,1500n);assert.equal(reconcileGrouped([],[]).matches.length,0);";
 writeFileSync(join(consumer,'check.mjs'),check);execFileSync(process.execPath,['check.mjs'],{cwd:consumer,stdio:'inherit'});
 console.log('Clean consumer import and reproducible package SHA-256: '+hash(first.archive));
 console.log('Package verification diagnostics: '+JSON.stringify({toolchain,archiveSha256:hash(first.archive),inputFileManifest:first.files}));
}finally{rmSync(scratch,{recursive:true,force:true});}
