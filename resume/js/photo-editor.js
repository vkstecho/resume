import {guidance} from './industry-controls.js';

const width=350;
const height=450;
const sourceLimit=15000000;
const storedLimit=135000;
const clamp=value=>Math.min(1,Math.max(-1,value));
const photoGuidance=[
  'Upload a recent professional photograph if you wish to include one in your resume. Use a clear front-facing photograph with suitable lighting and a simple background. Adding a photograph is optional.',
  'यदि आप अपने रिज्यूमे में फोटो लगाना चाहते हैं, तो अपनी हाल की प्रोफेशनल फोटो अपलोड करें। साफ चेहरा, अच्छी रोशनी और साधारण बैकग्राउंड वाली फोटो का उपयोग करें। फोटो लगाना अनिवार्य नहीं है।'
];

function imageType(bytes){
  const signature=String.fromCharCode(...bytes.slice(0,12));
  if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return 'image/jpeg';
  if(signature.startsWith('\x89PNG\r\n\x1a\n'))return 'image/png';
  if(signature.startsWith('RIFF')&&signature.slice(8,12)==='WEBP')return 'image/webp';
  return null;
}

// Drafts from the earlier editor can contain a JPEG, PNG, or WebP up to 2 MiB.
export function photoBytes(value){
  if(typeof value!=='string'||value.length>2900000)throw new Error('Photo too large');
  const match=/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if(!match)throw new Error('Unsupported photo');
  const bytes=Uint8Array.from(atob(match[2]),char=>char.charCodeAt(0));
  const type=imageType(bytes);
  if(type!=='image/'+match[1]||bytes.length>2*1024*1024)throw new Error('Invalid photo');
  return new Blob([bytes],{type});
}

async function decodePhoto(blob){
  if(!blob?.size||blob.size>sourceLimit)throw new Error('Photo size');
  const type=imageType(new Uint8Array(await blob.slice(0,12).arrayBuffer()));
  if(!type)throw new Error('Photo format');
  const file=blob.slice(0,blob.size,type);
  const image=await createImageBitmap(file,{imageOrientation:'from-image'});
  if(!image.width||!image.height||image.width*image.height>64000000){
    image.close();
    throw new Error('Photo dimensions');
  }
  const scale=Math.min(1,1800/Math.max(image.width,image.height));
  if(scale===1)return image;
  try{
    return await createImageBitmap(image,{resizeWidth:Math.max(1,Math.round(image.width*scale)),
      resizeHeight:Math.max(1,Math.round(image.height*scale)),resizeQuality:'high'});
  }finally{image.close();}
}

function cropLayout(image,turns,zoom){
  const rotatedWidth=turns%2?image.height:image.width;
  const rotatedHeight=turns%2?image.width:image.height;
  const scale=Math.max(width/rotatedWidth,height/rotatedHeight)*zoom;
  return {scale,spareX:Math.max(0,(rotatedWidth*scale-width)/2),spareY:Math.max(0,(rotatedHeight*scale-height)/2)};
}

function drawCrop(canvas,image,turns,zoom,x,y){
  const ctx=canvas.getContext('2d',{alpha:false});
  const {scale,spareX,spareY}=cropLayout(image,turns,zoom);
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,width,height);
  ctx.save();
  ctx.translate(width/2+x*spareX,height/2+y*spareY);
  ctx.rotate(turns*Math.PI/2);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(image,-image.width*scale/2,-image.height*scale/2,image.width*scale,image.height*scale);
  ctx.restore();
}

function encodeCrop(canvas){
  for(const quality of [.9,.82,.72,.6,.48]){
    const jpeg=canvas.toDataURL('image/jpeg',quality);
    if(jpeg.startsWith('data:image/jpeg;base64,')&&jpeg.length<=storedLimit)return jpeg;
  }
  throw new Error('Could not compress photo');
}

export async function normalizeImportedPhoto(value){
  const image=await decodePhoto(photoBytes(value));
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  try{
    drawCrop(canvas,image,0,1,0,0);
    return encodeCrop(canvas);
  }finally{image.close();}
}

function googlePhotoUrl(value){
  if(typeof value!=='string'||!URL.canParse(value))return null;
  const url=new URL(value);
  return url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&
    /^lh[1-9]\.googleusercontent\.com$/.test(url.hostname)?url.href:null;
}

