import { Router, type Request, type RequestHandler } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { consoleDocument, consoleStyleHash } from './consoleUi.js';
import {
  projectGithubCredentialProvisioningReadiness, hasGithubCredentialDiagnosticCoverage, isGithubCredentialEvidenceTimestamp,
  summarizeCredentialSlotInventory, summarizeTransportObservability,
  type CredentialPermissionOperation,
  type CredentialRepositoryTarget,
  type GithubCredentialResourceInventory,
  type GithubCredentialAccessProjection,
  type GithubCredentialLifecycleProjection,
  type GithubCredentialPermissionEvidence
} from '../github/credentialAccessProjection.js';

/** IAM-17: server-side authorized scope only. This is not a new authority.
 * The existing authorization integration must supply the scope and reader.
 * No request parameter, default account, credential read or provider call here.
 */
export type IamRegistryReadScope = Readonly<{
  accountOwner:string;accountType:'user'|'organization';credentialRef:string;
  repositoryFullName:string;githubRepositoryId:number;
}>;
export type IamRegistryReadProjection = Readonly<{
  access:GithubCredentialAccessProjection;
  lifecycle:GithubCredentialLifecycleProjection;
  permissionEvidence:GithubCredentialPermissionEvidence|null;
}>;
import type { GitRegistry } from '../github/registry.js';
import { planS2CredentialRouteEvidence } from '../evidence/s2CredentialRouteProbe.js';

/** Only existing S2 read mappings, linked to one declared account slot. */
export function planIamS2RegistryTargets(registry:Pick<GitRegistry,'repoMappings'>,access:GithubCredentialAccessProjection):CredentialRepositoryTarget[]{
  const routes=planS2CredentialRouteEvidence(registry,access);
  if(!routes)return [];
  const targets:CredentialRepositoryTarget[]=[];
  for(const r of routes){
    const matches=access.bindings.filter(b=>b.purpose==='account'&&b.accountType==='user'&&b.owner.toLowerCase()===r.owner.toLowerCase());
    if(matches.length!==1)return [];
    const b=matches[0]!;
    targets.push({accountOwner:b.owner,accountType:b.accountType,credentialRef:b.credentialRef,repositoryFullName:r.owner+'/'+r.repository});
  }
  return targets;
}
export function selectIamS2RegistryScopes(targets:readonly CredentialRepositoryTarget[],access:GithubCredentialAccessProjection,inventory:GithubCredentialResourceInventory|null):IamRegistryReadScope[]{
  if(!inventory||inventory.status==='CONFLICT'||access.status==='CONFLICT'||inventory.grantsPermission!==false||inventory.writesPerformed!==false)return [];
  const result:IamRegistryReadScope[]=[];
  for(const t of targets){
    const b=access.bindings.filter(b=>b.purpose==='account'&&b.status==='VERIFIED'&&b.accountType===t.accountType&&b.credentialRef===t.credentialRef&&b.owner.toLowerCase()===t.accountOwner.toLowerCase());
    const rows=inventory.observations.filter(o=>o.status==='VISIBLE'&&o.accountType===t.accountType&&o.credentialRef===t.credentialRef&&o.accountOwner.toLowerCase()===t.accountOwner.toLowerCase()&&o.requestedFullName.toLowerCase()===t.repositoryFullName.toLowerCase());
    if(b.length!==1||rows.length!==1)continue;
    const id=rows[0]!.githubRepositoryId;
    if(id===null||inventory.resources.filter(r=>r.githubRepositoryId===id&&r.fullName.toLowerCase()===t.repositoryFullName.toLowerCase()).length!==1)continue;
    const scope={...t,githubRepositoryId:id};
    if(validScope(scope))result.push(scope);
  }
  return result;
}
const login=/^[A-Za-z0-9][A-Za-z0-9-]{0,99}$/;
const ref=/^WT-CRED-[A-Z0-9][A-Z0-9-]{0,63}$/;
const repo=/^[A-Za-z0-9_.-]{1,100}$/;
function validScope(s:IamRegistryReadScope|null):s is IamRegistryReadScope {
  if(!s||typeof s.accountOwner!=='string'||!login.test(s.accountOwner)
    ||(s.accountType!=='user'&&s.accountType!=='organization')
    ||typeof s.credentialRef!=='string'||!ref.test(s.credentialRef)
    ||typeof s.repositoryFullName!=='string'||!Number.isSafeInteger(s.githubRepositoryId)||s.githubRepositoryId<=0)return false;
  const [owner,name,...rest]=s.repositoryFullName.split('/');
  return !!owner&&!!name&&rest.length===0&&login.test(owner)&&repo.test(name)&&name!=='.'&&name!=='..';
}
function fresh(v:unknown,at:number):v is string{
  return isGithubCredentialEvidenceTimestamp(v)&&Date.parse(v)<=at&&at-Date.parse(v)<=5*60*1000;
}
type OperationState='OBSERVED_SUCCESS'|'OBSERVED_REFUSAL'|'UNVERIFIED';
type IamRegistryView={
  accountOwner:string;accountType:'user'|'organization';credentialRef:string;
  repositoryFullName:string;githubRepositoryId:number;observedAt:string;
  authentication:'VERIFIED'|'UNVERIFIED';
  provisioning:'REUSE_CANDIDATE'|'OWNER_REVIEW_REQUIRED'|'LIFECYCLE_REVIEW_REQUIRED'|'OBSERVATION_REQUIRED';
  operations:Array<{operation:CredentialPermissionOperation;status:OperationState;
    source:'github_api:get_repository'|'github_api:list_pull_requests'|'github_api:list_root_contents'|null;
    observedAt:string|null;provenance:'DIAGNOSTIC_PROBE_ONLY'|null}>;
  usageHistory:'UNVERIFIED';
  slotHealth:'COMPLETE'|'PARTIAL'|'EMPTY';
  transportHealth:'HEALTHY'|'DEGRADED'|'REFUSED'|'UNOBSERVED';
  grantsPermission:false;writesPerformed:false;
};
/** Narrow display adapter over the existing aggregate; never return it raw.
 * Only bounded read probes are displayable with exact source and time;
 * historical consumer use remains unverified. Reported scopes/flags and
 * arbitrary provider payloads are deliberately excluded.
 */
