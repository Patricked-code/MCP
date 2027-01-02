import assert from 'node:assert/strict';
import test from 'node:test';
import { collectDataStores, parseDataStores } from '../src/infrastructureLifecycle/dataStores.js';
import { createInfrastructureLifecycleService } from '../src/infrastructureLifecycle/service.js';
import { assertReadOnlyCommand } from '../src/ssh/safety.js';

const volumes='shop_db\tshop\nshop_files\tshop\nold_cache\t\n';
const containers='shop\tpostgres:16-alpine\trunning\t5432/tcp,\tvolume:shop_db,tmpfs,\n'+
  'shop\tregistry.example:5000/shop-app:1\trunning\t3000/tcp,\tvolume:shop_files,bind,\n'+
  '\tcustom:1\texited\t\t\n';
const databases='MYSQL\t14\t9\nEND\t14\n';

test('Each volume is listed with its project and the database engine that uses it',()=>{
  const result=parseDataStores(volumes,containers,databases,5);
  assert.deepEqual(result,{status:'OBSERVED',observedAtMs:5,
    volumes:[
      {name:'old_cache',project:null,anonymous:false,mountedBy:'NONE',engines:[]},
      {name:'shop_db',project:'shop',anonymous:false,mountedBy:'DATABASE_ENGINE',engines:['POSTGRESQL']},
      {name:'shop_files',project:'shop',anonymous:false,mountedBy:'NO_ENGINE_DETECTED',engines:[]}
    ],
    engines:[{engine:'POSTGRESQL',project:'shop',containers:1,running:1,recognisedByPortOnly:0,volumes:1}],
    containers:{total:3,running:2,withHostPaths:1},
    pleskDatabases:[{engine:'MYSQL',databases:14,subscriptions:9}],
    backupCoverage:'NOT_ASSESSED',writesPerformed:false});
});
test('An engine is recognised by its image, or by its port when the image is renamed',()=>{
  const engines=(row:string)=>{
    const result=parseDataStores('',row+'\n',databases,1);
    assert.equal(result.status,'OBSERVED',row);
    return result.status==='OBSERVED'?result.engines.map(x=>x.engine):[];
  };
  for(const [row,expected] of [
    ['p\tdocker.io/library/redis:7\trunning\t6379/tcp,\t',['REDIS']],
    ['p\tvalkey/valkey:8\trunning\t\t',['REDIS']],
    ['p\tmariadb@sha256:'+'a'.repeat(64)+'\texited\t\t',['MYSQL']],
    ['p\tmysql\trunning\t3306/tcp,33060/tcp,\t',['MYSQL']],
    ['p\ttimescale/timescaledb:latest-pg16\trunning\t\t',['POSTGRESQL']],
    ['p\tmongo:7\trunning\t\t',['MONGODB']],
    ['p\tinternal/db:3\texited\t5431/tcp,5432/tcp,\t',['POSTGRESQL']],
    ['p\t0123456789ab\trunning\t6379/tcp,\t',['REDIS']],
    ['p\tinternal/cache:1\trunning\t6379,\t',['REDIS']],
    ['p\tinternal/app:3\trunning\t8080/tcp,\t',[]],
    ['p\tdpage/pgadmin4\trunning\t80/tcp,443/tcp,\t',[]],
    ['p\tprom/mysqld-exporter\trunning\t9104/tcp,\t',[]]
  ] as const)assert.deepEqual(engines(row),expected,row);
});
test('An engine guessed from a port alone is counted apart: a pooler or backup tool can declare the same port',()=>{
  const result=parseDataStores('','p\tpostgres:16\trunning\t5432/tcp,\t\np\tinternal/pooler:1\trunning\t5432/tcp,\t\n',databases,1);
  assert.equal(result.status,'OBSERVED');
  if(result.status==='OBSERVED')assert.deepEqual(result.engines,[{engine:'POSTGRESQL',project:'p',containers:2,running:2,recognisedByPortOnly:1,volumes:0}]);
});
test('A volume shared by an engine and an application stays attached to the engine',()=>{
  const result=parseDataStores('v\tp\n','p\tapp:1\trunning\t\tvolume:v,\np\tpostgres:16\texited\t\tvolume:v,\n',databases,1);
  assert.equal(result.status,'OBSERVED');
  if(result.status==='OBSERVED')assert.deepEqual(result.volumes,[{name:'v',project:'p',anonymous:false,mountedBy:'DATABASE_ENGINE',engines:['POSTGRESQL']}]);
});
test('Memory, image and folder mounts never make a host unreadable',()=>{
  const result=parseDataStores('v\tp\n','p\tapp:1\trunning\t\ttmpfs,volume:v,image,bind,bind,\np\tapp:2\texited\t\ttmpfs,image,\n',databases,1);
  assert.equal(result.status,'OBSERVED');
  if(result.status==='OBSERVED')assert.deepEqual([result.volumes.length,result.containers],[1,{total:2,running:1,withHostPaths:1}]);
});
test('An anonymous volume takes the project of its only user, and stays unknown when projects share it',()=>{
  const project=(containers:string)=>{
    const result=parseDataStores('v\t\n',containers,databases,1);
    assert.equal(result.status,'OBSERVED');
    return result.status==='OBSERVED'?result.volumes[0]?.project:undefined;
  };
  assert.equal(project('p\tredis:7\trunning\t\tvolume:v,\n'),'p');
  assert.equal(project('p\tredis:7\trunning\t\tvolume:v,\np\tapp:1\texited\t\tvolume:v,\n'),'p');
  assert.equal(project('p\tredis:7\trunning\t\tvolume:v,\nq\tapp:1\trunning\t\tvolume:v,\n'),null);
  assert.equal(project('p\tredis:7\trunning\t\tvolume:v,\n\tapp:1\texited\t\tvolume:v,\n'),'p');
  assert.equal(project('\tredis:7\trunning\t\tvolume:v,\n'),null);
});
test('A volume Docker created without a name is flagged: it can vanish with its container',()=>{
  const result=parseDataStores('a'.repeat(64)+'\t\n'+'a'.repeat(63)+'\t\n','',databases,1);
  assert.equal(result.status,'OBSERVED');
  if(result.status==='OBSERVED')assert.deepEqual(result.volumes.map(x=>x.anonymous),[false,true]);
});
test('A container or volume removed during the read costs one retry, not the inventory',async()=>{
  for(const failure of [{stdout:'',stderr:'Error: No such container: x',code:123},{stdout:'\tredis:7\trunning\t\tvolume:gone,\n',stderr:'',code:0}]){
    const seen:string[]=[];
    const result=await collectDataStores('s1',async(_,command)=>{
      seen.push(command.split(' ').slice(0,2).join(' '));
      if(command.startsWith('docker ps'))return seen.length===2?failure:{stdout:containers,stderr:'',code:0};
      return {stdout:command.startsWith('plesk')?databases:volumes,stderr:'',code:0};
    },()=>1);
    assert.equal(result.status,'OBSERVED');
    assert.deepEqual([seen.filter(x=>x==='docker ps').length,seen.filter(x=>x==='plesk db').length],[2,1]);
  }
});
test('Volumes are read before containers, so a volume created in between is re-read, never called unused',async()=>{
  const seen:string[]=[];
  await collectDataStores('s1',async(_,command)=>{seen.push(command.split(' ').slice(0,2).join(' '));
    return {stdout:command.startsWith('plesk')?databases:command.startsWith('docker volume')?volumes:containers,stderr:'',code:0};},()=>1);
  assert.deepEqual(seen,['docker volume','docker ps','plesk db']);
});
test('A Plesk read that hangs never cancels the Docker retry',async()=>{
  let reads=0;
  const result=await collectDataStores('s1',async(_,command)=>{
    if(command.startsWith('plesk'))throw Error('timeout');
    if(command.startsWith('docker volume'))return {stdout:++reads===1?'':volumes,stderr:'',code:0};
    return {stdout:containers,stderr:'',code:0};
  },()=>1);
  assert.equal(result.status,'OBSERVED');
  if(result.status==='OBSERVED')assert.deepEqual([result.volumes.length,result.pleskDatabases],[3,null]);
});
test('A Docker that hangs is not asked twice',async()=>{
  const unavailable={status:'UNVERIFIED',reason:'DATA_STORES_UNAVAILABLE',writesPerformed:false};
  let calls=0,clock=0;
  assert.deepEqual(await collectDataStores('s1',async()=>{calls++;throw Error('timeout');},()=>1),unavailable);
  assert.equal(calls,1);
  assert.deepEqual(await collectDataStores('s1',async()=>{calls++;return {stdout:'',stderr:'',code:0};},()=>(clock+=60_000)),unavailable);
  assert.equal(calls,2);
});
test('A host without Docker data or Plesk database is observed as empty',()=>{
  const result=parseDataStores('','','END\t0\n',1);
  assert.equal(result.status,'OBSERVED');
  if(result.status==='OBSERVED')assert.deepEqual([result.volumes,result.engines,result.containers.total,result.pleskDatabases],[[],[],0,[]]);
});
test('Unreadable Plesk databases do not hide Docker data and are never reported as zero',()=>{
  for(const value of [null,'','MYSQL\t2\t1\nEND\t3\n','MYSQL\t2\t1\n','MYSQL\t2\t1\nMYSQL\t1\t1\nEND\t3\n','MYSQL\t2\t3\nEND\t2\n','name\t2\t1\nEND\t2\n']){
    const result=parseDataStores(volumes,containers,value,1);
    assert.equal(result.status,'OBSERVED');
    if(result.status==='OBSERVED'){assert.equal(result.pleskDatabases,null,JSON.stringify(value));assert.equal(result.volumes.length,3);}
  }
});
test('Truncated, repeated or malformed Docker rows are refused, without their content',()=>{
  const refused={status:'UNVERIFIED',reason:'DATA_STORES_UNVERIFIED',writesPerformed:false};
  for(const [v,c] of [['a\tp',''],['a\tp\na\tp\n',''],['a b\tp\n',''],['a\n',''],['a\tp\tx\n',''],['a\tp/q\n',''],
    ['','p\tapp:1\trunning\t\t'],['','p\tapp:1\trunning\t\n'],['','p\t\trunning\t\t\n'],['','p\tapp:1\tunknown\t\t\n'],
    ['','p\tapp 1\trunning\t\t\n'],['','p\tapp:1\trunning\t80/tcp\t\n'],['','p\tapp:1\trunning\t\t/srv/x,\n'],['','p\tapp:1\trunning\tx\t\n'],['a\tp\n[sortie\n','']])
    assert.deepEqual(parseDataStores(v!,c!,databases,1),refused,JSON.stringify([v,c]));
});
test('A host with many volumes is read, and one over the limit says so',()=>{
  const rows=(count:number)=>Array.from({length:count},(_,i)=>`v${i}\t\n`).join('');
  const many=parseDataStores(rows(1500),'',databases,1);
  assert.equal(many.status==='OBSERVED'&&many.volumes.length,1500);
  const tooLarge={status:'UNVERIFIED',reason:'DATA_STORES_TOO_LARGE',writesPerformed:false};
  assert.deepEqual(parseDataStores(rows(1501),'',databases,1),tooLarge);
  assert.deepEqual(parseDataStores('a\t\n\n[sortie plafonnée]','',databases,1),tooLarge);
  assert.deepEqual(parseDataStores('','x'.repeat(200_001),databases,1),tooLarge);
});
test('A mounted volume missing from the volume list is refused, not silently dropped',()=>{
  assert.equal(parseDataStores('a\tp\n','p\tapp:1\trunning\t\tvolume:b,\n',databases,1).status,'UNVERIFIED');
});
test('Only three fixed read-only commands run, and none returns a database name',async()=>{
  const seen:string[]=[];
  const result=await collectDataStores('s2',async(host,command)=>{
    assert.equal(host,'s2');seen.push(command);
    return {stdout:command.startsWith('plesk')?databases:command.startsWith('docker volume')?volumes:containers,stderr:'',code:0};
  },()=>1);
  assert.equal(result.status,'OBSERVED');assert.equal(seen.length,3);
  for(const command of seen){assertReadOnlyCommand(command);assert.match(command,/^(docker (volume ls --format|ps --all --quiet \| xargs -r docker container inspect --format) '|plesk db -Ne "SELECT [^"$`\\]+"$)/);}
  assert.doesNotMatch(seen.join(),/Source|Destination|\.Env|\.Cmd|json/);
  assert.doesNotMatch(seen.find(x=>x.startsWith('plesk'))!,/\b(name|insert|update|delete|replace|alter|drop|into)\b/i);
});
test('A failed Docker read is unavailable; a failed Plesk read only blanks its own part',async()=>{
  const read=(failing:string)=>async(_:unknown,command:string)=>{
    if(command.startsWith(failing))return {stdout:'',stderr:'AILM_FIXTURE_CONFIDENTIAL_84',code:1};
    return {stdout:command.startsWith('plesk')?databases:command.startsWith('docker volume')?volumes:containers,stderr:'',code:0};
  };
  const unavailable={status:'UNVERIFIED',reason:'DATA_STORES_UNAVAILABLE',writesPerformed:false};
  assert.deepEqual(await collectDataStores('s1',read('docker volume'),()=>1),unavailable);
  assert.deepEqual(await collectDataStores('s1',read('docker ps'),()=>1),unavailable);
  const partial=await collectDataStores('s1',read('plesk'),()=>1);
  assert.equal(partial.status,'OBSERVED');
  if(partial.status==='OBSERVED')assert.equal(partial.pleskDatabases,null);
  assert.ok(!JSON.stringify(partial).includes('AILM_FIXTURE_CONFIDENTIAL_84'));
  let clock=0;
  assert.deepEqual(await collectDataStores('s1',read('none'),()=>(clock+=60_000)),unavailable);
});
test('AILM reports data stores per host for audit only and hides probe errors',async()=>{
  const seen:string[]=[];
  const run=createInfrastructureLifecycleService(
    async(host,target,kind)=>({host,target,kind,status:'UNVERIFIED',reason:'PROBE_UNAVAILABLE',writesPerformed:false}),
    async()=>null,()=>1000,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,async host=>{
      seen.push(host);if(host==='s2')throw Error('AILM_FIXTURE_CONFIDENTIAL_85');
      return parseDataStores('','','END\t0\n',1);
    });
  await run('all','status');assert.deepEqual(seen,[]);
  const result=await run('all','audit');
  assert.deepEqual(result.observations.map(x=>x.dataStores?.status),['OBSERVED','UNVERIFIED']);
  assert.ok(!JSON.stringify(result).includes('AILM_FIXTURE_CONFIDENTIAL_85'));
});
