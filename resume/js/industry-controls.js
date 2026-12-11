let optionId=0;
export const label=(en,hi)=>document.documentElement.lang==='hi'?hi:en;
export function copy(element,en,hi){
  const text=document.createTextNode(label(en,hi));
  element.append(text);
  window.MentorLocale?.bindPair(text,en,hi);
  return element;
}
export function node(tag,attrs={}){
  const element=document.createElement(tag);
  for(const [key,value] of Object.entries(attrs))element.setAttribute(key,value);
  return element;
}
export function action(en,hi,run,attrs={}){
  const button=copy(node('button',{type:'button',...attrs}),en,hi);
  button.addEventListener('click',run);
  return button;
}
export function field(en,hi,value,set,{type='text',max=150,rows=0,change}={}){
  const input=rows?node('textarea',{rows,maxlength:max,class:'form-input'}):
    node('input',{type,maxlength:max,class:'form-input'});
  input.value=value||'';
  input.addEventListener('input',()=>set(input.value));
  if(change)input.addEventListener('change',()=>change(input.value));
  const wrap=node('label',{class:'resume-industry-field'});
  wrap.append(copy(node('span'),en,hi),input);
  return {wrap,input};
}
export function dropdown(en,hi,value,options,set){
  const control=node('select',{class:'form-input'});
  for(const [key,english,hindi=english] of options)control.append(copy(node('option',{value:key}),english,hindi));
  control.value=value||'';
  control.addEventListener('change',()=>set(control.value));
  const wrap=node('label',{class:'resume-industry-field'});
  wrap.append(copy(node('span'),en,hi),control);
  return wrap;
}
const normalize=value=>value.normalize('NFKC').toLowerCase().trim();
export const optionsFor=(options,query)=>options.map(item=>typeof item==='string'?{value:item}:item)
  .filter(item=>[item.value,item.hi,...(item.aliases||[])].some(value=>value&&normalize(value).includes(normalize(query))));

export function searchField(en,hi,value,set,{options,onPick,hint,free=true,max=150,limit=22,onError,onFocus}){
  const {wrap,input}=field(en,hi,value,set,{max});
  const id='resume-options-'+(++optionId);
  wrap.classList.add('resume-choice');
  input.autocomplete='off';
  input.setAttribute('role','combobox');
  input.setAttribute('aria-autocomplete','list');
  input.setAttribute('aria-controls',id);
  input.setAttribute('aria-expanded','false');
  const list=node('div',{id,role:'listbox',class:'resume-choice-list',hidden:''});
  // Keep the list outside the element that labels the input.
  const host=node('div',{class:'resume-choice-host'});
  host.append(wrap,list);
  if(hint)host.append(copy(node('small'),...hint));
  let found=[],active=-1,request=0;
  const close=()=>{
    request++;
    active=-1;
    list.hidden=true;
    input.setAttribute('aria-expanded','false');
    input.removeAttribute('aria-activedescendant');
  };
  function choose(item){
    input.value=item.value;
    close();
    set(item.value);
    onPick?.(item.value,item);
  }
  async function show(query=input.value){
    const version=++request;
    try {
      const result=typeof options==='function'?await options(query):optionsFor(options,query);
      if(version!==request||!input.isConnected)return;
      found=result.slice(0,limit);
      active=-1;
      list.replaceChildren();
      if(!found.length){close();return;}
      found.forEach((item,index)=>{
        const row=copy(node('button',{type:'button',tabindex:'-1',id:id+'-'+index,role:'option','aria-selected':'false'}),
          item.label||item.value,item.hi||item.label||item.value);
        row.addEventListener('pointerdown',event=>event.preventDefault());
        row.addEventListener('click',()=>choose(item));
        list.append(row);
      });
      list.hidden=false;
      input.setAttribute('aria-expanded','true');
    } catch {
      if(version===request){close();onError?.();}
    }
  }
  input.addEventListener('focus',()=>{onFocus?.();void show('');});
  input.addEventListener('input',()=>void show());
  input.addEventListener('blur',()=>{
    const known=found.find(item=>normalize(item.value)===normalize(input.value)||
      (item.aliases||[]).some(alias=>normalize(alias)===normalize(input.value)));
    if(known&&known.value!==input.value)choose(known);
    else if(!free&&!known){
      input.value='';
      set('');
    }
    close();
  });
  input.addEventListener('keydown',event=>{
    if(event.key==='Escape'){close();return;}
    if(event.key==='Enter'&&active>=0&&!list.hidden){
      event.preventDefault();choose(found[active]);return;
    }
    if(!['ArrowDown','ArrowUp'].includes(event.key))return;
    event.preventDefault();
    if(list.hidden){void show('');return;}
    active=active<0?(event.key==='ArrowDown'?0:found.length-1):
      (active+(event.key==='ArrowDown'?1:-1)+found.length)%found.length;
    for(const [i,option] of Array.from(list.children).entries())option.setAttribute('aria-selected',String(i===active));
    const match=list.children[active];
    input.setAttribute('aria-activedescendant',match.id);
    match.scrollIntoView({block:'nearest'});
  });
  return {wrap:host,input,refresh:()=>close()};
}

export function stopGuidance(){
  if('speechSynthesis' in window)window.speechSynthesis.cancel();
}
export function guidance([english,hindi]){
  const host=node('div',{class:'resume-guidance'});
  host.append(copy(node('p'),english,hindi));
  const controls=node('div',{class:'resume-guidance-buttons'});
  const status=node('span',{role:'status','aria-live':'polite'});
  function play(){
    stopGuidance();
    const hi=document.documentElement.lang==='hi';
    if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){
      status.textContent=label('Audio is unavailable on this device.','इस डिवाइस पर ऑडियो उपलब्ध नहीं है।');
      return;
    }
    const voices=window.speechSynthesis.getVoices();
    const voice=voices.find(voice=>voice.lang=== (hi?'hi-IN':'en-IN'))||voices.find(voice=>voice.lang.startsWith(hi?'hi':'en'));
    if(hi&&!voice){
      status.textContent='हिंदी की आवाज़ उपलब्ध नहीं है। ऊपर दिया निर्देश पढ़ें।';
      return;
    }
    const speech=new SpeechSynthesisUtterance(hi?hindi:english);
    speech.lang=hi?'hi-IN':'en-IN';
    if(voice)speech.voice=voice;
    speech.onerror=error=>{
      if(!['interrupted','canceled'].includes(error.error))
        status.textContent=label('Could not play audio. Read the instruction above.','ऑडियो नहीं चल सका। ऊपर दिया निर्देश पढ़ें।');
    };
    status.textContent='';
    window.speechSynthesis.speak(speech);
  }
  controls.append(action('▶ Listen','▶ सुनें',play),
    action('Stop','रोकें',stopGuidance),action('Replay','फिर सुनें',play),status);
  host.append(controls);
  return host;
}
