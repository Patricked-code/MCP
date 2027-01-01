/**
 * RG-011/019/023/027/034 — first authenticated MCP entry by Continuity ID.
 * Public canonical repository only until CUG/Project Binding proves access
 * to more repositories. No storage, admission, claim, lock or write.
 * This adapter reuses the existing federated continuity read projection.
 */
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { githubJsonRequestWithServerCredential } from '../github/connection.js';
import { liveStateEngine } from '../liveState/engine.js';
import { readGitRegistryProjectEvidence, type GitRegistryProjectEvidence } from '../github/registry.js';
import { getGovernedTaskToolDependencies } from './governedTasks.js';
import { PROGRAM_REPOSITORY } from '../governance/programBlueprintMaterialization.js';
import {
  buildMissionContinuityReadProjection,
  type ContinuityDocument,
  type ContinuityEvidence,
  type ContinuityEvent
} from '../registryFederation/missionContinuityReadProjection.js';

const REPOSITORY = PROGRAM_REPOSITORY;
const REPO_ID = 1285534440;
const BASE = '/repos/' + REPOSITORY;
const INVENTORY = 'docs/governance/markdown-inventory.json';
const SHA = /^[a-f0-9]{40}$/i;
const ID = /^[A-Za-z0-9][A-Za-z0-9_-]{5,120}$/;
// A selector is a documentary attachment to a canonical root, never an ID
// in the governed task/project/session stores.
const SELECTOR_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{5,120}::[A-Z][A-Z0-9_-]{2,63}$/;
const INPUT_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{5,120}(?:::[A-Z][A-Z0-9_-]{2,63})?$/;
const SELECTOR_MARKER = '<!-- MCP_CONTINUITY_SELECTOR_V1 ';
const JOURNAL_MARKER = '<!-- MCP_CONTINUITY_JOURNAL_V1 ';
const DEFAULT_JOURNAL_ISSUE = 430;
const MAX_FILES = 20;
const MAX_FILE_BYTES = 180_000;
const MAX_EVENTS = 400;
const DEFAULT_PAGE_SIZE = 30;

export type GithubContinuityJson = Readonly<{
  ok: boolean;
  status: number | null;
  json: unknown;
}>;
export type GithubContinuityReader = (endpoint: string) => Promise<GithubContinuityJson>;

type GithubFileResponse = {
  type?: unknown; encoding?: unknown; content?: unknown; size?: unknown;
  sha?: unknown; path?: unknown;
};

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : null;
}
function statusCode(status: number | null): string {
  return status === 403 ? 'INACCESSIBLE' : status === 404 ? 'NOT_FOUND'
    : status === 401 ? 'AUTH_REQUIRED' : 'SOURCE_UNAVAILABLE';
}
function sourceUrl(sha: string, path: string): string {
  return 'https://github.com/' + REPOSITORY + '/blob/' + sha
    + '/' + path.split('/').map(encodeURIComponent).join('/');
}
async function fetchJson(read: GithubContinuityReader, endpoint: string): Promise<Record<string, unknown>> {
  const result = await read(endpoint);
  if (!result.ok) throw new Error('CONTINUITY_GITHUB_' + statusCode(result.status));
  const data = record(result.json);
  if (!data) throw new Error('CONTINUITY_GITHUB_RESPONSE_INVALID');
  return data;
}
async function fetchText(read: GithubContinuityReader, path: string, sha: string):
  Promise<{text: string; blobSha: string}> {
  const payload = await fetchJson(read, BASE + '/contents/' +
    path.split('/').map(encodeURIComponent).join('/') + '?ref=' + sha);
  const file = payload as GithubFileResponse;
  if (file.type !== 'file' || file.encoding !== 'base64'
    || typeof file.content !== 'string' || typeof file.sha !== 'string'
    || typeof file.size !== 'number' || file.size < 0 || file.size > MAX_FILE_BYTES) {
    throw new Error('CONTINUITY_DOCUMENT_INVALID');
  }
  const buffer = Buffer.from(file.content.replace(/\s/g, ''), 'base64');
  if (buffer.length !== file.size || buffer.length > MAX_FILE_BYTES) {
    throw new Error('CONTINUITY_DOCUMENT_SIZE_MISMATCH');
  }
  return {text: buffer.toString('utf8'), blobSha: file.sha};
}
function missionPath(path: string, id: string): {
  projectUid: string; parentContinuityId: string | null; type: string
} | null {
  const pieces = path.split('/');
  // Dossier of the project itself: docs/projects/<UID>/<UID>__<TYPE>.md.
  if (pieces.length === 4 && pieces[0] === 'docs' && pieces[1] === 'projects' && pieces[2] === id) {
    const type = pieces[3]!.startsWith(id + '__') && pieces[3]!.endsWith('.md')
      ? pieces[3]!.slice(id.length + 2, -3) : '';
    return /^[A-Za-z0-9_]+$/.test(type) ? {projectUid: id, parentContinuityId: null, type} : null;
  }
  if (pieces.length < 6 || pieces[0] !== 'docs' || pieces[1] !== 'projects'
    || !pieces[2] || pieces[3] !== 'chantiers') return null;
  const filename = pieces[pieces.length - 1]!;
  if (!filename.startsWith(id + '__') || !filename.endsWith('.md')) return null;
  const type = filename.slice(id.length + 2, -3);
  if (!type || !/^[A-Za-z0-9_]+$/.test(type)) return null;
  if (pieces.length === 6 && pieces[4] === id) {
    return {projectUid: pieces[2]!, parentContinuityId: null, type};
  }
  if (pieces.length === 8 && pieces[5] === 'subchantiers' && pieces[6] === id) {
    return {projectUid: pieces[2]!, parentContinuityId: pieces[4]!, type};
  }
  return null;
}