export function projectIamRegistryView(scope:IamRegistryReadScope,input:IamRegistryReadProjection,now:Date):IamRegistryView|null{
  const at=now.getTime();
  if(!validScope(scope)||!Number.isFinite(at)||!input?.access||!input.lifecycle
    ||input.access.status==='CONFLICT'||input.lifecycle.status==='CONFLICT'
    ||input.permissionEvidence?.status==='CONFLICT'||!Array.isArray(input.access.bindings)
    ||!fresh(input.access.observedAt,at)||input.access.observedAt!==input.lifecycle.observedAt
    ||input.access.grantsPermission!==false||input.access.writesPerformed!==false
    ||input.lifecycle.grantsPermission!==false||input.lifecycle.writesPerformed!==false)return null;
  const same=(owner:string,type:string,credentialRef:string)=>typeof owner==='string'
    &&owner.toLowerCase()===scope.accountOwner.toLowerCase()&&type===scope.accountType&&credentialRef===scope.credentialRef;
  const bindings=input.access.bindings.filter(b=>b.purpose==='account'&&same(b.owner,b.accountType,b.credentialRef));
  const b=bindings[0];
  if(bindings.length!==1||!b)return null;
  const readiness=projectGithubCredentialProvisioningReadiness(input.access,input.lifecycle,now.toISOString());
  if(readiness.status==='CONFLICT')return null;
  const rr=readiness.bindings.filter(r=>r.purpose==='account'&&same(r.accountOwner,r.accountType,r.credentialRef));
  const recommendation=rr[0]?.recommendation;
  if(rr.length!==1||!recommendation||recommendation==='DEDICATED_EXCLUDED')return null;
  const verified=b.status==='VERIFIED'&&fresh(b.observedAt,at)&&Date.parse(b.observedAt)<=Date.parse(input.access.observedAt)
    &&typeof b.principal?.githubUserId==='number'&&Number.isSafeInteger(b.principal.githubUserId)&&b.principal.githubUserId>0;
  const evidence=input.permissionEvidence;
  if(evidence&&(evidence.grantsPermission!==false||evidence.writesPerformed!==false
    ||!Array.isArray(evidence.rows)||evidence.rows.length>100||evidence.observedAt!==input.access.observedAt))return null;
  const rows=evidence?.rows.filter(r=>same(r.accountOwner,r.accountType,r.credentialRef)
    &&typeof r.requestedFullName==='string'&&r.requestedFullName.toLowerCase()===scope.repositoryFullName.toLowerCase())??[];
  if(rows.length>1)return null;
  const row=rows[0];
  if(row&&row.githubRepositoryId!==null&&row.githubRepositoryId!==scope.githubRepositoryId)return null;
  // Dependent PR-list proof must retain the successful, ordered metadata
  // receipt that the existing scoped observer requires before its probe.
  const proofFor=(operation:'repository_metadata_read'|'pull_requests_read'|'contents_read')=>{
    const matches=row?.operations?.filter(o=>o.operation===operation)??[];
    const p=matches[0];
    const source=operation==='repository_metadata_read'?'github_api:get_repository'
      :operation==='pull_requests_read'?'github_api:list_pull_requests':'github_api:list_root_contents';
    return matches.length===1&&p&&p.source===source&&fresh(p.observedAt,at)
      &&Date.parse(p.observedAt)>=Date.parse(b.observedAt!)&&Date.parse(p.observedAt)<=Date.parse(input.access.observedAt!)
      &&(p.status==='OBSERVED_SUCCESS'||p.status==='OBSERVED_REFUSAL')?p:null;
  };
  const viewOperations:readonly CredentialPermissionOperation[] = row?.operations?.length
    ? [...new Set(row.operations.map(o=>o.operation))]
    : ['repository_metadata_read','contents_read','contents_write','pull_requests_read','pull_requests_write','administration_write'];
  const operations=viewOperations.map(operation=>{
    let status:OperationState='UNVERIFIED';
    let source:IamRegistryView['operations'][number]['source']=null;
    let observedAt:string|null=null;
    let provenance:IamRegistryView['operations'][number]['provenance']=null;
    const probeable = operation==='repository_metadata_read'||operation==='pull_requests_read'||operation==='contents_read';
    if(row&&verified&&row.principalGithubUserId===b.principal?.githubUserId&&probeable&&Array.isArray(row.operations)){
      const proof=proofFor(operation);
      const metadata=proofFor('repository_metadata_read');
      if(proof&&row.githubRepositoryId===scope.githubRepositoryId
        &&(operation==='repository_metadata_read'||(evidence&&hasGithubCredentialDiagnosticCoverage(evidence.coverage,operation)
          &&metadata?.status==='OBSERVED_SUCCESS'
          &&Date.parse(proof.observedAt!)>=Date.parse(metadata.observedAt!)))){
        status=proof.status;source=proof.source;observedAt=proof.observedAt;
        provenance='DIAGNOSTIC_PROBE_ONLY';
      }
    }
    return {operation,status,source,observedAt,provenance};
  });
  const slotSummary=summarizeCredentialSlotInventory(input.access);
  const transportSummary=evidence?summarizeTransportObservability(evidence):
    {transportHealth:'UNOBSERVED' as const};
  return {accountOwner:scope.accountOwner,accountType:scope.accountType,credentialRef:scope.credentialRef,
    repositoryFullName:scope.repositoryFullName,githubRepositoryId:scope.githubRepositoryId,observedAt:input.access.observedAt,
    authentication:verified?'VERIFIED':'UNVERIFIED',provisioning:recommendation,operations,
    usageHistory:'UNVERIFIED',slotHealth:slotSummary.inventoryHealth,transportHealth:transportSummary.transportHealth,
    grantsPermission:false,writesPerformed:false};
}
function escapeHtml(value:string):string{
  return value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
}
export function createIamCredentialRegistryRouter(
  security:Readonly<{limitRead:RequestHandler;requireLogin:RequestHandler}>,
  authorizeRead:(req:Request)=>Promise<IamRegistryReadScope|null>,
  readProjection:(scope:IamRegistryReadScope)=>Promise<IamRegistryReadProjection>,
  now:()=>Date=()=>new Date(),
  readS2Evidence: (scope:IamRegistryReadScope)=>Promise<import('../evidence/s2GithubCliEvidence.js').S2CliEvidence> = async scope =>
    (await import('../evidence/s2GithubCliEvidence.js')).collectS2GithubCliEvidence(undefined,{owner:scope.accountOwner,repositoryFullName:scope.repositoryFullName}),
  authorizeS2Reads?: (req:Request)=>Promise<readonly IamRegistryReadScope[]>
){
  if(!security||typeof security.limitRead!=='function'||typeof security.requireLogin!=='function')
    throw new TypeError('IAM_ROUTE_SECURITY_REQUIRED');
  const router=Router();
  // Enforce a shared local budget in addition to the injected server policy.
  const limitIamObservation=rateLimit({identifier:'iam-observation',limit:10,windowMs:60_000,
    standardHeaders:'draft-8',legacyHeaders:false,
    keyGenerator:req=>ipKeyGenerator(req.socket.remoteAddress??'unknown'),
    message:{error:'temporarily_unavailable'}});
  router.get('/iam/credential-registry',(_req,res,next)=>{
    res.set({'Cache-Control':'private, no-store','Content-Security-Policy':`default-src 'none'; style-src ${consoleStyleHash}; form-action 'none'; frame-ancestors 'none'; base-uri 'none'`,'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});
    next();
  },limitIamObservation,security.limitRead,security.requireLogin,async(req,res)=>{
    if(req.method!=='GET'){res.sendStatus(405);return;}
    if(Object.keys(req.query).length){res.status(400).type('text').send('Paramètres non admis.');return;}
    let scope:IamRegistryReadScope|null;
    try{scope=await authorizeRead(req);}catch{scope=null;}
    if(!validScope(scope)){res.status(403).type('text').send('Périmètre IAM non admis.');return;}
    try{
      const view=projectIamRegistryView(scope,await readProjection(scope),now());
      if(!view){res.status(503).type('text').send('Preuve IAM indisponible ou contradictoire.');return;}
      const e=escapeHtml;
      const rows=view.operations.map(o=>`<tr><td>${e(o.operation)}</td><td>${e(o.status)}</td><td>${e(o.source??'Non vérifiée')}</td><td>${e(o.observedAt??'Non vérifié')}</td><td>${e(o.provenance??'Non vérifiée')}</td></tr>`).join('');
      res.type('html').send(consoleDocument('Registre IAM · WealthTech MCP',
        `<h1>Registre des identités et des accès</h1><p class="wt-copy">Périmètre de lecture explicitement autorisé. Une observation ne confère aucun droit.</p>
        <section class="wt-card"><h2>Identité et ressource</h2><dl><dt>Compte</dt><dd>${e(view.accountOwner)} (${e(view.accountType)})</dd><dt>Référence</dt><dd>${e(view.credentialRef)}</dd><dt>Dépôt</dt><dd>${e(view.repositoryFullName)} (ID ${view.githubRepositoryId})</dd><dt>Observation</dt><dd>${e(view.observedAt)}</dd><dt>Authentification</dt><dd>${e(view.authentication)}</dd><dt>Réutilisation</dt><dd>${e(view.provisioning)}</dd><dt>Inventaire</dt><dd>${e(view.slotHealth)}</dd><dt>Transport</dt><dd>${e(view.transportHealth)}</dd></dl></section>
        <section class="wt-card"><h2>Preuves d'opérations</h2><p class="wt-copy">Observations diagnostiques bornées. La lecture du contenu correspond uniquement à la liste racine du dépôt. L'historique des usages effectifs reste non vérifié.</p><div class="wt-table"><table><thead><tr><th>Opération</th><th>Observation</th><th>Source</th><th>Horodatage UTC</th><th>Provenance</th></tr></thead><tbody>${rows}</tbody></table></div></section>
        <section class="wt-card"><h2>Attestation GitHub CLI S2</h2><p class="wt-copy">Consultation IAM-09 du périmètre déjà autorisé.</p><p><a href="/iam/credential-registry/s2">Observer la lecture S2</a></p></section><section class="wt-notice"><p>Aucune permission accordée, aucun secret exposé, aucune écriture exécutée. Les admissions existantes restent obligatoires.</p></section>`));
    }catch{res.status(503).type('text').send('Preuve IAM indisponible.');}
  });
  router.get('/iam/credential-registry/s2',(_req,res,next)=>{
    res.set({'Cache-Control':'private, no-store','Content-Security-Policy':`default-src 'none'; style-src ${consoleStyleHash}; form-action 'none'; frame-ancestors 'none'; base-uri 'none'`,'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});
    next();
  },limitIamObservation,security.limitRead,security.requireLogin,async(req,res)=>{
    if(req.method!=='GET'||Object.keys(req.query).length){res.sendStatus(400);return;}
    let scopes:readonly IamRegistryReadScope[];
    try {
      if(authorizeS2Reads)scopes=await authorizeS2Reads(req);
      else {const scope=await authorizeRead(req);scopes=scope?[scope]:[];}
    }catch{scopes=[];}
    if(!Array.isArray(scopes)||scopes.length<1||scopes.length>12||!scopes.every(validScope)
      ||new Set(scopes.map(s=>s.repositoryFullName.toLowerCase())).size!==scopes.length){res.sendStatus(403);return;}
    try{
      const views=await Promise.all(scopes.map(async scope=>{
        const evidence=await readS2Evidence(scope);
        const rows=evidence.rows.filter(r=>r.githubRepositoryId===scope.githubRepositoryId||r.githubRepositoryId===null);
        const status=rows.length===1&&rows[0]?.status==='OBSERVED_READ'&&rows[0].githubRepositoryId===scope.githubRepositoryId
          ?'OBSERVED_READ':'UNVERIFIED';
        return `<tr><td>${escapeHtml(scope.accountOwner)}</td><td>${escapeHtml(scope.repositoryFullName)}</td><td>${status}</td><td>${status==='OBSERVED_READ'&&rows[0]?.gitCommandRouting==='OBSERVED_ISOLATED_HELPER'?'OBSERVED_ISOLATED_HELPER':'UNVERIFIED'}</td><td>${evidence.hostTransportAttestation==='VERIFIED_PIN'?'VERIFIED_PIN':'UNVERIFIED'}</td><td>${escapeHtml(evidence.observedAt)}</td></tr>`;
      }));
      res.type('html').send(consoleDocument('Attestation S2 · WealthTech MCP',
        `<h1>Attestation GitHub CLI S2</h1><p><a href="/iam/credential-registry">Registre IAM</a></p>
        <section class="wt-card"><h2>Consultations autorisées</h2><div class="wt-table"><table><thead><tr><th>Compte</th><th>Dépôt</th><th>Lecture</th><th>Helper Git isolé</th><th>Transport SSH</th><th>Observation UTC</th></tr></thead><tbody>${views.join('')}</tbody></table></div><p>Routage Git local : UNVERIFIED. Le transport vérifié suppose une empreinte publique approuvée indépendamment.</p></section>
        <section class="wt-notice"><p>Aucun secret affiché, aucun droit accordé, aucune écriture exécutée.</p></section>`));
    }catch{res.status(503).type('text').send('Preuve S2 indisponible.');}
  });
  return router;
}
