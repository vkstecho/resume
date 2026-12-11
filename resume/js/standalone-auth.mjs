import {authConfig} from './web-auth-config.mjs';
import {campaignParameters,entryContext,supportedOrigin,webAuthConfig,verifiedDraftOwner} from './standalone-navigation.mjs';

const gate=document.querySelector('#resumeAuthGate');
const editor=document.querySelector('#resumeEditor');
const actions=document.querySelector('#resumeHeaderActions');
const signIn=document.querySelector('#resumeSignIn');
const signOut=document.querySelector('#resumeSignOut');
const status=document.querySelector('#resumeAuthStatus');
const back=document.querySelector('#backToMentor');
const form=document.querySelector('#resumePhoneForm');
const phoneInput=document.querySelector('#resumePhone');
const otp=document.querySelector('#resumeOtp');
const phoneSubmit=document.querySelector('#resumePhoneSubmit');
const resetPhone=document.querySelector('#resumeResetPhone');
let entry=entryContext(location.href);
try {
  const campaign=campaignParameters(new URLSearchParams(location.search));
  if(campaign.size)sessionStorage.setItem('resume-entry-campaign',campaign.toString());
  if(entry.source)sessionStorage.setItem('resume-entry-source',entry.source);
  else if(!location.search) {
    const previous=new URL(location.href);
    previous.searchParams.set('from',sessionStorage.getItem('resume-entry-source')||'direct');
    entry=entryContext(previous.href);
  }
}catch {}
if(location.search||location.hash)history.replaceState(null,'',location.pathname);
const locale=window.MentorLocale;
if(entry.language)locale?.setLanguage(entry.language);
else {
  try{
    if(!localStorage.getItem('mentor_lang')&&localStorage.getItem('mp_lang')==='hi')locale?.setLanguage('hi');
  }catch{}
}
back.href=entry.destination;

function translated(element,english,hindi){
  const node=document.createTextNode(english);
  element.replaceChildren(node);
  locale?.bindPair(node,english,hindi);
}

translated(back,'Back to '+entry.label,entry.label+' पर वापस');
const configured=webAuthConfig(authConfig);
if(!configured||!supportedOrigin(new URL(location.href))||window.top!==window.self){
  translated(status,'Sign-in is unavailable on this site.','इस साइट पर साइन इन उपलब्ध नहीं है।');
}else{
  void setup(configured).catch(()=>{
    translated(status,'Could not start sign-in. Reopen the app and try again.','साइन इन शुरू नहीं हो सका। ऐप फिर से खोलकर कोशिश करें।');
  });
}

if(supportedOrigin(new URL(location.href))&&'serviceWorker' in navigator){
  void navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
}