const DATE_DDMMYYYY = /^(\d{2})\/(\d{2})\/(\d{4})$/;
function dateFromHeading(line: string): string | null {
  const m = line.match(/\b(\d{2}\/\d{2}\/\d{4})\b/);
  if (!m) return null;
  const parsed = DATE_DDMMYYYY.exec(m[1]!);
  if (!parsed) return null;
  const day = Number(parsed[1]), month = Number(parsed[2]), year = Number(parsed[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day ? date.toISOString() : null;
}
export type MissionDocumentObservation = Readonly<{
  path: string; type: string; blobSha: string; text: string;
}>;
function decisionReferences(
  id: string, sha: string, observedAt: string, observations: readonly MissionDocumentObservation[]
): ContinuityEvent[] {
  const events: ContinuityEvent[] = [];
  for (const observation of observations) {
    if (observation.type !== 'DECISIONS' && observation.type !== 'CONTINUITY'
      && observation.type !== 'INTENTIONS') continue;
    const lines = observation.text.split(/\r?\n/);
    for (let i = 0; i < lines.length && events.length < MAX_EVENTS; i++) {
      const line = lines[i]!.trim();
      const decision = observation.type === 'DECISIONS'
        ? /^#{2,4}\s+(D\d{1,4})\b[^\n]*/i.exec(line) : null;
      const intent = observation.type === 'INTENTIONS'
        ? /^\|\s*(REG-INT-\d{1,4})\s*\|/.exec(line) : null;
      // Events without explicit dates cannot be promoted to historical chronology.
      if (!decision && !intent) continue;
      const occurredAt = dateFromHeading(line);
      if (!occurredAt || Date.parse(occurredAt) > Date.parse(observedAt)) continue;
      const evtId = (decision?.[1] ?? intent?.[1])!;
      const location = sourceUrl(sha, observation.path) + '#L' + (i + 1);
      events.push({
        eventId: evtId, ownerContinuityId: id,
        kind: decision ? 'DECISION' : 'INTENTION',
        occurredAt, description: line.slice(0, 500),
        predecessorId: null, evidence: {
          authority: 'GITHUB', reference: location,
          observedAt, sourceCommitSha: sha, verification: 'VERIFIED'
        }
      });
    }
  }
  return events;
}


/** All D-numbered headings remain discoverable even without a dated event. */

function decisionIndex(
  sha: string, observations: readonly MissionDocumentObservation[]
): Array<{id:string;heading:string;source:string}> {
  type Entry={id:string;heading:string;source:string;kind:'HEADING'|'BULLET'};
  const entries=new Map<string,Entry>();
  for(const doc of observations) {
    if(doc.type!=='DECISIONS')continue;
    const lines=doc.text.split(/\r?\n/);
    for(let i=0;i<lines.length;i++){
      const line=lines[i]!.trim();
      const heading=/^#{2,4}\s+(D\d{1,4}|A\d{1,4}-\d{1,4})(?:\s*[–-]\s*(D\d{1,4}))?\b/i.exec(line);
      const bullet=/^-\s+(?:\*\*)?(D\d{1,4}|A\d{1,4}-\d{1,4})\b/i.exec(line);
      if(!heading&&!bullet)continue;
      const firstId=(bullet??heading)![1]!.toUpperCase();
      const parent=/^D(\d+)$/.exec(firstId);
      const start=parent?Number(parent[1]):0;
      const end=parent&&heading?.[2]?Number(heading[2]):start;
      if(end<start||end-start>10)throw new Error('CONTINUITY_DECISION_RANGE_INVALID');
      const ref=sourceUrl(sha,doc.path)+'#L'+(i+1);
      for(let n=start;n<=end;n++){
        const id=parent?'D'+String(n).padStart(2,'0'):firstId;
        const kind=bullet?'BULLET' as const:'HEADING' as const;
        const item:Entry={id,heading:line.slice(0,500),source:ref,kind};
        const old=entries.get(id);
        if(old?.kind==='BULLET'&&kind==='HEADING')continue;
        if(old?.kind==='BULLET'&&kind==='BULLET'&&old.heading!==item.heading)
          throw new Error('CONTINUITY_DECISION_ID_CONFLICT');
        entries.set(id,item);
      }
    }
  }
  return [...entries.values()].sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true}))
    .map(({id,heading,source})=>({id,heading,source}));
}


const OSINT_ROOT = 'WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01';
const OSINT_INTENTIONS = 'docs/projects/WT-PROJECT-MCP-001/chantiers/'+OSINT_ROOT+'/'+OSINT_ROOT+'__INTENTIONS.md';
const OSINT_TASKS = 'docs/projects/WT-PROJECT-MCP-001/chantiers/'+OSINT_ROOT+'/'+OSINT_ROOT+'__TASKS.md';

async function publicMainSha(read: GithubContinuityReader): Promise<string> {
  const meta = await fetchJson(read, BASE);
  // This first transport adapter must not accidentally return private
  // repository content to arbitrary OAuth clients via a shared server PAT.
  if (meta.private !== false || meta.id !== REPO_ID || meta.full_name !== REPOSITORY) {
    throw new Error('CONTINUITY_REPOSITORY_AUTHORITY_UNVERIFIED');
  }
  const ref = await fetchJson(read, BASE + '/git/ref/heads/main');
  const gitRef = record(ref.object);
  const sha = gitRef?.sha;
  if (typeof sha !== 'string' || !SHA.test(sha)) {
    throw new Error('CONTINUITY_MAIN_SHA_UNVERIFIED');
  }
  return sha;
}

// Same repository, fixed files and revision checks as Rejoin. No client-supplied path.
export async function readOsintTasks(read: GithubContinuityReader = githubJsonRequestWithServerCredential) {
  const sha = await publicMainSha(read);
  const [tasks, intentions] = await Promise.all([
    fetchText(read, OSINT_TASKS, sha),
    // The principle is secondary: its absence is reported, never hides the work rows.
    fetchText(read, OSINT_INTENTIONS, sha).then(d => d.text, () => null)
  ]);
  return {sha, text: tasks.text, intentions};
}

