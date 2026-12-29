import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import type { GithubCredentialAccessProjection } from '../github/credentialAccessProjection.js';
import type { GitRegistry } from '../github/registry.js';
import { planS2CredentialRouteEvidence } from './s2CredentialRouteProbe.js';

type Route = NonNullable<ReturnType<typeof planS2CredentialRouteEvidence>>[number];
type HostSlot = { credentialRef: string; githubUserId: number; configProfile: string };
export type S2GithubCliScope = Route & HostSlot;
const ref = /^WT-CRED-GITHUB-S2-[A-Z0-9][A-Z0-9-]{0,40}$/;
const safeProfile = (v:unknown): v is string => typeof v==='string' && /^[a-z0-9][a-z0-9-]{0,38}$/.test(v);
const object = (v:unknown): v is Record<string,unknown> => !!v && typeof v==='object' && !Array.isArray(v);
const digest = (v:string) => createHash('sha256').update(v).digest('hex');

/** Optional host slot inside the existing durable account registry. S1 PAT
 * references are not reused as S2 references. No selection by request path. */
export function planS2GithubCliScopes(registry:Pick<GitRegistry,'repoMappings'>,
  access:GithubCredentialAccessProjection, declarations:unknown): S2GithubCliScope[] | null {
  const routes=planS2CredentialRouteEvidence(registry,access);
  if(!routes||!object(declarations)||!Array.isArray(declarations.accounts)||declarations.accounts.length>100) return null;
  const slots=new Map<string,HostSlot>();
  const refs=new Set<string>(), dirs=new Set<string>(), ids=new Set<number>();
  for(const a of declarations.accounts){
    if(!object(a))return null;
    if(a.s2GithubCli===undefined)continue;
    const s=a.s2GithubCli;
    if(a.type!=='user'||a.status!=='active'||typeof a.owner!=='string'||!object(s)
      ||Object.keys(s).sort().join(',')!=='configProfile,credentialRef,githubUserId'
      ||typeof s.credentialRef!=='string'||!ref.test(s.credentialRef)||!safeProfile(s.configProfile)||s.configProfile!==a.owner.toLowerCase()
      ||typeof s.githubUserId!=='number'||!Number.isSafeInteger(s.githubUserId)||s.githubUserId<=0
      ||slots.has(a.owner.toLowerCase())||refs.has(s.credentialRef)||dirs.has(s.configProfile)||ids.has(s.githubUserId))return null;
    slots.set(a.owner.toLowerCase(),{credentialRef:s.credentialRef,githubUserId:s.githubUserId,configProfile:s.configProfile});
    refs.add(s.credentialRef);dirs.add(s.configProfile);ids.add(s.githubUserId);
  }
  // No partial scope or fallback: every mapped owner must have exactly one host slot.
  const scopes:S2GithubCliScope[]=[];
  for(const route of routes){
    const slot=slots.get(route.owner.toLowerCase());
    if(!slot)return null;
    scopes.push({...route,...slot});
  }
  return scopes;
}

const statuses = ['OBSERVED_READ','CONFIG_UNAVAILABLE','EXECUTION_IDENTITY_MISMATCH',
  'CHECKOUT_MISMATCH','AUTHENTICATION_REFUSED','IDENTITY_MISMATCH','REPOSITORY_READ_REFUSED',
  'REPOSITORY_IDENTITY_MISMATCH','READ_PERMISSION_UNVERIFIED','PROBE_FAILED'] as const;
type Status = typeof statuses[number];
const gitRouteStates=['OBSERVED_ISOLATED_HELPER','HELPER_REFUSED','HELPER_IDENTITY_MISMATCH','REMOTE_READ_REFUSED','UNVERIFIED'] as const;
type GitRouteState=typeof gitRouteStates[number];
export type S2CliEvidenceRow = {mappingDigest:string;credentialRefDigest:string;status:Status;
  githubUserId:number|null;githubRepositoryId:number|null;gitCommandRouting?:GitRouteState};
export type S2CliEvidence = {schemaVersion:1;authority:'IAM-09';target:'s2';observedAt:string;
  status:'PARTIAL'|'OBSERVED';coverage:'GH_CLI_REPOSITORY_READ_ONLY';rows:S2CliEvidenceRow[];
  reasons:string[];grantsPermission:false;writesPerformed:false;localGitRouting:'UNVERIFIED';
  crossHostCredentialEquality:'UNVERIFIED';hostTransportAttestation:'UNVERIFIED'|'VERIFIED_PIN';gitCommandRouting?:'OBSERVED'|'PARTIAL'};