async function setup(config){
  const [application,identity,{openResume,clearResume,snapshotResumeDraft,restoreResumeDraft}]=await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js'),
    import('./app.js')
  ]);
  const {allowPhone=false,...sdkConfig}=config;
  const app=application.initializeApp(sdkConfig);
  const auth=identity.getAuth(app);
  await identity.setPersistence(auth,identity.browserLocalPersistence);
  let turn=0;
  let visibleOwner=null;
  let suspended=false;
  let challenge=null;
  let verifier=null;
  let busy=false;
  let cloud=null;

  function resetPhoneForm(){
    challenge=null;
    verifier?.clear();
    verifier=null;
    form.reset();
    phoneInput.readOnly=false;
    otp.disabled=true;
    otp.required=false;
    document.querySelector('#resumeOtpField').hidden=resetPhone.hidden=true;
    translated(phoneSubmit,'Send SMS code','SMS से कोड भेजें');
  }

  function lock(english,hindi,canSignIn){
    editor.hidden=actions.hidden=true;
    gate.hidden=false;
    signIn.hidden=!canSignIn;
    form.hidden=!canSignIn||!allowPhone;
    if(visibleOwner)clearResume();
    cloud?.clear();
    visibleOwner=null;
    translated(status,english,hindi);
  }

  async function restore(user){
    const request=++turn;
    if(suspended)return;
    if(!user){
      lock('Sign in to open your private draft.','अपना निजी ड्राफ़्ट खोलने के लिए साइन इन करें।',true);
      return;
    }
    if(visibleOwner!==config.projectId+':'+user.uid){
      lock('Checking your session…','आपके सत्र की पुष्टि की जा रही है…',false);
    }
    try{
      const result=await user.getIdTokenResult();
      if(request!==turn||suspended||auth.currentUser?.uid!==user.uid)return;
      const owner=verifiedDraftOwner(config.projectId,user,result);
      if(!owner){
        lock('Sign in with a verified mobile number or Google account.','सत्यापित मोबाइल नंबर या Google खाते से साइन इन करें।',true);
        return;
      }
      if(owner!==visibleOwner)openResume(owner,{
        fullName:user.displayName||'',email:user.emailVerified?user.email||'':'',
        phone:result.signInProvider==='phone'?user.phoneNumber:'',
        photoUrl:result.signInProvider==='google.com'?
          user.providerData?.find(provider=>provider.providerId==='google.com')?.photoURL||user.photoURL:null
      });
      visibleOwner=owner;
      if(config.databaseURL&&!cloud)cloud=initCloud();
      gate.hidden=true;
      editor.hidden=actions.hidden=false;
    }catch{
      if(request===turn)lock('Could not verify your session. Sign in again.','सत्र की पुष्टि नहीं हो सकी। फिर साइन इन करें।',true);
    }
  }

  identity.onIdTokenChanged(auth,restore,()=>{
    turn++;
    lock('Could not restore your session. Sign in again.','सत्र नहीं खुल सका। फिर साइन इन करें।',true);
  });
  signIn.onclick=async()=>{
    signIn.disabled=true;
    try{
      const provider=new identity.GoogleAuthProvider();
      provider.setCustomParameters({prompt:'select_account'});
      await identity.signInWithPopup(auth,provider);
    }catch(error){
      const unavailable=error?.code==='auth/operation-not-allowed';
      const blocked=error?.code==='auth/popup-blocked';
      translated(status,unavailable?'Google sign-in is temporarily unavailable.':blocked?
        'Allow the sign-in pop-up in your browser.':'Sign-in did not finish. Try again.',
        unavailable?'Google साइन इन अभी उपलब्ध नहीं है।':blocked?
        'ब्राउज़र में साइन इन पॉप-अप की अनुमति दें।':'साइन इन पूरा नहीं हुआ। फिर कोशिश करें।');
    }finally{signIn.disabled=false;}
  };
  resetPhone.onclick=resetPhoneForm;
  form.onsubmit=async event=>{
    event.preventDefault();
    if(!allowPhone||busy||!form.reportValidity())return;
    busy=phoneSubmit.disabled=resetPhone.disabled=signIn.disabled=true;
    try{
      if(challenge){
        await challenge.confirm(otp.value);
        resetPhoneForm();
      }else{
        verifier=new identity.RecaptchaVerifier(auth,document.querySelector('#resumeRecaptcha'),{size:'normal'});
        challenge=await identity.signInWithPhoneNumber(auth,'+91'+phoneInput.value,verifier);
        verifier.clear();
        verifier=null;
        phoneInput.readOnly=true;
        document.querySelector('#resumeOtpField').hidden=resetPhone.hidden=false;
        otp.disabled=false;
        otp.required=true;
        otp.focus();
        translated(phoneSubmit,'Verify SMS code','SMS कोड की पुष्टि करें');
        translated(status,'Enter the six-digit code from your SMS.','SMS का छह अंकों वाला कोड डालें।');
      }
    }catch(error){
      if(!challenge||['auth/code-expired','auth/session-expired'].includes(error?.code)){
        resetPhoneForm();
        translated(status,'Could not verify the mobile number. Request a new code.','मोबाइल नंबर की पुष्टि नहीं हुई। नया कोड मँगाएँ।');
      }else{
        otp.value='';
        translated(status,'Check the SMS code and try again.','SMS कोड जाँचकर फिर कोशिश करें।');
      }
    }finally{busy=phoneSubmit.disabled=resetPhone.disabled=signIn.disabled=false;}
  };
  signOut.onclick=async()=>{
    turn++;
    lock('Signing out…','साइन आउट हो रहा है…',false);
    try{await identity.signOut(auth);}
    catch{lock('Sign-out did not finish. Close this tab or sign in again.','साइन आउट पूरा नहीं हुआ। टैब बंद करें या फिर साइन इन करें।',true);}
  };
  addEventListener('pagehide',()=>{
    suspended=true;
    turn++;
    lock('Checking your session…','आपके सत्र की पुष्टि की जा रही है…',false);
  });
  addEventListener('pageshow',event=>{
    if(!event.persisted)return;
    suspended=false;
    void restore(auth.currentUser);
  });

  function initCloud(){
    const buttons=['Save','Load','Delete'].map(action=>document.querySelector('#resumeCloud'+action));
    const result=document.querySelector('#resumeCloudStatus');
    let revision=null;
    let generation=0;
    let sdk;
    const loadSdk=()=>sdk??=import('https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js').catch(error=>{
      sdk=null;
      throw error;
    });
    const text=(en,hi)=>translated(result,en,hi);
    async function act(action){
      if(!visibleOwner||buttons.some(button=>button.disabled))return;
      const uid=auth.currentUser?.uid;
      const owner=visibleOwner;
      const started=generation;
      if(!uid||owner!==config.projectId+':'+uid)return;
      const current=()=>generation===started&&visibleOwner===owner&&auth.currentUser?.uid===uid;
      if(action==='delete'&&!confirm(document.documentElement.lang==='hi'?
        'क्या क्लाउड कॉपी मिटाएँ? ब्राउज़र का ड्राफ़्ट यहाँ रहेगा।':'Delete the cloud copy? The draft in this browser will remain.'))return;
      buttons.forEach(button=>button.disabled=true);
      try{
        const db=await loadSdk();
        if(!current())return;
        const ref=db.ref(db.getDatabase(app),'drafts/'+uid);
        if(action==='delete'){
          await db.remove(ref);
          if(current()){revision=null;text('Cloud copy deleted.','क्लाउड कॉपी मिटा दी गई।');}
        }else if(action==='load'){
          const copy=(await db.get(ref)).val();
          if(!current())return;
          if(!copy){revision=null;text('No cloud copy saved yet.','अभी कोई क्लाउड कॉपी सहेजी नहीं गई है।');return;}
          if(restoreResumeDraft(owner,copy.payload)){
            revision=copy.revision;
            text('Cloud copy opened.','क्लाउड कॉपी खुल गई।');
          }
        }else{
          const payload=snapshotResumeDraft(owner);
          if(payload.length>3500000){
            text('This draft is too large for cloud storage. Download a JSON backup.','यह ड्राफ़्ट क्लाउड के लिए बहुत बड़ा है। JSON बैकअप डाउनलोड करें।');
            return;
          }
          const next=crypto.randomUUID();
          const existing=(await db.get(ref)).val();
          if(!current())return;
          if((existing?.revision??null)!==revision){
            text('A cloud copy already exists or changed. Open it before replacing it.','क्लाउड कॉपी मौजूद है या बदली है। उसे पहले खोलें।');
            return;
          }
          const saved=await db.runTransaction(ref,copy=>current()&&(copy?.revision??null)===revision?
            {payload,revision:next,updatedAt:db.serverTimestamp()}:undefined,{applyLocally:false});
          if(!current())return;
          if(saved.committed){revision=next;text('Cloud copy saved.','क्लाउड कॉपी सहेजी गई।');}
          else text('The cloud copy changed. Open it before replacing it.','क्लाउड कॉपी बदल गई है। उसे पहले खोलें।');
        }
      }catch{
        if(current())text('Cloud operation failed. Your browser draft is still here.','क्लाउड कार्रवाई पूरी नहीं हुई। आपका ड्राफ़्ट इसी ब्राउज़र में है।');
      }finally{
        if(current())buttons.forEach(button=>button.disabled=false);
      }
    }
    buttons[0].onclick=()=>void act('save');
    buttons[1].onclick=()=>void act('load');
    buttons[2].onclick=()=>void act('delete');
    return {clear(){
      revision=null;
      generation++;
      result.replaceChildren();
      buttons.forEach(button=>button.disabled=false);
    }};
  }
}