function documentedWork(
  sha:string,observations:readonly MissionDocumentObservation[]
):Array<{id:string;source:string;classification:'DOCUMENTARY_ONLY'}>{
  const result:Array<{id:string;source:string;classification:'DOCUMENTARY_ONLY'}>=[];
  const seen=new Set<string>();
  for(const doc of observations){
    if(doc.type!=='TASKS')continue;
    const lines=doc.text.split(/\r?\n/);
    for(let i=0;i<lines.length;i++){
      const line=lines[i]!;
      const match=/^\|\s*\x60?([A-Z][A-Z0-9_-]{4,80})\x60?\s*\|/.exec(line);
      if(!match)continue;
      const id=match[1]!;
      if(doc.path===OSINT_TASKS){
        if(!id.startsWith(OSINT_ROOT+'-WORK-529-20261227-')||!/^.+-(?:0[0-9]|1[2-9])$/.test(id)
          ||id.length!==OSINT_ROOT.length+'-WORK-529-20261227-00'.length)continue;
      }else if(!/\bRG-\d{3}\b/.test(line)||(!/^REG-WP-\d{2}$/.test(id)&&!/^[A-Z][A-Z_]+$/.test(id)))continue;
      if(seen.has(id))continue;
      seen.add(id);
      result.push({id,source:sourceUrl(sha,doc.path)+'#L'+(i+1),classification:'DOCUMENTARY_ONLY'});
    }
  }
  return result;
}

type InheritedDocument=Readonly<{
  type:string;path:string;url:string;blobSha:string;
  ownerContinuityId:string;inherited:true;verification:'VERIFIED';
}>;

export type EvidencedCheckpoint=Readonly<{
  id:string;source:string;createdAt:string;author:string;
  sourceVerification:'VERIFIED';claimsVerification:'DECLARED';
  documentaryNextAction:string|null;
}>;

