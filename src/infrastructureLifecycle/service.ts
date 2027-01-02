import { observeMcpCapacity, sameObservedFilesystem, type Host, type CapacityObservation } from './capacityProbe.js';
import { observeDockerReferences, type DockerReferenceObservation } from './dockerInventory.js';
import { observeDockerStorage, type DockerStorageObservation } from './dockerStorage.js';
import { observeBackupAutomation, type BackupAutomationObservation } from './backupAutomation.js';
import { observeBackupStore, type BackupStoreObservation } from './backupStore.js';
import { observeBackupSchedule, type BackupScheduleObservation } from './backupSchedule.js';
import { observeDataStores, type DataStoreObservation } from './dataStores.js';
import { observeBackupCoverage, type BackupCoverageObservation } from './backupCoverage.js';
import { observeContainerLogs, type ContainerLogObservation } from './containerLogs.js';
import { observeDeletedFiles, type DeletedFileObservation } from './deletedFiles.js';
import { observeHostLogs, type HostLogObservation } from './hostLogs.js';
import { observePrivateReceipts, type PrivateReceiptObservation } from './privateReceiptObservation.js';
import { observeFreeboxCapacity, type FreeboxCapacityObservation } from './freeboxCapacity.js';
import { observeScriptValidation,type ScriptValidationObservation } from './scriptValidation.js';
import { DockerBackupBounds } from './maintenancePlan.js';

