// Independent read-only observation. Never import content or run code from a PR head.
import { pathToFileURL } from 'node:url';
import { snapshot } from './knowledge-osint-snapshot.mjs';

export async function inspectSources(read, main) {
  const repository = 'Patricked-code/MCP';
  const revisions = new Map();
  const results = [];
  for (const [key,source] of Object.entries(snapshot.sources)) {
    const [,path] = source.url.split('https://github.com/'+repository+'/blob/')[1].match(/^[0-9a-f]{40}\/(.+)$/);
    try {
      if (source.pr && !revisions.has(source.pr)) {
        const {head} = await read('/pulls/'+source.pr);
        if (head?.repo?.full_name!==repository) throw Error('unexpected repo');
        revisions.set(source.pr,head.sha);
      }
      const sha = source.pr ? revisions.get(source.pr) : main;
      if (!/^[0-9a-f]{40}$/.test(sha)) throw Error('unknown revision');
      const file = await read('/contents/'+path.split('/').map(encodeURIComponent).join('/')+'?ref='+sha);
      if (file.type!=='file'||file.path!==path||!/^[0-9a-f]{40}$/.test(file.sha)) throw Error('invalid blob');
      results.push({key,sha,expected:source.blob,actual:file.sha,status:file.sha===source.blob?'MATCH':'CHANGED'});
    } catch {
      results.push({key,status:'UNVERIFIED'});
    }
  }
  return results;
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const rows = await inspectSources(async path=>{
    const response = await fetch('https://api.github.com/repos/Patricked-code/MCP'+path,{
      redirect:'error',signal:AbortSignal.timeout(15000),
      headers:{Authorization:'Bearer '+process.env.GITHUB_TOKEN,Accept:'application/vnd.github.object+json'}
    });
    if (!response.ok) throw Error('source unavailable');
    return response.json();
  },process.env.GITHUB_SHA);
  console.log(JSON.stringify(rows));
  if (rows.length!==7 || rows.some(r=>r.status!=='MATCH')) process.exitCode=1;
}