type SelectorDeclaration = Readonly<{
  selector:string;programCommentId:number;currentCommentId:number;
}>;
type DocumentaryProgramReference = Readonly<{
  id:string;source:string;createdAt:string;updatedAt:string;author:string;
  sourceVerification:'VERIFIED';claimsVerification:'DECLARED';
}>;
type DocumentarySelection = Readonly<{
  selector:string;source:string;verification:'DECLARED';
  programReferences:readonly DocumentaryProgramReference[];
}>;
// How a declared alias relates to the canonical dossier it resolves to. A
// principle or component is documentary: it never becomes a chantier or task.
type RequestedAlias = Readonly<{
  id:string;kind:'PRINCIPLE'|'COMPONENT'|null;authority:string|null;
  source:string;verification:'DECLARED';
}>;
function aliasQualification(marker:unknown,id:string):Pick<RequestedAlias,'kind'|'authority'>{
  const list=record(marker)?.qualifications;
  const matches=Array.isArray(list)?list.map(record).filter(q=>q?.id===id):[];
  const kind=matches[0]?.kind,authority=matches[0]?.authority;
  if(matches.length!==1||(kind!=='PRINCIPLE'&&kind!=='COMPONENT')||typeof authority!=='string'
    ||!authority.startsWith('https://github.com/'+REPOSITORY+'/')
    ||!/^issues\/\d+(?:#issuecomment-\d+)?$/.test(authority.slice(('https://github.com/'+REPOSITORY+'/').length))){
    return {kind:null,authority:null};
  }
  return {kind,authority};
}
type SelectorCheckpointScope = Readonly<{
  selector:string;currentCommentId:number;notBefore:string;
}>;

function positiveCommentId(value:unknown):value is number{
  return typeof value==='number'&&Number.isSafeInteger(value)&&value>0;
}
// Markdown examples are not declarations. Preserve real line numbers for evidence.
function topLevelMarkdownLines(text:string):Array<{line:string;number:number}>{
  const result:Array<{line:string;number:number}>=[];
  let fence:{char:string;width:number}|null=null;
  const lines=text.split(/\r?\n/);
  for(let i=0;i<lines.length;i++){
    const line=lines[i]!;
    const marker=/^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if(fence){
      if(marker&&marker[1]![0]===fence.char&&marker[1]!.length>=fence.width&&!marker[2]!.trim())fence=null;
      continue;
    }
    if(marker){fence={char:marker[1]![0]!,width:marker[1]!.length};continue;}
    if(!/^(?: {4}|\t)/.test(line))result.push({line,number:i+1});
  }
  return result;
}
function readSelectorDeclaration(
  doc:MissionDocumentObservation,selector:string,continuityId:string
):{declaration:SelectorDeclaration;line:number}|null{
  const matches:{declaration:SelectorDeclaration;line:number}[]=[];
  for(const {line,number} of topLevelMarkdownLines(doc.text)){
    if(!line.startsWith(SELECTOR_MARKER))continue;
    if(line.length>1024||!line.endsWith(' -->'))
      throw new Error('CONTINUITY_SELECTOR_DECLARATION_INVALID');
    let value:Record<string,unknown>|null;
    try{value=record(JSON.parse(line.slice(SELECTOR_MARKER.length,-4)));}
    catch{throw new Error('CONTINUITY_SELECTOR_DECLARATION_INVALID');}
    const declared=value?.selector,initial=value?.programCommentId,current=value?.currentCommentId;
    if(typeof declared!=='string'||!SELECTOR_ID.test(declared)
      ||declared.split('::')[0]!==continuityId
      ||!positiveCommentId(initial)||!positiveCommentId(current)||initial===current){
      throw new Error('CONTINUITY_SELECTOR_DECLARATION_INVALID');
    }
    if(declared===selector)matches.push({
      declaration:{selector:declared,programCommentId:initial,currentCommentId:current},line:number
    });
  }
  if(matches.length>1)throw new Error('CONTINUITY_SELECTOR_CONFLICT');
  return matches[0]??null;
}
// The issue holding a selector's comments is declared by the same document on
// main, never by the caller. Without a declaration, #430 stays the journal.
function selectorJournalIssue(doc:MissionDocumentObservation):number{
  const lines=topLevelMarkdownLines(doc.text).map(x=>x.line).filter(x=>x.startsWith(JOURNAL_MARKER));
  if(!lines.length)return DEFAULT_JOURNAL_ISSUE;
  let issue:unknown;
  if(lines.length===1&&lines[0]!.length<=1024&&lines[0]!.endsWith(' -->')){
    try{issue=record(JSON.parse(lines[0]!.slice(JOURNAL_MARKER.length,-4)))?.issue;}catch{}
  }
  if(!positiveCommentId(issue))throw new Error('CONTINUITY_JOURNAL_DECLARATION_INVALID');
  return issue;
}
function commentSource(issue:number,id:number):string{
  return 'https://github.com/'+REPOSITORY+(issue===DEFAULT_JOURNAL_ISSUE?'/pull/':'/issues/')+issue+'#issuecomment-'+id;
}
function selectorAction(body:string):string|null{
  const actions=topLevelMarkdownLines(body).flatMap(({line})=>{
    const m=/^\s*(?:\*\*)?NEXT_ACTION_CURRENT(?:\s+\([^()\n]{1,160}\))?(?:\*\*)?\s*:\s*(?:\*\*)?\s*(\S.*)$/.exec(line);
    return m?[m[1]!.trim()]:[];
  });
  return actions.length===1?actions[0]!.slice(0,1000):null;
}
function checkSelectorComment(
  comment:Record<string,unknown>,expectedId:number,observedAt:string,journalIssue:number
):DocumentaryProgramReference|null{
  const user=record(comment.user),createdAt=comment.created_at,updatedAt=comment.updated_at;
  if(comment.id!==expectedId||comment.issue_url!=='https://api.github.com'+BASE+'/issues/'+journalIssue
    ||user?.login!=='Patricked-code'||user.id!==270385782
    ||typeof createdAt!=='string'||typeof updatedAt!=='string'
    ||!Number.isFinite(Date.parse(createdAt))||!Number.isFinite(Date.parse(updatedAt))
    ||Date.parse(createdAt)>Date.parse(updatedAt)||Date.parse(updatedAt)>Date.parse(observedAt)){
    return null;
  }
  return {id:String(expectedId),source:commentSource(journalIssue,expectedId),
    createdAt,updatedAt,author:'Patricked-code',sourceVerification:'VERIFIED',claimsVerification:'DECLARED'};
}
async function readSelectorProgram(
  read:GithubContinuityReader,declaration:SelectorDeclaration,observedAt:string,journalIssue:number
):Promise<{references:DocumentaryProgramReference[];action:NonNullable<MissionColdReadResult['documentaryNextAction']>}>{
  const references:DocumentaryProgramReference[]=[];
  let action:MissionColdReadResult['documentaryNextAction']=null;
  for(const id of [declaration.programCommentId,declaration.currentCommentId]){
    let item:Record<string,unknown>;
    try{item=await fetchJson(read,BASE+'/issues/comments/'+id);}
    catch{throw new Error('CONTINUITY_SELECTOR_JOURNAL_UNVERIFIED');}
    const reference=checkSelectorComment(item,id,observedAt,journalIssue);
    // The immutable document anchors the comment IDs; the comment must also
    // carry this exact documentary selector, not a prefix or another scope.
    const selectorTokens=typeof item.body==='string'
      ?item.body.slice(0,2000).match(/[A-Za-z0-9_:-]+/g):null;
    if(!reference||typeof item.body!=='string'||!selectorTokens?.includes(declaration.selector)){
      throw new Error('CONTINUITY_SELECTOR_JOURNAL_UNVERIFIED');
    }
    references.push(reference);
    if(id===declaration.currentCommentId){
      const next=selectorAction(item.body);
      if(!next)throw new Error('CONTINUITY_SELECTOR_ACTION_INVALID');
      action={text:next,source:reference.source,verification:'DECLARED'};
    }
  }
  if(!action||Date.parse(references[1]!.createdAt)<Date.parse(references[0]!.createdAt))
    throw new Error('CONTINUITY_SELECTOR_JOURNAL_UNVERIFIED');
  return {references,action};
}

function findCurrentAction(
  sha:string,observations:readonly MissionDocumentObservation[]
):MissionColdReadResult['documentaryNextAction']{
  for(const type of ['SUIVI','CONTINUITY']){
    const doc=observations.find(x=>x.type===type);
    if(!doc)continue;
    const lines=doc.text.split(/\r?\n/);
    let found:{line:number;text:string}|null=null;
    for(let i=0;i<lines.length;i++){
      const raw=lines[i]!.trim();
      const heading=/^#{1,6}\s+NEXT_ACTION(?:_CURRENT)?\b/i.test(raw);
      const inline=/^(?:[-*]\s+)?(?:\*\*)?NEXT_ACTION(?:_CURRENT)?(?:\*\*)?\s*[:：]\s*/i.test(raw);
      if(!heading&&!inline)continue;
      const selected=[raw];
      for(let j=i+1;j<lines.length&&selected.length<5;j++){
        const next=lines[j]!.trim();
        // A Markdown heading is normally separated from its action paragraph
        // by an empty line. Do not return the heading alone as the action.
        if(!next&&heading&&selected.length===1)continue;
        if(!next||/^\|/.test(next)||/^#{1,6}\s/.test(next)
          ||/^(?:\*\*)?NEXT_ACTION(?:_CURRENT)?\b/i.test(next))break;
        selected.push(next);
      }
      if(heading&&selected.length===1)continue;
      found={line:i+1,text:selected.join('\n').slice(0,1000)};
    }
    if(found)return {text:found.text,source:sourceUrl(sha,doc.path)+'#L'+found.line,
      verification:'DECLARED'};
  }
  return null;
}

async function readCanonicalCheckpoints(
  read:GithubContinuityReader,continuityId:string,observedAt:string,
  scope?:SelectorCheckpointScope,journalOverride?:number
):Promise<{items:EvidencedCheckpoint[];error:string|null}>{
  const items:EvidencedCheckpoint[]=[];
  const journalIssue = journalOverride ?? (!scope && continuityId === 'WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01' ? 529 : DEFAULT_JOURNAL_ISSUE);
  const seen=new Set<number>();
  try{
    const pageSize=scope?25:100,maxPages=400/pageSize;
    for(let page=1;page<=maxPages;page++){
      const response=await read(BASE+'/issues/'+journalIssue+'/comments?per_page='+pageSize+'&page='+page);
      if(!response.ok)return {items,error:'CHECKPOINT_SOURCE_'+statusCode(response.status)};
      if(!Array.isArray(response.json))return {items,error:'CHECKPOINT_SOURCE_INVALID'};
      for(const raw of response.json){
        const c=record(raw),u=record(c?.user);
        if(!c||u?.login!=='Patricked-code')continue;
        const id=c.id,at=c.created_at,body=c.body;
        if(typeof id!=='number'||!Number.isSafeInteger(id)||id<=0||seen.has(id)
          ||typeof at!=='string'||typeof body!=='string'
          ||!Number.isFinite(Date.parse(at))||Date.parse(at)>Date.parse(observedAt))continue;
        // A new exact-scope checkpoint must not be inherited by the native root.
        const heading=body.trimStart().split(/\r?\n/,1)[0]??'';
        const headingSelector=heading.startsWith('### Checkpoint — ')
          ?heading.slice('### Checkpoint — '.length):'';
        let action:string|null=null;
        if(scope){
          if(headingSelector!==scope.selector)continue;
          const versions=topLevelMarkdownLines(body).map(x=>x.line).filter(line=>
            /^\*\*PROGRAMME_CURRENT_ID\*\*\s*:/.test(line.trim()));
          if(versions.length!==1||versions[0]!.trim()!=='**PROGRAMME_CURRENT_ID** : '+scope.currentCommentId
            ||Date.parse(at)<Date.parse(scope.notBefore))continue;
          if(!checkSelectorComment(c,id,observedAt,journalIssue))continue;
          action=selectorAction(body);
          if(!action)return {items,error:'CONTINUITY_SELECTOR_ACTION_INVALID'};
        }else{
          if(SELECTOR_ID.test(headingSelector))continue;
          // Historical root contract remains intact.
          if(!body.slice(0,900).includes(continuityId)
            ||!/\b(?:checkpoint|CP-\d{1,4})\b/i.test(body.slice(0,250)))continue;
          action=body.split(/\r?\n/).find(line=>
            /^\s*\*{0,2}NEXT_ACTION_CURRENT\*{0,2}\s*:/i.test(line)
            ||(continuityId===OSINT_ROOT && /^\s*NEXT_ACTION_CURRENT\s+—\s+\S/i.test(line)))??null;
        }
        seen.add(id);
        items.push({id:String(id),source:commentSource(journalIssue,id),createdAt:at,author:'Patricked-code',
          sourceVerification:'VERIFIED',claimsVerification:'DECLARED',
          documentaryNextAction:action?action.trim().slice(0,1000):null});
      }
      if(response.json.length<pageSize)break;
      if(page===maxPages)return {items,error:'CHECKPOINT_HISTORY_TRUNCATED'};
    }
  }catch{return {items,error:'CHECKPOINT_SOURCE_UNAVAILABLE'};}
  items.sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt)||Number(a.id)-Number(b.id));
  return {items,error:null};
}


