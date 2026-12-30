import assert from 'node:assert/strict';
import test from 'node:test';
import { parseDockerReferenceInventory,collectDockerReferences } from '../src/infrastructureLifecycle/dockerInventory.js';
const a='sha256:'+'a'.repeat(64),b='sha256:'+'b'.repeat(64);
test('Docker tag aliases are counted without inventing reclaimable bytes or permission',()=>{
  const result=parseDockerReferenceInventory([a+'\trepo\tcurrent',a+'\trepo\told',a+'\trepo\told',b+'\t<none>\t<none>'].join('\n'),1);
  assert.deepEqual(result,{status:'OBSERVED',observedAtMs:1,uniqueImageIds:2,taggedReferences:2,
    imagesWithMultipleTags:1,additionalTagReferences:1,untaggedImageIds:1,digestOnlyReferences:0,
    governedDeploy:{deployReferences:0,rollbackReferences:0,uniqueImageIds:0},
    physicalReclaimableBytes:null,deletionAllowed:false,writesPerformed:false});
});
test('Docker inventory rejects ambiguous references, truncated output and malformed IDs',()=>{
  // `reason` keeps the published code for existing clients; `detail` names the exact defect,
  // because the shared code hid the live cause on S1 and S2.
  for(const [value,reason] of [
    [a+'\tr\tt\n'+b+'\tr\tt','REFERENCE_CONFLICT'],['short\tr\tt','MALFORMED_ROW'],
    [a+'\tr\tt\n...[sortie plafonnée par le MCP]','OUTPUT_TRUNCATED'],[a+'\t<none>\tt','MALFORMED_ROW'],
    [Array(1501).fill(a+'\t<none>\t<none>').join('\n'),'ROW_LIMIT_EXCEEDED']
  ] as const)assert.deepEqual(parseDockerReferenceInventory(value,1),reason==='REFERENCE_CONFLICT'
    ?{status:'UNVERIFIED',reason,writesPerformed:false}
    :{status:'UNVERIFIED',reason:'INVENTORY_UNVERIFIED',detail:reason,writesPerformed:false});
});
test('Docker read uses bounded fixed command, refuses transport failures',async()=>{
  const result=await collectDockerReferences('s1',async(host,command,timeout,max)=>{
    assert.equal(host,'s1');assert.match(command,/^docker image ls --all --no-trunc --format /);
    assert.equal(timeout,15000);assert.equal(max,200000);
    return {stdout:a+'\tr\tt\n',stderr:'',code:0};
  },()=>1);
  assert.equal(result.status,'OBSERVED');
  assert.equal((await collectDockerReferences('s1',async()=>({stdout:'',stderr:'unavailable',code:1}),()=>1)).status,'UNVERIFIED');
});

test('A digest-pinned image is a valid reference and does not void the inventory',()=>{
  // Real `docker image ls` output after `docker pull hello-world@sha256:...` (Docker 29.10.2).
  const result=parseDockerReferenceInventory([a+'\thello-world\t<none>',b+'\tapp\tlocal'].join('\n'),1);
  assert.equal(result.status,'OBSERVED');
  if(result.status!=='OBSERVED')return;
  assert.equal(result.uniqueImageIds,2);
  assert.equal(result.taggedReferences,1);
  assert.equal(result.digestOnlyReferences,1);
  assert.equal(result.untaggedImageIds,0);
  assert.equal(result.deletionAllowed,false);
});
test('Governed deploy and rollback tags are counted per image and stay protected',()=>{
  const repo='wealthtech-mcp-ssh-bridge';
  const result=parseDockerReferenceInventory([
    a+'\t'+repo+'\tdeploy-'+'1'.repeat(40),a+'\t'+repo+'\trollback-job-2',b+'\t'+repo+'\tdeploy-'+'2'.repeat(40),
    b+'\t'+repo+'\tlocal',b+'\tother\tdeploy-'+'3'.repeat(40)
  ].join('\n'),1);
  assert.equal(result.status,'OBSERVED');
  if(result.status!=='OBSERVED')return;
  assert.deepEqual(result.governedDeploy,{deployReferences:2,rollbackReferences:1,uniqueImageIds:2});
  assert.equal(result.physicalReclaimableBytes,null);assert.equal(result.deletionAllowed,false);
});
test('An inventory the size of the governed deploy history fits the bounded read',()=>{
  // 400 deployments, two tags each: over the former 100 kB cap, under the transport maximum.
  const rows=Array.from({length:400},(_,i)=>{
    const id='sha256:'+i.toString(16).padStart(64,'0'),sha=i.toString(16).padStart(40,'0');
    return id+'\twealthtech-mcp-ssh-bridge\tdeploy-'+sha+'\n'+id+'\twealthtech-mcp-ssh-bridge\trollback-00000000-0000-4000-8000-'+i.toString(16).padStart(12,'0');
  }).join('\n');
  assert.ok(Buffer.byteLength(rows)>100_000&&Buffer.byteLength(rows)<200_000);
  assert.equal(parseDockerReferenceInventory(rows,1).status,'OBSERVED');
});
