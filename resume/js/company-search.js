const manifestUrl=new URL('../../industry-master/manifest.json',import.meta.url);
const snapshotName=/^companies-\d{4}-\d{2}-\d{2}\.\d+-[a-f0-9]{12}\.json$/;
const maxSnapshotBytes=8*1024*1024;
const suffix=/\b(?:limited|ltd|private|pvt|inc|llp)\b/g;
export const companyKey=text=>String(text||'').normalize('NFKD').toLowerCase()
  .replace(/\p{M}/gu,'').replace(suffix,'').replace(/[^a-z0-9]/g,'');
let pending;
export function loadCompanies(){
  if(!pending)pending=loadVerifiedSnapshot().catch(error=>{pending=null;throw error;});
  return pending;
}

async function loadVerifiedSnapshot(){
  const options={credentials:'omit',redirect:'error'};
  const pointer=await fetch(manifestUrl,{...options,cache:'no-cache'});
  if(!pointer.ok)throw new Error('Company catalog unavailable');
  const {schema,file,sha256,bytes}=await pointer.json();
  if(schema!==1||!snapshotName.test(file)||!/^[a-f0-9]{64}$/.test(sha256)||
    !Number.isSafeInteger(bytes)||bytes<1||bytes>maxSnapshotBytes){
    throw new Error('Unsupported company catalog manifest');
  }
  const response=await fetch(new URL(file,manifestUrl),options);
  if(!response.ok)throw new Error('Company catalog snapshot unavailable');
  const content=await response.arrayBuffer();
  if(content.byteLength!==bytes)throw new Error('Company catalog size mismatch');
  const hash=await crypto.subtle.digest('SHA-256',content);
  const actual=Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,'0')).join('');
  if(actual!==sha256)throw new Error('Company catalog integrity check failed');
  const {version,companies}=JSON.parse(new TextDecoder().decode(content));
  if(version!==1||!Array.isArray(companies))throw new Error('Unsupported company catalog');
  return companies.map(company=>({...company,keys:[company.name,...company.aliases].map(companyKey)}));
}

function distance(a,b){
  let row=Array.from({length:b.length+1},(_,i)=>i);
  let previous;
  for(let x=1;x<=a.length;x++){
    const next=[x];
    for(let y=1;y<=b.length;y++){
      next[y]=Math.min(row[y]+1,next[y-1]+1,row[y-1]+(a[x-1]!==b[y-1]));
      if(previous&&y>1&&a[x-1]===b[y-2]&&a[x-2]===b[y-1])next[y]=Math.min(next[y],previous[y-2]+1);
    }
    previous=row;
    row=next;
  }
  return row[b.length];
}
export function searchCompanies(companies,input){
  const query=companyKey(input);
  if(query.length<2)return [];
  const matches=[];
  for(const company of companies){
    let rank=Infinity;
    for(const value of company.keys){
      if(value===query)rank=0;
      else if(value.startsWith(query))rank=Math.min(rank,1);
      else if(value.includes(query))rank=Math.min(rank,2);
      else if(query.length>=4 && Math.abs(value.length-query.length)<3){
        const difference=distance(value,query);
        if(difference<=(query.length>=7?2:1))rank=Math.min(rank,3+difference);
      }
    }
    if(Number.isFinite(rank))matches.push({company,rank});
  }
  return matches.sort((a,b)=>a.rank-b.rank||a.company.name.localeCompare(b.company.name)).slice(0,8).map(match=>match.company);
}
export function verifiedPlants(company){
  return (company?.locations||[]).filter(plant=>plant.kind==='manufacturing');
}