export type MissionColdReadResult=Readonly<{
  schemaVersion:1;status:'PARTIAL'|'UNVERIFIED'|'NOT_FOUND'|'BLOCKED';
  continuityId:string;sourceRepository:string;sourceCommitSha:string|null;
  requestedSelector?:string;documentarySelection?:DocumentarySelection;requestedAlias?:RequestedAlias;
  observedAt:string;projectUid:string|null;parentContinuityId:string|null;
  documentationIndex:readonly Readonly<{type:string;path:string;url:string;blobSha:string;verification:'VERIFIED'}>[];
  inheritedDocumentationIndex:readonly InheritedDocument[];
  historicalDecisions:readonly Readonly<{id:string;heading:string;source:string}>[];
  historyNextOffset:number|null;
  workPackages:readonly Readonly<{id:string;source:string;classification:'DOCUMENTARY_ONLY'}>[];
  documentaryNextAction:Readonly<{text:string;source:string;verification:'DECLARED'}>|null;
  checkpointHistory:readonly EvidencedCheckpoint[];
  latestVerifiedCheckpoint:EvidencedCheckpoint|null;
  liveState:null;projectId:null;realTaskIds:readonly string[];
  missingAuthorities:readonly string[];blockers:readonly string[];
  suggestedNextRead:readonly string[];automaticExecutionAuthorized:false;
}>;

