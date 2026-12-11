const destinations=Object.freeze({
  mentor:['https://mentor.vkstech.com/mentor.html?view=learning','Mentor'],
  packlink:['https://packlink.vkstech.com/','Packlink'],
  direct:['https://www.vkstech.com/','VKS Tech']
});

export function entryContext(href){
  const url=new URL(href);
  const entry=url.searchParams.get('from')||url.searchParams.get('source');
  const lang=url.searchParams.get('lang');
  const [destination,label]=Object.hasOwn(destinations,entry)?destinations[entry]:destinations.direct;
  const source=Object.hasOwn(destinations,entry)?entry:null;
  return {destination,label,source,language:['hi','en'].includes(lang)?lang:null};
}

export function campaignParameters(params){
  const result=new URLSearchParams();
  for(const [key,value] of params){
    if(/^utm_(source|medium|campaign|term|content|id)$/.test(key)&&
      /^[a-z0-9][a-z0-9 ._+-]{0,63}$/i.test(value)&&value.replace(/\D/g,'').length<8){
      result.set(key,value);
    }
  }
  return result;
}

export function editorLocation(href){
  const url=new URL(href);
  const {source,language}=entryContext(url.href);
  const params=campaignParameters(url.searchParams);
  if(source)params.set('from',source);
  if(language)params.set('lang',language);
  return '/resume/'+(params.size?'?'+params:'');
}

export function supportedOrigin(url){
  return url.origin==='https://resume.vkstech.com'||
    (url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname));
}

export function webAuthConfig(raw){
  const {projectId,appId,authDomain,apiKey,databaseURL,allowPhone=false}=raw||{};
  if(!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId||'')||
    authDomain!==projectId+'.firebaseapp.com'||
    !/^1:\d+:web:[a-f0-9]+$/.test(appId||'')||
    !/^AIza[A-Za-z0-9_-]{35}$/.test(apiKey||''))return null;
  if(databaseURL!==undefined&&databaseURL!==`https://${projectId}-default-rtdb.asia-southeast1.firebasedatabase.app`)return null;
  return {projectId,appId,authDomain,apiKey,...(databaseURL?{databaseURL}:{}),...(allowPhone?{allowPhone:true}:{})};
}

export function verifiedDraftOwner(projectId,user,result){
  const claims=result?.claims||{};
  if(!user?.uid||user.isAnonymous||claims.sub!==user.uid||claims.aud!==projectId||
    claims.iss!=='https://securetoken.google.com/'+projectId)return null;
  const google=result.signInProvider==='google.com'&&user.emailVerified&&claims.email_verified===true;
  const phone=result.signInProvider==='phone'&&/^\+91[6-9]\d{9}$/.test(user.phoneNumber||'')&&
    claims.phone_number===user.phoneNumber;
  return google||phone?projectId+':'+user.uid:null;
}