export function createPhotoEditor({getDraft,getPhotoUrl,hasOwner,changed}){
  const byId=id=>document.getElementById(id);
  const include=byId('includePhoto');
  const exclude=byId('excludePhoto');
  const upload=byId('photoUploadArea');
  const preview=byId('photoPreview');
  const photo=byId('photoImg');
  const edit=byId('editPhoto');
  const google=byId('googlePhoto');
  const cloudNote=byId('photoCloudNote');
  const status=byId('resumePhotoStatus');
  const crop=byId('resumePhotoCrop');
  const canvas=byId('resumePhotoCanvas');
  const zoom=byId('resumePhotoZoom');
  const x=byId('resumePhotoX');
  const y=byId('resumePhotoY');
  const file=byId('photoInput');
  const camera=byId('cameraPhotoInput');
  byId('resumePhotoGuidance').append(guidance(photoGuidance));
  let image,turns,drag,request,trigger;

  function message(english='',hindi=''){
    const node=document.createTextNode(english);
    status.replaceChildren(node);
    window.MentorLocale?.bindPair(node,english,hindi);
  }

  function sync(){
    const {includePhoto,photoData,template}=getDraft();
    include.checked=includePhoto;
    exclude.checked=!includePhoto;
    upload.hidden=!includePhoto;
    preview.hidden=!photoData;
    edit.hidden=!includePhoto;
    google.hidden=!googlePhotoUrl(getPhotoUrl());
    cloudNote.hidden=!photoData;
    byId('resumePhotoAts').hidden=!['ats','compact'].includes(template);
    if(photoData){
      if(photo.getAttribute('src')!==photoData)photo.src=photoData;
    }else photo.removeAttribute('src');
  }

  function closeCrop(restoreFocus=false){
    request?.abort();
    request=null;
    if(image)canvas.getContext('2d',{alpha:false}).clearRect(0,0,width,height);
    image?.close();
    image=null;
    drag=null;
    crop.hidden=true;
    if(restoreFocus)trigger?.focus();
    trigger=null;
  }

  function reset(){
    closeCrop();
    file.value=camera.value='';
    message();
  }

  function paint(){
    if(image)drawCrop(canvas,image,turns,Number(zoom.value),Number(x.value),Number(y.value));
  }

  function resetFrame(){
    turns=0;
    zoom.value='1';
    x.value=y.value='0';
    paint();
  }

  async function openCrop(button,source,[errorEn,errorHi]){
    if(!hasOwner()||!getDraft().includePhoto)return;
    closeCrop();
    trigger=button;
    const current=new AbortController();
    request=current;
    message('Preparing the photograph…','फोटो तैयार हो रही है…');
    try{
      const bitmap=await decodePhoto(await source(current.signal));
      if(current.signal.aborted){bitmap.close();return;}
      image=bitmap;
      resetFrame();
      crop.hidden=false;
      message();
      byId('resumePhotoCropTitle').focus();
    }catch{
      if(!current.signal.aborted){closeCrop(true);message(errorEn,errorHi);}
    }
  }

  const fileError=[
    'Could not open this photo. Choose a valid JPEG, PNG or WebP file up to 15 MB.',
    'यह फोटो नहीं खुल सकी। 15 MB तक की वैध JPEG, PNG या WebP फाइल चुनें।'
  ];
  for(const [button,input] of [[byId('choosePhoto'),file],[byId('takePhoto'),camera]]){
    button.addEventListener('click',()=>input.click());
    input.addEventListener('change',()=>{
      const selected=input.files[0];
      input.value='';
      if(selected)void openCrop(button,()=>selected,fileError);
    });
  }
  google.addEventListener('click',()=>{
    const url=googlePhotoUrl(getPhotoUrl());
    const hi=document.documentElement.lang==='hi';
    if(!hasOwner()||!url||!confirm(hi?'क्या अपनी Google प्रोफाइल फोटो इस डिवाइस पर फ्रेम तय करने के लिए खोलें?':'Open your Google profile photo on this device so you can crop it?'))return;
    void openCrop(google,async signal=>{
      const response=await fetch(url,{signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
      if(!response.ok)throw new Error('Google photo unavailable');
      return response.blob();
    },['Could not open the Google photo. Save it to your device and upload it here.',
      'Google की फोटो नहीं खुल सकी। उसे अपने डिवाइस पर सहेजकर यहाँ अपलोड करें।']);
  });

  include.addEventListener('change',()=>{getDraft().includePhoto=true;message();sync();changed();});
  exclude.addEventListener('change',()=>{reset();getDraft().includePhoto=false;sync();changed();});
  edit.addEventListener('click',()=>void openCrop(edit,()=>photoBytes(getDraft().photoData),fileError));
  byId('removePhoto').addEventListener('click',()=>{
    reset();
    getDraft().photoData=null;
    sync();
    changed();
    message('Photograph removed from this draft.','इस ड्राफ़्ट से फोटो हटा दी गई।');
  });
  photo.addEventListener('error',()=>{
    const draft=getDraft();
    if(!hasOwner()||!draft.photoData||photo.getAttribute('src')!==draft.photoData)return;
    draft.photoData=null;
    sync();
    changed();
    message('The saved photograph could not be opened. Upload it again or continue without a photo.',
      'सहेजी हुई फोटो नहीं खुल सकी। फिर से अपलोड करें या बिना फोटो के आगे बढ़ें।');
  });
  for(const input of [zoom,x,y])input.addEventListener('input',paint);
  byId('resumePhotoRotate').addEventListener('click',()=>{turns=(turns+1)%4;x.value=y.value='0';paint();});
  byId('resumePhotoReset').addEventListener('click',resetFrame);
  canvas.addEventListener('pointerdown',event=>{
    if(!image||!event.isPrimary||event.button!==0)return;
    canvas.setPointerCapture(event.pointerId);
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,startX:Number(x.value),startY:Number(y.value)};
  });
  canvas.addEventListener('pointermove',event=>{
    if(!image||drag?.id!==event.pointerId)return;
    const rect=canvas.getBoundingClientRect();
    const {spareX,spareY}=cropLayout(image,turns,Number(zoom.value));
    if(spareX)x.value=String(clamp(drag.startX+(event.clientX-drag.x)*width/(rect.width*spareX)));
    if(spareY)y.value=String(clamp(drag.startY+(event.clientY-drag.y)*height/(rect.height*spareY)));
    paint();
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  byId('resumePhotoCancel').addEventListener('click',()=>{closeCrop(true);message();});
  byId('resumePhotoApply').addEventListener('click',()=>{
    if(!image||!hasOwner()||!getDraft().includePhoto)return;
    try{
      getDraft().photoData=encodeCrop(canvas);
      closeCrop(true);
      sync();
      changed();
      message('Photograph saved.','फोटो सहेजी गई।');
    }catch{message('Could not save this crop. Try another photograph.','यह फ्रेम सहेजा नहीं जा सका। दूसरी फोटो चुनें।');}
  });
  return {reset,sync};
}