export async function recoverMissionFromGithub(
  continuityId: string, read: GithubContinuityReader,
  options: {historyOffset?: number; historyLimit?: number; observedAt?: string; _aliasDepth?: number} = {}
): Promise<MissionColdReadResult> {
  if((options._aliasDepth??0)>1)throw new Error('CONTINUITY_ALIAS_CYCLE_DETECTED');
  if (!INPUT_ID.test(continuityId)) throw new Error('CONTINUITY_ID_INVALID');
  const requestedSelector=SELECTOR_ID.test(continuityId)?continuityId:null;
  if(requestedSelector)continuityId=requestedSelector.split('::')[0]!;
  if(!ID.test(continuityId))throw new Error('CONTINUITY_ID_INVALID');
  const offset = options.historyOffset ?? 0;
  const limit = options.historyLimit ?? DEFAULT_PAGE_SIZE;
  if (!Number.isSafeInteger(offset) || offset < 0
    || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    throw new Error('CONTINUITY_HISTORY_PAGE_INVALID');
  }
  const observedAt = options.observedAt ?? new Date().toISOString();
  if (!Number.isFinite(Date.parse(observedAt))) throw new Error('CONTINUITY_OBSERVED_AT_INVALID');
  const sha = await publicMainSha(read);
  const index = await fetchText(read, INVENTORY, sha);
  let inventory: unknown;
  try {inventory = JSON.parse(index.text);} catch {throw new Error('CONTINUITY_INDEX_INVALID');}
  const parsed = record(inventory);
  const entries = parsed?.entries;
  if (!Array.isArray(entries)) throw new Error('CONTINUITY_INDEX_INVALID');

  const found = entries.flatMap(entry => {
    const path = record(entry)?.path;
    if (typeof path !== 'string') return [];
    const match = missionPath(path, continuityId);
    return match ? [{...match, path}] : [];
  }).sort((a,b)=>a.path.localeCompare(b.path));
  const notFound=(reason:string):MissionColdReadResult=>({
    schemaVersion: 1, status: 'NOT_FOUND', continuityId,
    ...(requestedSelector?{requestedSelector}:{}),
    sourceRepository: REPOSITORY, sourceCommitSha: sha,
    observedAt, projectUid: null, parentContinuityId: null,
    documentationIndex: [], historicalDecisions: [], workPackages: [],
    historyNextOffset: null, documentaryNextAction: null, liveState: null,
    inheritedDocumentationIndex: [], checkpointHistory: [], latestVerifiedCheckpoint: null,
    projectId: null, realTaskIds: [],
    missingAuthorities: [reason],
    blockers: ['PROJECT_BINDING_NOT_ATTESTED'], suggestedNextRead: [],
    automaticExecutionAuthorized: false
  });
  if (!found.length){
    // Alias resolution: scan CONTINUITY docs for an aliases marker matching the queried ID.
    const ALIAS_RE=new RegExp('^<!--\\s*MCP_CONTINUITY_ALIAS_V1\\s+(.+?)\\s*-->','m');
    const ALIAS_BUDGET=50;
    const candidates:Array<{canonical:string;alias:RequestedAlias}>=[];
    let scanned=0,fetchErrors=0;
    for(const entry of entries){
      if(scanned>=ALIAS_BUDGET)break;
      const epath=record(entry)?.path;
      if(typeof epath!=='string'||!epath.endsWith('__CONTINUITY.md'))continue;
      scanned++;
      let text:string;
      try{text=(await fetchText(read,epath,sha)).text;}catch{fetchErrors++;continue;}
      const am=ALIAS_RE.exec(text);
      if(!am)continue;
      let parsed:unknown;
      try{parsed=JSON.parse(am[1]!);}catch{continue;}
      const aliases=record(parsed)?.aliases;
      if(!Array.isArray(aliases)||!aliases.includes(continuityId))continue;
      const canonical=record(parsed)?.canonical;
      if(typeof canonical!=='string'||!ID.test(canonical))continue;
      if(canonical===continuityId)continue; // self-alias cycle guard
      candidates.push({canonical,alias:{id:continuityId,...aliasQualification(parsed,continuityId),
        source:sourceUrl(sha,epath)+'#L'+text.slice(0,am.index).split('\n').length,verification:'DECLARED'}});
    }
    if(candidates.length===1){
      const resolved=await recoverMissionFromGithub(candidates[0]!.canonical,read,{historyOffset:offset,historyLimit:limit,observedAt,_aliasDepth:(options._aliasDepth??0)+1});
      return {...resolved,requestedAlias:candidates[0]!.alias};
    }
    if(candidates.length>1){
      return notFound('CONTINUITY_ALIAS_AMBIGUOUS:'+candidates.map(c=>c.canonical).join(','));
    }
    if(fetchErrors>0&&scanned===fetchErrors){
      return notFound('CONTINUITY_ALIAS_SOURCE_UNAVAILABLE');
    }
    return notFound('CONTINUITY_ID_NOT_INDEXED_IN_CANONICAL_REPOSITORY');
  }
  const projectUids = [...new Set(found.map(x => x.projectUid))];
  const parents = [...new Set(found.map(x=>x.parentContinuityId ?? ''))];
  if (projectUids.length !== 1 || parents.length !== 1 || found.length > MAX_FILES) {
    throw new Error('CONTINUITY_DOCUMENT_IDENTITY_CONFLICT');
  }

  const observations: MissionDocumentObservation[] = [];
  const missing: string[] = [];
  for (const item of found) {
    try {
      const source = await fetchText(read, item.path, sha);
      observations.push({path: item.path, type: item.type, blobSha: source.blobSha, text: source.text});
    } catch {
      missing.push('DOCUMENT_UNAVAILABLE:' + item.type);
    }
  }
  let documentarySelection:DocumentarySelection|undefined;
  let scope:SelectorCheckpointScope|undefined;
  let selectedAction:MissionColdReadResult['documentaryNextAction']=null;
  let selectorJournal:number|undefined;
  if(requestedSelector){
    if(parents[0])throw new Error('CONTINUITY_SELECTOR_PARENT_REQUIRED');
    const continuity=observations.find(x=>x.type==='CONTINUITY');
    if(!continuity)throw new Error('CONTINUITY_SELECTOR_SOURCE_UNVERIFIED');
    const match=readSelectorDeclaration(continuity,requestedSelector,continuityId);
    if(!match)return notFound('CONTINUITY_SELECTOR_NOT_INDEXED');
    selectorJournal=selectorJournalIssue(continuity);
    const program=await readSelectorProgram(read,match.declaration,observedAt,selectorJournal);
    documentarySelection={selector:requestedSelector,source:sourceUrl(sha,continuity.path)+'#L'+match.line,
      verification:'DECLARED',programReferences:program.references};
    scope={selector:requestedSelector,currentCommentId:match.declaration.currentCommentId,
      notBefore:program.references[1]!.updatedAt};
    selectedAction=program.action;
  }
  const docs: ContinuityDocument[] = observations.map(item=>({
    ownerContinuityId: continuityId, documentType: item.type, path: item.path,
    inherited: false,
    evidence: {authority: 'GITHUB', reference: sourceUrl(sha, item.path),
      observedAt, sourceCommitSha: sha, verification: 'VERIFIED'}
  }));

  // Child authorities are local; explicit inherited links retain parent ownership.
  const inheritedDocumentationIndex:InheritedDocument[]=[];
  if(parents[0]){
    const owner=parents[0]!;
    for(const type of ['MISSION','IMPLEMENTATION_PLAN','DOCUMENT_AUTHORITIES']){
      const path='docs/projects/'+projectUids[0]+'/chantiers/'+owner+'/'+owner+'__'+type+'.md';
      const indexed=entries.some(item=>record(item)?.path===path&&Boolean(missionPath(path,owner)));
      if(!indexed){missing.push('INHERITED_DOCUMENT_UNINDEXED:'+type);continue;}
      try{
        const file=await fetchText(read,path,sha);
        inheritedDocumentationIndex.push({type,path,url:sourceUrl(sha,path),
          blobSha:file.blobSha,ownerContinuityId:owner,
          inherited:true,verification:'VERIFIED'});
      }catch{missing.push('INHERITED_DOCUMENT_UNAVAILABLE:'+type);}
    }
  }
  const rawEvents = decisionReferences(continuityId, sha, observedAt, observations);
  const projection = buildMissionContinuityReadProjection({
    continuityId, parentContinuityId: parents[0] || null,
    projectUid: projectUids[0]!, repositoryId: 'github:' + REPOSITORY,
    ownerScope: continuityId, observedAt, sourceCommitSha: sha,
    identityCrosswalk: null, federation: null, documents: docs,
    timeline: rawEvents, workPackages: [], taskBindings: [], candidateActions: [],
    historyOffset: offset, historyPageSize: limit
  });

  const sortedDecisions = decisionIndex(sha, observations);
  const workPackages = documentedWork(sha, observations);
  const selected = sortedDecisions.slice(offset,offset+limit);

  const required=parents[0]
    ? ['MANDATE','DECISIONS','CONTINUITY','ROADMAP','SOURCE_OF_TRUTH',
      'AGENTS','MEMORY','SUIVI','TASKS','TODO','EVIDENCE_INDEX','ARCHITECTURE','CARTOGRAPHY']
    : ['MISSION','DECISIONS','CONTINUITY','ROADMAP','IMPLEMENTATION_PLAN',
      'SOURCE_OF_TRUTH','DOCUMENT_AUTHORITIES','AGENTS','MEMORY','INTENTIONS',
      'SUIVI','TASKS','TODO','EVIDENCE_INDEX'];
  for(const item of required){
    if(!observations.some(x=>x.type===item))missing.push('DOCUMENT_MISSING:'+item);
  }
  // Extract journal issue from CONTINUITY doc if declared.
  let journalOverride:number|undefined;
  const continuityDoc=observations.find(x=>x.type==='CONTINUITY');
  if(continuityDoc){
    const jm=/<!--\s*MCP_CONTINUITY_JOURNAL_V1\s+(\{.+?\})\s*-->/.exec(continuityDoc.text);
    if(jm){try{const j=JSON.parse(jm[1]!);if(typeof j?.issue==='number'&&Number.isSafeInteger(j.issue)&&j.issue>0)journalOverride=j.issue;}catch{}}
  }
  // GitHub verifies existence/author/date, not claims within comments.
  // The parent journal is not a checkpoint authority for the child.
  // Nor is a project's shared journal: its checkpoints belong to their own work.
  // A dossier under `chantiers/` keeps its own, even when its ID is the project UID.
  const projectRootOnly=found.every(x=>x.path.split('/').length===4);
  const checkpointRead=parents[0]||(projectRootOnly&&!scope)?{items:[] as EvidencedCheckpoint[],error:null}
    :await readCanonicalCheckpoints(read,continuityId,observedAt,scope,selectorJournal??journalOverride);
  const latestVerifiedCheckpoint=checkpointRead.items.at(-1)??null;
  let documentaryNextAction=requestedSelector
    ?(checkpointRead.error?null:selectedAction)
    :findCurrentAction(sha,observations);
  if(requestedSelector&&!checkpointRead.error&&latestVerifiedCheckpoint?.documentaryNextAction)
    documentaryNextAction={text:latestVerifiedCheckpoint.documentaryNextAction,
      source:latestVerifiedCheckpoint.source,verification:'DECLARED'};
  // The scoped SUIVI/CONTINUITY is the declared current-action authority.
  // A GitHub checkpoint is fallback evidence, never an overwrite of that local
  // authority (its claims remain DECLARED even when its source exists).
  if(!requestedSelector&&!documentaryNextAction && latestVerifiedCheckpoint?.documentaryNextAction){
    documentaryNextAction={text:latestVerifiedCheckpoint.documentaryNextAction,
      source:latestVerifiedCheckpoint.source,verification:'DECLARED'};
  }

  missing.push('PROJECT_BINDING_NOT_ATTESTED','CUG_INSTALLATION_NOT_ATTESTED',
    'TASK_SCOPE_BINDINGS_NOT_ATTESTED','LIVE_STATE_NOT_OBSERVED');
  const blockers=[...new Set([
    ...projection.blockers.filter(x=>x!=='VERIFIED_CHECKPOINT_MISSING'||!latestVerifiedCheckpoint),
    ...missing,...(checkpointRead.error?[checkpointRead.error]:[])
  ])].sort();
  return {
    schemaVersion:1, status: observations.length ? 'PARTIAL' : 'BLOCKED',
    continuityId, sourceRepository:REPOSITORY, sourceCommitSha:sha, observedAt,
    ...(requestedSelector?{requestedSelector,documentarySelection}:{}),
    projectUid:projectUids[0]!, parentContinuityId:parents[0]||null,
    inheritedDocumentationIndex, checkpointHistory:checkpointRead.items,
    latestVerifiedCheckpoint,
    documentationIndex:observations.map(x=>({
      type:x.type,path:x.path,url:sourceUrl(sha,x.path),
      blobSha:x.blobSha,verification:'VERIFIED' as const
    })),
    historicalDecisions:selected,
    workPackages,
    historyNextOffset:offset+limit<sortedDecisions.length ? offset+limit : null,
    documentaryNextAction, liveState:null, projectId:null, realTaskIds:[],
    missingAuthorities:missing, blockers,
    suggestedNextRead: [...(documentarySelection?.programReferences.map(x=>x.source)??[]),
      ...(requestedSelector&&latestVerifiedCheckpoint?[latestVerifiedCheckpoint.source]:[]),
      ...docs.map(x=>x.evidence.reference)],
    automaticExecutionAuthorized:false
  };
}