export const AILM_TOOL = 'mcp_infrastructure_lifecycle';
export const AILM_SCOPES = ['s1','s2','freebox','all'] as const;
export type AilmScope = typeof AILM_SCOPES[number];
export const AILM_OPERATIONS = ['status','audit','plan'] as const;
export type AilmOperation = typeof AILM_OPERATIONS[number];
type CleanupReader = (host:Host)=>Promise<unknown>;
type CapacityReader = typeof observeMcpCapacity;
export function isAilmScope(x:unknown):x is AilmScope {
  return typeof x==='string' && (AILM_SCOPES as readonly string[]).includes(x);
}
export function isAilmOperation(x:unknown):x is AilmOperation {
  return typeof x==='string' && (AILM_OPERATIONS as readonly string[]).includes(x);
}
const unavailable = [
  'TRUSTED_PRIVATE_RECEIPT_ADAPTER_REQUIRED',
  'FREEBOX_LIVE_CAPACITY_ADAPTER_REQUIRED',
  'SCRIPT_MANIFEST_AND_MACHINE_IDENTITY_REQUIRED',
  'GOVERNED_EFFECT_EXECUTOR_REQUIRED'
] as const;
export function createInfrastructureLifecycleService(
  capacity:CapacityReader, cleanup:CleanupReader, now:()=>number=Date.now, docker?: (host:Host)=>Promise<DockerReferenceObservation>, backupAutomation?:()=>Promise<BackupAutomationObservation>, privateReceipts?:()=>Promise<PrivateReceiptObservation>, freeboxCapacity?:()=>Promise<FreeboxCapacityObservation>, scriptValidation?:()=>Promise<ScriptValidationObservation>, dockerStorage?:(host:Host)=>Promise<DockerStorageObservation>, backupStore?:(host:Host)=>Promise<BackupStoreObservation>, backupSchedule?:(host:Host)=>Promise<BackupScheduleObservation>, dataStores?:(host:Host)=>Promise<DataStoreObservation>, backupCoverage?:typeof observeBackupCoverage, containerLogs?:(host:Host)=>Promise<ContainerLogObservation>, deletedFiles?:(host:Host)=>Promise<DeletedFileObservation>, hostLogs?:(host:Host)=>Promise<HostLogObservation>
) {
  // A single active read cycle per server. No queued or overlapping SSH scans.
  const active=new Set<Host>();
  let freeboxActive=false;
  let scriptValidationActive=false;
  async function observe(host:Host, operation:AilmOperation) {
    if(active.has(host)) return {host,status:'BUSY' as const,measurements:[],aliases:[],cleanup:null,dockerReferences:null,dockerStorage:null,containerLogs:null,deletedFiles:null,hostLogs:null,backupStore:null,backupSchedule:null,dataStores:null,backupCoverage:null,privateReceipts:null};
    active.add(host);
    try {
      const measurements:CapacityObservation[]=[];
      for(const [target,kind] of [
        ['ROOT','BYTES'],['ROOT','INODES'],['DOCKER_STORAGE','BYTES'],['RELAY_STORAGE','BYTES']
      ] as const) {
        try { measurements.push(await capacity(host,target,kind)); }
        catch { measurements.push({host,target,kind,status:'UNVERIFIED',reason:'PROBE_UNAVAILABLE',writesPerformed:false}); }
      }
      const aliases:{target:string;sameAs:string}[]=[];
      for(let i=0;i<measurements.length;i++){
        const current=measurements[i]!;
        const previous=measurements.slice(0,i).find(x=>sameObservedFilesystem(x,current));
        if(previous) aliases.push({target:current.target,sameAs:previous.target});
      }
      let dockerReferences:DockerReferenceObservation|null=null;
      if(docker) {
        try {dockerReferences=await docker(host);} catch {dockerReferences={status:'UNVERIFIED',reason:'DOCKER_INVENTORY_UNAVAILABLE',writesPerformed:false};}
      }
      let storage:DockerStorageObservation|null=null;
      if(dockerStorage) {
        try {storage=await dockerStorage(host);} catch {storage={status:'UNVERIFIED',reason:'DOCKER_STORAGE_UNAVAILABLE',writesPerformed:false};}
      }
      let logs:ContainerLogObservation|null=null;
      if(containerLogs) {
        try {logs=await containerLogs(host);} catch {logs={status:'UNVERIFIED',reason:'CONTAINER_LOGS_UNAVAILABLE',writesPerformed:false};}
      }
      let deleted:DeletedFileObservation|null=null;
      if(deletedFiles) {
        try {deleted=await deletedFiles(host);} catch {deleted={status:'UNVERIFIED',reason:'DELETED_FILES_UNAVAILABLE',writesPerformed:false};}
      }
      let systemLogs:HostLogObservation|null=null;
      if(hostLogs) {
        try {systemLogs=await hostLogs(host);} catch {systemLogs={status:'UNVERIFIED',reason:'HOST_LOGS_UNAVAILABLE',writesPerformed:false};}
      }
      let backups:BackupStoreObservation|null=null;
      if(backupStore) {
        try {backups=await backupStore(host);} catch {backups={status:'UNVERIFIED',reason:'BACKUP_STORE_UNAVAILABLE',writesPerformed:false};}
      }
      let schedule:BackupScheduleObservation|null=null;
      if(backupSchedule) {
        try {schedule=await backupSchedule(host);} catch {schedule={status:'UNVERIFIED',reason:'BACKUP_SCHEDULE_UNAVAILABLE',writesPerformed:false};}
      }
      let stores:DataStoreObservation|null=null;
      if(dataStores) {
        try {stores=await dataStores(host);} catch {stores={status:'UNVERIFIED',reason:'DATA_STORES_UNAVAILABLE',writesPerformed:false};}
      }
      let coverage:BackupCoverageObservation|null=null;
      if(backupCoverage) {
        try {coverage=await backupCoverage(host,stores,schedule);} catch {coverage={status:'UNVERIFIED',reason:'BACKUP_COVERAGE_UNAVAILABLE',writesPerformed:false};}
      }
      let receipts:PrivateReceiptObservation|null=null;
      if(host==='s2'&&privateReceipts){
        try{receipts=await privateReceipts();}catch{receipts={status:'UNVERIFIED',reason:'PRIVATE_EVIDENCE_PROBE_UNAVAILABLE',effectAuthorized:false,writesPerformed:false};}
      }
      let review:unknown=null;
      if(operation==='plan') {
        try { review=await cleanup(host); } catch { review={status:'UNVERIFIED',reasonCode:'CLEANUP_OBSERVATION_UNAVAILABLE'}; }
      }
      return {host,status:measurements.every(x=>x.status==='OBSERVED')?'OBSERVED' as const:'PARTIAL' as const,
        measurements,aliases,cleanup:review,dockerReferences,dockerStorage:storage,containerLogs:logs,deletedFiles:deleted,hostLogs:systemLogs,backupStore:backups,backupSchedule:schedule,dataStores:stores,backupCoverage:coverage,privateReceipts:receipts};
    } finally {active.delete(host);}
  }
  return async function run(scope:unknown,operation:unknown) {
    if(!isAilmScope(scope)||!isAilmOperation(operation)) throw Error('AILM_INVALID_REQUEST');
    const hosts:Host[]=scope==='all'?['s1','s2']:scope==='freebox'?[]:[scope];
    const observations=operation==='status'?[]:await Promise.all(hosts.map(host=>observe(host,operation)));
    let existingBackupAutomation:BackupAutomationObservation|null=null;
    if(operation!=='status'&&(scope==='s2'||scope==='all')&&backupAutomation){
      try{existingBackupAutomation=await backupAutomation();}catch{existingBackupAutomation={status:'UNVERIFIED',reason:'TIMER_PROBE_UNAVAILABLE',writesPerformed:false};}
    }
    let freebox:FreeboxCapacityObservation={status:'UNVERIFIED',reason:'DESTINATION_CAPACITY_ADAPTER_REQUIRED',writesPerformed:false};
    if(operation!=='status'&&(scope==='all'||scope==='freebox')&&freeboxCapacity){
      if(freeboxActive)freebox={status:'UNVERIFIED',reason:'FREEBOX_OBSERVATION_BUSY',writesPerformed:false};
      else{
        freeboxActive=true;
        try{freebox=await freeboxCapacity();}catch{freebox={status:'UNVERIFIED',reason:'FREEBOX_API_UNAVAILABLE_OR_NOT_ADMITTED',writesPerformed:false};}
        finally{freeboxActive=false;}
      }
    }
    let scripts:ScriptValidationObservation|null=null;
    if(operation==='plan'&&scope==='all'&&scriptValidation&&!scriptValidationActive){
      scriptValidationActive=true;
      try{scripts=await scriptValidation();}finally{scriptValidationActive=false;}
    }
    return {
      schemaVersion:1,scope,operation,observedAt:new Date(now()).toISOString(),
      status:operation==='status'?'CAPABILITY_STATUS':'PARTIAL_READ_ONLY',
      writesPerformed:false,effectAuthorized:false,automaticExecutionAuthorized:false,
      observations,existingBackupAutomation,freebox,scripts,
      prc17:{nextStep:'WAIT',reasons:unavailable,bounds:DockerBackupBounds},
      capabilities:{capacity:'CALLABLE',cleanupPlan:'CALLABLE_READ_ONLY',receiptVerification:'PRIVATE_STRUCTURE_READER_CONFIG_REQUIRED',
        scriptRevision:'SOURCE_AND_SYNTAX_VALIDATION_CONFIG_REQUIRED',maintenancePlanner:'MODULE_DEPLOYED_TRUSTED_OBSERVATIONS_REQUIRED',
        deduplication:'FILESYSTEM_AND_DOCKER_REFERENCE_OBSERVATION_ONLY',transfer:'NOT_CONNECTED',retention:'NOT_CONNECTED',
        schedule:'NOT_CONNECTED',executor:'NOT_CONNECTED'},
      limitations:['No physical totals are added across mounts or hosts.','No complete backup or file inventory is claimed.',
        'No client-supplied path, command, receipt, permission or destructive operation accepted.']
    };
  };
}
export const runInfrastructureLifecycle=createInfrastructureLifecycleService(
  observeMcpCapacity,async host=>{
    const {observeServerCleanupPlan}=await import('../tools/cleanupPlan.js');
    return observeServerCleanupPlan(host);
  },Date.now,observeDockerReferences,observeBackupAutomation,observePrivateReceipts,observeFreeboxCapacity,observeScriptValidation,observeDockerStorage,observeBackupStore,observeBackupSchedule,observeDataStores,observeBackupCoverage,observeContainerLogs,observeDeletedFiles,observeHostLogs
);
