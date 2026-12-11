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
  const [application,identity,{openResume,clearResume}]=await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js'),
    import('./app.js')
  ]);
  const auth=identity.getAuth(application.initializeApp(config));
  await identity.setPersistence(auth,identity.browserLocalPersistence);
  let turn=0;
  let visibleOwner=null;
  let suspended=false;
  let challenge=null;
  let verifier=null;
  let busy=false;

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
    signIn.hidden=form.hidden=!canSignIn;
    if(visibleOwner)clearResume();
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
        phone:result.signInProvider==='phone'?user.phoneNumber:''
      });
      visibleOwner=owner;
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
      translated(status,unavailable?'Google sign-in is unavailable. Use your mobile number.':blocked?
        'Allow the sign-in pop-up or use your mobile number.':'Sign-in did not finish. Try again.',
        unavailable?'Google साइन इन उपलब्ध नहीं है। मोबाइल नंबर का उपयोग करें।':blocked?
        'साइन इन पॉप-अप की अनुमति दें या मोबाइल नंबर का उपयोग करें।':'साइन इन पूरा नहीं हुआ। फिर कोशिश करें।');
    }finally{signIn.disabled=false;}
  };
  resetPhone.onclick=resetPhoneForm;
  form.onsubmit=async event=>{
    event.preventDefault();
    if(busy||!form.reportValidity())return;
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
}