export type ObservedMissionLiveState=Readonly<{
  stateVersion:number;observedAt:string;freshness:string;alignment:string;
  githubHead:string|null;s1Head:string|null;runtimeRevision:string|null;runtimeHealth:string|null;
}>;

/** Live readback is evidence, never a grant to execute documentary tasks. */
export function applyObservedMissionLiveState(
  result:MissionColdReadResult,liveState:ObservedMissionLiveState|null
){
  const missingAuthorities=liveState
    ?result.missingAuthorities.filter(x=>x!=='LIVE_STATE_NOT_OBSERVED')
    :[...result.missingAuthorities];
  const blockers=liveState
    ?[...new Set([...result.blockers.filter(x=>x!=='LIVE_STATE_NOT_OBSERVED'),
       ...(liveState.githubHead&&liveState.githubHead===result.sourceCommitSha?[]:['GITHUB_LIVE_SHA_MISMATCH']),
       ...(liveState.freshness==='CURRENT'?[]:['LIVE_STATE_STALE'])])].sort()
    :[...result.blockers];
  return {...result,liveState,missingAuthorities,blockers,
    automaticExecutionAuthorized:false as const};
}

type NativeTask=Readonly<{taskId:string;repository:string;intentKey:string;status:string;updatedAt:string;
  ownerGovernedSessionId:string|null}>;