type RunRead=(target:'s2',command:string)=>Promise<{code:number|null;stdout:string;stderr:string;hostTransportAttestation?:'UNVERIFIED'|'VERIFIED_PIN'}>;

/** Fixed GET-only command. Git's credential protocol is consumed locally;
 * no secret leaves the machine, no login, account switch or repository write. */
export function buildS2GithubCliCommand(s:S2GithubCliScope):string{
  const input=JSON.stringify(JSON.stringify(s));
  return `python3 -I -B - <<'WT_IAM09_CLI'
import json, os, stat, subprocess, http.client
s=json.loads(${input})
def safefile(p,mode):
    try:
        v=os.lstat(p)
        return stat.S_ISREG(v.st_mode) and v.st_uid==0 and stat.S_IMODE(v.st_mode)==mode
    except OSError: return False
def secure_dir(p):
    try:
        if os.path.realpath(p)!=p:return False
        d=p
        while d!='/':
            v=os.lstat(d)
            if not stat.S_ISDIR(v.st_mode) or v.st_uid!=0 or v.st_mode & 0o022:return False
            d=os.path.dirname(d)
        return stat.S_IMODE(os.stat(p).st_mode)==0o700
    except OSError:return False
def run():
    if os.geteuid()!=0:return ('EXECUTION_IDENTITY_MISMATCH',None,None)
    p=os.path.join(os.path.expanduser('~root'),'.config','gh',s['configProfile'])
    if not secure_dir(p) or not safefile(p+'/hosts.yml',0o600):return ('CONFIG_UNAVAILABLE',None,None)
    if os.path.lexists(p+'/config.yml') and not safefile(p+'/config.yml',0o600):return ('CONFIG_UNAVAILABLE',None,None)
    gh='/usr/bin/gh'
    if not os.path.isfile(gh):gh='/usr/local/bin/gh'
    if not os.path.isfile(gh) or os.path.realpath(gh)!=gh or os.stat(gh).st_uid!=0 or os.stat(gh).st_mode & 0o022:
        return ('CONFIG_UNAVAILABLE',None,None)
    root=s['path']
    if os.path.realpath(root)!=root or not os.path.isdir(root+'/.git') or os.path.islink(root+'/.git'):
        return ('CHECKOUT_MISMATCH',None,None)
    env={'PATH':'/usr/bin:/bin','HOME':p,'GH_CONFIG_DIR':p,'XDG_CONFIG_HOME':p,
         'GH_PROMPT_DISABLED':'1','GH_NO_UPDATE_NOTIFIER':'1','GH_NO_EXTENSION_UPDATE_NOTIFIER':'1',
         'GIT_TERMINAL_PROMPT':'0','LC_ALL':'C'}
    g=subprocess.run(['/usr/bin/git','-C',root,'config','--local','--no-includes','--get-all','remote.origin.url'],
                     env=env,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=2)
    url='https://github.com/'+s['owner']+'/'+s['repository']
    if g.returncode!=0 or g.stdout.decode('utf-8','strict').strip().lower() not in (url.lower(),url.lower()+'.git'):
        return ('CHECKOUT_MISMATCH',None,None)
    def get(endpoint):
        a=subprocess.run([gh,'api','--hostname','github.com','--method','GET',endpoint],
                         env=env,cwd='/',stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=4)
        if a.returncode!=0 or len(a.stdout)>65536:return None
        return json.loads(a.stdout)
    u=get('user')
    if not isinstance(u,dict):return ('AUTHENTICATION_REFUSED',None,None)
    if u.get('id')!=s['githubUserId'] or str(u.get('login','')).lower()!=s['owner'].lower():
        return ('IDENTITY_MISMATCH',None,None)
    r=get('repos/'+s['owner']+'/'+s['repository'])
    if not isinstance(r,dict):return ('REPOSITORY_READ_REFUSED',s['githubUserId'],None)
    rid=r.get('id')
    if str(r.get('full_name','')).lower()!=(s['owner']+'/'+s['repository']).lower() or type(rid)!=int or not 0<rid<9007199254740991:
        return ('REPOSITORY_IDENTITY_MISMATCH',s['githubUserId'],None)
    permissions=r.get('permissions')
    if not isinstance(permissions,dict) or permissions.get('pull') is not True:
        return ('READ_PERMISSION_UNVERIFIED',s['githubUserId'],rid)
    # Separate Git proof: exact credential context, no global/local helper,
    # no credential store/erase, no checkout or persistent config mutation.
    gitroute='UNVERIFIED'
    try:
        genv=dict(env,GIT_CONFIG_NOSYSTEM='1',GIT_CONFIG_GLOBAL='/dev/null',GIT_ASKPASS='/bin/false')
        helper='!f() { if [ "$1" = get ]; then '+gh+' auth git-credential get; fi; }; f'
        git=['/usr/bin/git','-c','credential.helper=','-c','credential.helper='+helper,
             '-c','credential.useHttpPath=true','-c','credential.username='+s['owner']]
        context=('protocol=https\\nhost=github.com\\npath='+s['owner']+'/'+s['repository']+'.git\\nusername='+s['owner']+'\\n\\n').encode()
        # Git protocol output is consumed locally only. Never emit it or log exceptions.
        filled=subprocess.run(git+['credential','fill'],input=context,cwd='/',env=genv,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=4)
        values={}
        if filled.returncode==0 and len(filled.stdout)<=16384:
            for line in filled.stdout.splitlines():
                key,sep,value=line.partition(b'=')
                if sep:
                    if key in values:raise ValueError()
                    values[key]=value
        if not values.get(b'password') or values.get(b'username',b'').decode('utf-8','strict').lower()!=s['owner'].lower():
            gitroute='HELPER_REFUSED'
        else:
            # Verify the credential returned by Git itself, not just the CLI login.
            # TLS peer is fixed; no redirect or external process argument contains the secret.
            conn=http.client.HTTPSConnection('api.github.com',timeout=4)
            try:
                conn.request('GET','/user',headers={'Authorization':'Bearer '+values[b'password'].decode('ascii'),'User-Agent':'WealthTech-IAM09','Accept':'application/vnd.github+json'})
                response=conn.getresponse()
                raw=response.read(65537)
                identity=json.loads(raw) if response.status==200 and len(raw)<=65536 else {}
            finally:
                conn.close()
            if not isinstance(identity,dict) or identity.get('id')!=s['githubUserId'] or str(identity.get('login','')).lower()!=s['owner'].lower():
                gitroute='HELPER_IDENTITY_MISMATCH'
            else:
                remote=subprocess.run(git+['ls-remote','--exit-code',url+'.git','HEAD'],cwd='/',env=genv,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=5)
                line=remote.stdout.strip().split()
                gitroute='OBSERVED_ISOLATED_HELPER' if remote.returncode==0 and len(line)==2 and len(line[0]) in (40,64) and all(c in b'0123456789abcdef' for c in line[0]) and line[1]==b'HEAD' else 'REMOTE_READ_REFUSED'
        del values,filled
    except Exception:gitroute='UNVERIFIED'
    return ('OBSERVED_READ',s['githubUserId'],rid,gitroute)
try:
    result=run()
    status,uid,rid=result[:3]
    gitroute=result[3] if len(result)==4 else 'UNVERIFIED'
except Exception: status,uid,rid,gitroute='PROBE_FAILED',None,None,'UNVERIFIED'
print(json.dumps({'status':status,'githubUserId':uid,'githubRepositoryId':rid,'gitCommandRouting':gitroute},separators=(',',':')))
WT_IAM09_CLI`;
}
export function parseS2CliRow(s:S2GithubCliScope,raw:string):S2CliEvidenceRow{
  if(typeof raw!=='string'||Buffer.byteLength(raw,'utf8')>1024)throw new Error('S2_CLI_OUTPUT_INVALID');
  const r:unknown=JSON.parse(raw);
  if(!object(r)||!['githubRepositoryId,githubUserId,status','gitCommandRouting,githubRepositoryId,githubUserId,status'].includes(Object.keys(r).sort().join(','))
    ||(r.gitCommandRouting!==undefined&&!gitRouteStates.includes(r.gitCommandRouting as GitRouteState))
    ||(r.gitCommandRouting==='OBSERVED_ISOLATED_HELPER'&&r.status!=='OBSERVED_READ')
    ||!statuses.includes(r.status as Status)||!(r.githubUserId===null||r.githubUserId===s.githubUserId)
    ||!(r.githubRepositoryId===null||(typeof r.githubRepositoryId==='number'&&Number.isSafeInteger(r.githubRepositoryId)&&r.githubRepositoryId>0))
    ||(r.status==='OBSERVED_READ'&&(r.githubUserId!==s.githubUserId||r.githubRepositoryId===null)))throw new Error('S2_CLI_OUTPUT_INVALID');
  return {mappingDigest:s.mappingDigest,credentialRefDigest:digest(s.credentialRef),status:r.status as Status,
    githubUserId:r.githubUserId as number|null,githubRepositoryId:r.githubRepositoryId as number|null,...(r.gitCommandRouting===undefined?{}:{gitCommandRouting:r.gitCommandRouting as GitRouteState})};
}
export function projectS2HostTransport(observations: readonly {pinned:boolean}[]): 'VERIFIED_PIN'|'UNVERIFIED' {
  return observations.length>0&&observations.every(o=>o.pinned===true)?'VERIFIED_PIN':'UNVERIFIED';
}
export async function collectS2GithubCliEvidence(runRead?:RunRead,
  filter?:{owner:string;repositoryFullName:string}):Promise<S2CliEvidence>{
  const base={schemaVersion:1 as const,authority:'IAM-09' as const,target:'s2' as const,
    coverage:'GH_CLI_REPOSITORY_READ_ONLY' as const,grantsPermission:false as const,writesPerformed:false as const,
    localGitRouting:'UNVERIFIED' as const,crossHostCredentialEquality:'UNVERIFIED' as const,hostTransportAttestation:'UNVERIFIED' as const};
  const empty=(reason:string):S2CliEvidence=>({...base,observedAt:new Date().toISOString(),status:'PARTIAL',rows:[],reasons:[reason]});
  try{
    const raw=await readFile(process.env.MCP_GITHUB_ACCOUNTS_FILE||'/app/data/github-accounts.json','utf8');
    if(Buffer.byteLength(raw,'utf8')>65536)return empty('S2_IAM_DECLARATION_INVALID');
    const declared=JSON.parse(raw);
    if(!object(declared)||!Array.isArray(declared.accounts))return empty('S2_IAM_DECLARATION_INVALID');
    const registry=await (await import('../github/registry.js')).readGitRegistry();
    const access=(await import('../github/credentialAccessProjection.js')).projectGithubCredentialAccess(declared.accounts,[],new Date().toISOString());
    let scopes=planS2GithubCliScopes(registry,access,declared);
    if(!scopes)return empty('S2_IAM_DESTINATION_AUTHORITY_REQUIRED');
    if(filter)scopes=scopes.filter(s=>s.owner.toLowerCase()===filter.owner.toLowerCase()&&
      (s.owner+'/'+s.repository).toLowerCase()===filter.repositoryFullName.toLowerCase());
    if(!scopes.length)return empty('S2_SCOPE_NOT_MAPPED');
    const read=runRead??(async(_t,c)=>(await import('../ssh/client.js')).runIamS2ReadOnlyCommand(c,30000,1024));
    const observations=await Promise.all(scopes.map(async s=>{
      try{
        const r=await read('s2',buildS2GithubCliCommand(s));
        if(r.code!==0)throw new Error('S2_REMOTE_FAILED');
        return {row:parseS2CliRow(s,r.stdout), pinned:r.hostTransportAttestation==='VERIFIED_PIN'};
      }catch{return {row:{mappingDigest:s.mappingDigest,credentialRefDigest:digest(s.credentialRef),status:'PROBE_FAILED' as const,githubUserId:null,githubRepositoryId:null,gitCommandRouting:'UNVERIFIED' as const},pinned:false};}
    }));
    const rows=observations.map(o=>o.row);
    const transport=projectS2HostTransport(observations);
    return {...base,observedAt:new Date().toISOString(),status:rows.every(r=>r.status==='OBSERVED_READ')?'OBSERVED':'PARTIAL',
      rows,hostTransportAttestation:transport,
      gitCommandRouting:rows.every(r=>r.gitCommandRouting==='OBSERVED_ISOLATED_HELPER')?'OBSERVED':'PARTIAL',
      reasons:['LOCAL_GIT_ROUTING_UNVERIFIED',...(transport!=='VERIFIED_PIN'?['HOST_TRANSPORT_ATTESTATION_REQUIRED']:[]),'CROSS_HOST_EQUALITY_UNVERIFIED']};
  }catch{return empty('S2_PROBE_UNAVAILABLE');}
}