/** Tasks whose intentKey carries this exact ID in the governed queue. The key is
 *  declared by an agent: it locates the task, it does not attest a scope binding. */
export function applyNativeTaskReferences<T extends {readonly continuityId:string}>(
  result:T,tasks:readonly NativeTask[]|null
){
  const key=result.continuityId.toLowerCase();
  const found=(tasks??[]).filter(t=>t.repository===REPOSITORY&&
    (t.intentKey===key||t.intentKey.startsWith(key+':')));
  return {...result,nativeTaskReferences:{
    status:!tasks?'QUEUE_NOT_OBSERVED' as const:found.length?'OBSERVED' as const:'NONE_FOUND' as const,
    verification:'DECLARED' as const, total:found.length,
    tasks:found.slice(-20).map(t=>({taskId:t.taskId,status:t.status,updatedAt:t.updatedAt,
      ownerPresent:t.ownerGovernedSessionId!==null}))
  }};
}

type ProjectRegistry=Pick<GitRegistryProjectEvidence,
  'available'|'sourceSchemaVersion'|'digest'|'mappings'>
  &Readonly<{projects:readonly Pick<GitRegistryProjectEvidence['projects'][number],'projectId'|'projectUid'>[]}>;

/** What the existing GitRegistry says about the documentary project UID. It only
 *  explains the reservation: a record alone never attests an operational binding. */
export function applyProjectRegistryEvidence<T extends {readonly projectUid:string|null}>(
  result:T,registry:ProjectRegistry|null
){
  const seen=registry?.available&&registry.digest?registry:null;
  const records=seen?.projects.filter(p=>p.projectUid===result.projectUid).length??0;
  return {...result,projectBindingEvidence:{
    status:!seen?'REGISTRY_NOT_OBSERVED' as const:records===0?'PROJECT_RECORD_MISSING' as const
      :records>1?'PROJECT_RECORD_AMBIGUOUS' as const:'PROJECT_RECORD_FOUND_NOT_ATTESTED' as const,
    documentaryProjectUid:result.projectUid,
    registrySchemaVersion:seen?.sourceSchemaVersion??null,registryDigest:seen?.digest??null,
    repositoryMappings:seen?.mappings.filter(m=>
      m.repositoryId.toLowerCase()==='github:'+REPOSITORY.toLowerCase()).length??0
  }};
}

export function registerMissionContinuityReadTools(
  server: McpServer, read: GithubContinuityReader = githubJsonRequestWithServerCredential
): void {
  server.registerTool('mcp_rejoin_continuity', {
    title:'Rejoin Mission by Continuity ID (Read Only)',
    description:'From a Continuity ID or its registered documentary selector only, recover the mission documents and evidenced history from the canonical public MCP GitHub repository. Selectors have no task or runtime authority. Reports missing Project Binding, CUG, Task Queue and runtime authorities without guessing them; NEVER claims a task or writes. Requires an authenticated MCP connection.',
    inputSchema: {
      continuityId: z.string().regex(INPUT_ID).min(6).max(187),
      historyOffset: z.number().int().nonnegative().optional(),
      historyLimit: z.number().int().min(1).max(100).optional()
    },
    annotations:{readOnlyHint:true,destructiveHint:false}
  }, async ({continuityId,historyOffset,historyLimit}) => {
    try {
      const result=await recoverMissionFromGithub(continuityId,read,{historyOffset,historyLimit});
      // Existing S1/G1 runtime authority: read its safe summary only.
      // A stale cached state is not a new deployment attestation.
      const current=await liveStateEngine.getCurrent().catch(()=>null);
      const liveState=current ? {
        stateVersion:current.stateVersion, observedAt:current.generatedAt,
        freshness:current.freshness, alignment:current.alignment.global,
        githubHead:current.github.head, s1Head:current.s1.head,
        runtimeRevision:current.runtime.revision,
        runtimeHealth:current.runtime.health
      } : null;
      const queue=await getGovernedTaskToolDependencies().queue.listVisibleTasks().catch(()=>null);
      const registry=await readGitRegistryProjectEvidence().catch(()=>null);
      const merged=applyProjectRegistryEvidence(
        applyNativeTaskReferences(applyObservedMissionLiveState(result,liveState),queue?.tasks??null),registry);
      return {content:[{type:'text' as const,text:JSON.stringify(merged)}]};
    } catch(error) {
      const code=error instanceof Error && /^[A-Z_]{6,80}$/.test(error.message)
        ? error.message : 'CONTINUITY_RECOVERY_UNAVAILABLE';
      return {isError:true,content:[{type:'text' as const,text:JSON.stringify({ok:false,code})}]};
    }
  });
}
