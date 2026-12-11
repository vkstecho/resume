import {DEPARTMENTS, LANGUAGES, PROFICIENCIES, INTERESTS, departmentFor, clean} from './career-catalog.js';
import {action,copy,dropdown,field,guidance,label,node,optionsFor,searchField,stopGuidance} from './industry-controls.js';
import {emptyEducation,emptyExperience,emptyProject,experienceLevels,latestFirst,monthKey,recommendationFor,suggestSummary} from './industry-model.js';
import {responsibilitiesFor} from './role-responsibilities.js';
import {buildEducationFields} from './education-editor.js';

const steps=[
  ['Choose a target role, then add your current designation and the contact details you want employers to see.',
    'लक्षित भूमिका चुनें। फिर अपना वर्तमान पद और वह संपर्क जानकारी जोड़ें जो नियोक्ता को देना चाहते हैं।'],
  ['Review and edit the summary. It uses the experience, qualifications and skills you entered.',
    'सारांश पढ़ें और सुधारें। इसमें वही अनुभव, योग्यताएँ और कौशल आते हैं जो आपने दर्ज किए हैं।'],
  ['Add your actual company, plant and positions. Employment dates can overlap. Use results you can verify.',
    'अपनी वास्तविक कंपनी, प्लांट और पद जोड़ें। नौकरियों की तारीखें एक-दूसरे से मिल सकती हैं। ऐसे नतीजे दें जिन्हें आप सत्यापित कर सकें।'],
  ['Enter qualifications you hold. Choose the trade or branch shown on your certificate.',
    'केवल अपनी प्राप्त योग्यताएँ भरें। प्रमाणपत्र पर दिया ट्रेड या विषय चुनें।'],
  ['Select skills you can demonstrate, and state your actual proficiency for each language you add.',
    'वही कौशल चुनें जिन्हें आप दिखा सकते हैं। जो भाषा जोड़ें, उसकी वास्तविक दक्षता दर्ज करें।'],
  ['Add completed projects, genuine achievements, awards and interests that suit the role.',
    'पूरे किए प्रोजेक्ट, असली उपलब्धियाँ, पुरस्कार और भूमिका से जुड़े शौक जोड़ें।']
];
const primary=[...DEPARTMENTS.slice(0,10),DEPARTMENTS.at(-1)];
const other=DEPARTMENTS.slice(10,-1);
const deptChoices=departments=>departments.map(row=>({value:row.name,hi:row.hi,
  aliases:row.name==='Electrical & Instrumentation'?['E&I','E and I','Electrical']:[]}));
const searchRoles=(dept,q)=> {
  const roles=(departmentFor(dept)||DEPARTMENTS.at(-1)).roles;
  return [...optionsFor(roles.map(role=>({value:role.name,aliases:role.aliases})),q),
    {value:'',label:'Others · enter a designation',hi:'अन्य · अपना पद लिखें'}];
};
const isOther=dept=>dept==='Others'||Boolean(dept&&!primary.some(row=>row.name===dept));
const figurePrompt=['Describe the productivity, waste, cost, downtime, people or quality result you can verify.',
  'उत्पादन, वेस्ट, लागत, डाउनटाइम, टीम या गुणवत्ता का वही परिणाम लिखें जिसे आप सत्यापित कर सकते हैं।'];
const addLabel=['Add','जोड़ें'];
const removeLabel=['Remove','हटाएँ'];
const confirmChange=(en,hi)=>window.confirm(label(en,hi));
const currentYear=new Date().getFullYear();

export function createIndustryEditor({getDraft,edited,notify,stepChanged}){
  const $=id=>document.getElementById(id);
  const fieldSet=(object,key)=>value=>{object[key]=value;edited();};
  function setProfile(key,value){ getDraft()[key]=value;edited(); }
  const visibleArticle=(list,opened)=>{
    const item=node('details',{class:'resume-industry-card'});
    item.open=opened;
    list.append(item);
    return item;
  };
  function add(list,entry,draw,focus){
    if(list.length>=40)return notify('Up to 40 entries are supported in this section.','इस भाग में अधिकतम 40 एंट्री जोड़ सकते हैं।',true);
    list.push(entry);edited();draw(focus??entry);
  }
  function remove(list,entry,draw){
    if(!confirmChange('Remove this entry from the draft?','इस एंट्री को ड्राफ़्ट से हटाएँ?'))return;
    list.splice(list.indexOf(entry),1);edited();draw();
  }
  const instruction=$('resumeStepGuidance');
  function showHelp(step){
    stopGuidance();
    instruction.replaceChildren(guidance(steps[step-1]));
  }
  function profile(){
    const data=getDraft(),host=$('industryCareer');
    const choices=deptChoices(primary);
    const current=isOther(data.department)?'Others':data.department;
    const designation=searchField('Aspired designation','लक्षित पद',data.targetTitle,
      fieldSet(data,'targetTitle'),{options:q=>searchRoles(data.department,q),max:150,
        hint:['Choose a suggestion or type the full designation.','सुझाव चुनें या पद का पूरा नाम लिखें।']});
    const subsidiary=searchField('Other department','अन्य विभाग',current==='Others'&&data.department!=='Others'?data.department:'',
      value=>{setProfile('department',value||'Others');designation.refresh();},{options:deptChoices(other)});
    subsidiary.wrap.hidden=current!=='Others';
    const dep=searchField('Department or career category','विभाग या करियर श्रेणी',current,
      value=>{
        if(!value||primary.some(item=>item.name===value)){
          if(value!=='Others'||!isOther(data.department))setProfile('department',value);
          subsidiary.wrap.hidden=value!=='Others';
          designation.refresh();
        }
      },{options:choices,free:false});
    const years=field('Total years if employment dates are unavailable','नौकरी की तारीखें उपलब्ध न हों तो कुल वर्ष',data.experienceYears,fieldSet(data,'experienceYears'),{max:30});
    years.input.inputMode='decimal';
    host.replaceChildren(dep.wrap,subsidiary.wrap,designation.wrap,
      dropdown('Experience level','अनुभव का स्तर',data.experienceLevel,experienceLevels,fieldSet(data,'experienceLevel')),
      years.wrap,dropdown('Resume output language','रिज़्यूमे की भाषा',data.outputLanguage,
        [['en','English','अंग्रेज़ी'],['hi','Hindi','हिंदी']],fieldSet(data,'outputLanguage')));
    const actualTitle=searchField('Current or last actual designation','वर्तमान या अंतिम वास्तविक पद',data.jobTitle,
      fieldSet(data,'jobTitle'),{options:q=>searchRoles(data.currentDepartment,q),max:120});
    actualTitle.input.id='jobTitle';
    const actualDepartment=searchField('Current or last department','वर्तमान या अंतिम विभाग',data.currentDepartment,value=>{
      setProfile('currentDepartment',value);
      actualTitle.refresh();
    },{options:deptChoices(DEPARTMENTS),limit:23});
    $('industryActual').replaceChildren(actualDepartment.wrap,actualTitle.wrap);
  }

  function summary(){
    const data=getDraft(),host=$('industrySummary'),suggestion=$('industrySummarySuggestion');
    if(!data.summarySuggestion && !$('summary').value.trim())data.summarySuggestion=suggestSummary(data);
    const apply=text=>{
      const field=$('summary');
      field.value=text;
      field.dispatchEvent(new Event('input'));
      field.focus();
    };
    const render=()=>{
      suggestion.textContent=data.summarySuggestion;
      suggestion.hidden=!data.summarySuggestion;
      use.disabled=!data.summarySuggestion;
    };
    const use=action('Use suggestion','सुझाव अपनाएँ',()=>{
      if(!$('summary').value.trim()||confirmChange('Replace your summary with this suggestion?','मौजूदा सारांश की जगह यह सुझाव इस्तेमाल करें?'))
        apply(data.summarySuggestion);
    },{class:'resume-primary'});
    host.replaceChildren(action('Regenerate','नया सुझाव बनाएँ',()=>{
      data.summarySuggestion=suggestSummary(data);
      edited();
      if(!data.summarySuggestion)notify('Enter a career goal or actual qualifications, experience or skills first.',
        'पहले करियर का लक्ष्य, वास्तविक योग्यता, अनुभव या कौशल दर्ज करें।',true);
      if(data.summarySuggestion&&!$('summary').value.trim())apply(data.summarySuggestion);
      render();
    }), action('Edit summary','सारांश संपादित करें',()=>$('summary').focus()),
    action('Restore suggestion','सुझाव फिर देखें',()=>{
      if(data.summarySuggestion)use.click();
      else notify('Generate a suggestion first.','पहले एक सुझाव बनाएँ।');
    }),use);
    render();
  }

  const debounce=milliseconds=> {
    let timer, resolvePrevious;
    return task=>new Promise(resolve=>{
      clearTimeout(timer);resolvePrevious?.([]);
      resolvePrevious=resolve;
      timer=setTimeout(()=>{
        resolvePrevious=null;
        resolve(task());
      },milliseconds);
    });
  };
  const plantName=plant=>[plant.city,plant.state].filter(Boolean).join(', ');
  function responsibilitySuggestions(row,textarea){
    const details=node('details',{class:'resume-writing-tips resume-responsibility-suggestions'});
    const heading=copy(node('summary'),'Suggested responsibilities','ज़िम्मेदारियों के सुझाव');
    const list=node('div',{class:'resume-responsibility-list'});
    const all=node('input',{type:'checkbox'});
    const confirm=node('input',{type:'checkbox'});
    const pickAll=node('label',{class:'resume-option'});
    const confirmLabel=node('label',{class:'resume-option'});
    pickAll.append(all,copy(node('span'),'Select all','सभी चुनें'));
    confirmLabel.append(confirm,copy(node('span'),'These selected responsibilities reflect my actual experience.','चुनी हुई ज़िम्मेदारियाँ मेरे वास्तविक अनुभव से मेल खाती हैं।'));
    let suggestions=[],boxes=[];
    let roleKey;
    const update=()=>{
      all.checked=boxes.length>0&&boxes.every(box=>box.checked);
      all.indeterminate=!all.checked&&boxes.some(box=>box.checked);
      add.disabled=!confirm.checked||!boxes.some(box=>box.checked);
    };
    const add=action('Add selected responsibilities','चुनी हुई ज़िम्मेदारियाँ जोड़ें',()=>{
      if(!confirm.checked)return;
      const hi=getDraft().outputLanguage==='hi';
      const existing=new Set(row.responsibilities.split(/\r?\n/).map(value=>value.trim().replace(/^[•*-]\s*/, '')));
      const toAdd=suggestions.filter((_entry,index)=>boxes[index].checked)
        .filter(pair=>!pair.some(value=>existing.has(value))).map(pair=>pair[Number(hi)]);
      if(toAdd.length){
        const combined=[row.responsibilities.trimEnd(),...toAdd].filter(Boolean).join('\n');
        if(combined.length>8000){
          notify('The responsibilities field would exceed its limit. Add fewer suggestions.',
            'ज़िम्मेदारियों की सीमा पार हो जाएगी। कम सुझाव जोड़ें।',true);
          return;
        }
        textarea.value=combined;
        textarea.dispatchEvent(new Event('input'));
      }
      for(const box of boxes)box.checked=false;
      confirm.checked=false;
      update();
      textarea.focus();
    });
    all.addEventListener('change',()=>{for(const box of boxes)box.checked=all.checked;confirm.checked=false;update();});
    confirm.addEventListener('change',update);
    details.append(heading,pickAll,list,confirmLabel,add);
    function refresh(open=false){
      const key=row.department+'\n'+row.title;
      if(key!==roleKey){
        roleKey=key;
        suggestions=responsibilitiesFor(row.department,row.title);
        list.replaceChildren();
        boxes=suggestions.map(([en,hi])=>{
          const choice=node('label',{class:'resume-option'});
          const box=node('input',{type:'checkbox'});
          choice.append(box,copy(node('span'),en,hi));
          list.append(choice);
          box.addEventListener('change',()=>{confirm.checked=false;update();});
          return box;
        });
        confirm.checked=false;
        details.hidden=!suggestions.length;
        update();
      }
      if(open&&!details.hidden)details.open=true;
    }
    refresh();
    return {details,refresh};
  }

  function experience(focus){
    const data=getDraft(),host=$('experienceList');
    host.replaceChildren();
    const groups=new Map();
    for(const row of data.experiences){
      if(!groups.has(row.group))groups.set(row.group,[]);
      groups.get(row.group).push(row);
    }
    for(const [group,rows] of groups){
      const first=rows[0];
      const card=visibleArticle(host,focus?rows.includes(focus):groups.size===1);
      const title=copy(node('summary'),'Company','कंपनी');
      if(first.company)title.textContent=first.company;
      card.append(title);
      const fields=node('div',{class:'resume-industry-grid'});
      const saveGroup=(key,value)=>{
        for(const row of rows)row[key]=value;
        edited();
      };
      let selected;
      const wait=debounce(150);
      let companyFinder;
      const company=searchField('Company or employer','कंपनी या नियोक्ता',first.company,value=>{
        if(value!==selected?.name)selected=null;
        saveGroup('company',value);
        if(value)title.textContent=value;
        else title.replaceChildren(copy(node('span'),'Company','कंपनी'));
      },{
        options:q=>q.trim().length<2?[]:wait(async()=>{
          companyFinder=await import('./company-search.js');
          const catalog=await companyFinder.loadCompanies();
          return companyFinder.searchCompanies(catalog,q).map(item=>({value:item.name,company:item,aliases:item.aliases}));
        }),
        onPick:(_value,item)=>{selected=item.company;plant.refresh();},
        hint:['Search by name or type your own.','नाम खोजें या अपना नाम लिखें।'],
        onError:()=>notify('Company suggestions are unavailable. You can type any company name.',
          'कंपनी के सुझाव उपलब्ध नहीं हैं। आप नाम लिख सकते हैं।',true)
      });
      const plant=searchField('Plant or work location','प्लांट या कार्यस्थल',first.location,value=>saveGroup('location',value),{
        options:async q=>{
          if(!first.company.trim())return [];
          companyFinder ||= await import('./company-search.js');
          const catalog=await companyFinder.loadCompanies();
          const key=companyFinder.companyKey(first.company);
          const match=selected||catalog.find(item=>item.keys.includes(key));
          return optionsFor(companyFinder.verifiedPlants(match).map(plant=>({
            value:plantName(plant),label:[plant.city,plant.state,plant.division].filter(Boolean).join(' · ')
          })),q);
        },
        hint:['Choose your actual site or enter it manually.','अपना वास्तविक कार्यस्थल चुनें या लिखें।']
      });
      fields.append(company.wrap,plant.wrap);
      card.append(fields,action('Add position','पद जोड़ें',()=>add(data.experiences,
        emptyExperience(group,first.company,first.location),experience)));
      const timeline=node('div',{class:'resume-edit-timeline'});
      card.append(timeline);
      for(const row of latestFirst(rows)){
        const position=visibleArticle(timeline,focus===row||rows.length===1);
        const roleTitle=node('summary');
        if(row.title)roleTitle.textContent=row.title;
        else copy(roleTitle,'Position','पद');
        position.append(roleTitle);
        const grid=node('div',{class:'resume-industry-grid'});
        const actual=field('Actual responsibilities','वास्तविक ज़िम्मेदारियाँ',row.responsibilities,fieldSet(row,'responsibilities'),{rows:3,max:8000});
        const suggested=responsibilitySuggestions(row,actual.input);
        const designation=searchField('Designation','पद',row.title,value=>{
          fieldSet(row,'title')(value);
          roleTitle.replaceChildren();
          if(value)roleTitle.textContent=value;
          else copy(roleTitle,'Position','पद');
          suggested.refresh();
        },{options:q=>searchRoles(row.department,q),onPick:()=>suggested.refresh(true)});
        const department=searchField('Department for this position','इस पद का विभाग',row.department,value=>{
          fieldSet(row,'department')(value);designation.refresh();suggested.refresh();
        },{options:deptChoices(DEPARTMENTS),limit:23});
        grid.append(department.wrap,designation.wrap);
        const start=field('Start month and year','शुरुआत का महीना और वर्ष',row.startMonth,fieldSet(row,'startMonth'),{type:'month'});
        const end=field('End month and year','समाप्ति का महीना और वर्ष',row.endMonth,fieldSet(row,'endMonth'),{type:'month'});
        const now=node('input',{type:'checkbox'}); now.checked=row.ongoing==='yes';
        const nowLabel=node('label',{class:'resume-option'});nowLabel.append(now,copy(node('span'),'Currently working here','अभी यहाँ काम कर रहे हैं'));
        end.input.disabled=now.checked;
        now.addEventListener('change',()=>{
          end.input.disabled=now.checked;
          fieldSet(row,'ongoing')(now.checked?'yes':'no');
        });
        const validateDates=()=>{
          const startKey=monthKey(start.input.value),endKey=monthKey(end.input.value);
          end.input.setCustomValidity(!now.checked&&startKey&&endKey&&startKey>endKey?
            label('The end must be at or after the start.','समाप्ति की तारीख शुरुआत से पहले नहीं हो सकती।'):'');
        };
        start.input.addEventListener('input',validateDates);
        end.input.addEventListener('input',validateDates);
        now.addEventListener('change',validateDates);
        grid.append(start.wrap,end.wrap,nowLabel);
        // Text from earlier drafts stays editable even if it cannot be parsed as a month.
        if(row.start||row.end){
          const earlier=node('details'); earlier.append(copy(node('summary'),'Dates from the previous draft','पुराने ड्राफ़्ट की तारीखें'),
            field('Previous start text','पहले की शुरुआत',row.start,fieldSet(row,'start'),{max:50}).wrap,
            field('Previous end text','पहले की समाप्ति',row.end,fieldSet(row,'end'),{max:50}).wrap);
          grid.append(earlier);
        }
        const help=node('details',{class:'resume-writing-tips'});
        help.append(copy(node('summary'),'Get achievement writing prompts','उपलब्धियाँ लिखने के सुझाव'),
          guidance(figurePrompt));
        help.addEventListener('toggle',()=>{
          if(!help.open)return;
          help.querySelector('.resume-role-prompts')?.remove();
          const role=recommendationFor(row.department,row.title);
          const prompts=node('ul',{class:'resume-role-prompts'});
          for(const [en,hi] of role?.prompts||[])prompts.append(copy(node('li'),en,hi));
          for(const skill of role?.technical.slice(0,4)||[]){
            const item=node('li');item.textContent=skill;prompts.append(item);
          }
          help.append(prompts);
        });
        position.append(grid,suggested.details,actual.wrap,
          field('Achievements, one per line','उपलब्धियाँ, हर पंक्ति में एक',row.bullets,fieldSet(row,'bullets'),{rows:3,max:8000}).wrap,
          help,action('Remove position','पद हटाएँ',()=>remove(data.experiences,row,experience)));
      }
      if(focus&&rows.includes(focus))company.input.focus({preventScroll:true});
    }
    host.append(action('Add company','कंपनी जोड़ें',()=>add(data.experiences,emptyExperience(),experience),{class:'resume-primary'}));
  }

  function education(focus){
    const data=getDraft(),host=$('educationList');host.replaceChildren();
    for(const row of data.education){
      const card=visibleArticle(host,focus===row||data.education.length===1);
      const summary=node('summary');
      card.append(summary,buildEducationFields(row,getDraft,edited,summary),
        action(...removeLabel,()=>remove(data.education,row,education)));
    }
    host.append(action('Add qualification','योग्यता जोड़ें',()=>add(data.education,emptyEducation(),education),{class:'resume-primary'}));
  }

  function skills(){
    const data=getDraft(),host=$('industrySkills'),role=recommendationFor(data.department,data.targetTitle);
    host.replaceChildren();
    const preferredSoft=role?.soft||[['Teamwork','टीम के साथ काम'],['Clear communication','स्पष्ट संवाद']];
    const leadership=['supervisor','manager'].includes(data.experienceLevel)&&!preferredSoft.some(row=>row[0]==='Team leadership');
    for(const [key,title,suggestions] of [
      ['skillsTech',['Technical skills','तकनीकी कौशल'],(role?.technical||['MS Excel','5S','Work documentation']).map(text=>[text,text])],
      ['skillsSoft',['Soft skills','व्यावहारिक कौशल'],leadership?[...preferredSoft,['Team leadership','टीम का नेतृत्व']]:preferredSoft]]){
      const set=new Set(data[key].map(skill=>skill.toLowerCase()));
      const panel=node('section',{class:'resume-skill-panel'});
      const chips=node('div',{class:'resume-chip-row'});
      const proposed=node('div',{class:'resume-chip-row'});
      const empty=copy(node('p'),'No skills selected.','अभी कोई कौशल नहीं चुना गया है।');
      for(const value of data[key]){
        const chip=node('button',{type:'button',class:'resume-chip resume-chip-active'});
        chip.textContent=value+' ×';
        chip.setAttribute('aria-label',label('Remove ','हटाएँ ')+value);
        chip.onclick=()=>{data[key]=data[key].filter(item=>item!==value);edited();skills();};
        chips.append(chip);
      }
      function addSkill(value){
        const entry=clean(value);
        if(!entry||set.has(entry.toLowerCase())||data[key].length>=80)return;
        data[key].push(entry);edited();skills();
      }
      for(const [en,hi] of suggestions){
        if(!set.has(en.toLowerCase()))proposed.append(action('＋ '+en,'＋ '+hi,()=>addSkill(en),{class:'resume-chip'}));
      }
      const custom=field('Custom skill','अपना कौशल','',()=>{},{max:150});
      custom.input.addEventListener('keydown',event=>{
        if(event.key==='Enter'){event.preventDefault();addSkill(custom.input.value);}
      });
      panel.append(copy(node('h2'),...title),chips.children.length?chips:empty,
        copy(node('small'),'Recommendations. Add only the skills you have.','सुझाव। केवल अपने वास्तविक कौशल जोड़ें।'),
        proposed,custom.wrap,action(...addLabel,()=>addSkill(custom.input.value)));
      host.append(panel);
    }
    const panel=node('section',{class:'resume-skill-panel'});
    panel.append(copy(node('h2'),'Languages and proficiency','भाषाएँ और दक्षता'));
    const languages=data.spokenLanguages;
    for(const [en,hi] of [['Hindi','हिंदी'],['English','अंग्रेज़ी']]){
      if(!languages.some(row=>row.name.toLowerCase()===en.toLowerCase()))panel.append(action('＋ '+en,'＋ '+hi,()=>{
        if(languages.length<30){languages.push({name:en,proficiency:''});edited();skills();}
      },{class:'resume-chip'}));
    }
    for(const row of languages){
      const grid=node('div',{class:'resume-industry-grid resume-language-entry'});
      grid.append(searchField('Language','भाषा',row.name,fieldSet(row,'name'),{options:LANGUAGES,max:100}).wrap,
        dropdown('Proficiency','दक्षता',row.proficiency,[
          ['', 'Confirm proficiency','दक्षता की पुष्टि करें'],
          ...PROFICIENCIES.map((name,i)=>[name,name,['बुनियादी','बातचीत योग्य','पेशेवर','मातृभाषा या द्विभाषी'][i]])
        ],fieldSet(row,'proficiency')),
        action(...removeLabel,()=>{languages.splice(languages.indexOf(row),1);edited();skills();}));
      panel.append(grid);
    }
    panel.append(copy(node('p'),'A language is included in the PDF after you confirm its proficiency.',
      'दक्षता की पुष्टि करने के बाद ही भाषा PDF में शामिल होती है।'),
      action('Add another language','दूसरी भाषा जोड़ें',()=>{
        if(languages.length<30){languages.push({name:'',proficiency:''});edited();skills();}
      }));
    host.append(panel);
  }

  function projects(focus){
    const data=getDraft(),host=$('projectList');host.replaceChildren();
    const types=[['project','Projects','प्रोजेक्ट'],['achievement','Professional achievements','पेशेवर उपलब्धियाँ'],['award','Awards','पुरस्कार']];
    for(const [kind,en,hi] of types){
      const section=node('section',{class:'resume-skill-panel'});
      section.append(copy(node('h2'),en,hi));
      if(kind==='project')section.append(copy(node('p'),'Examples include a Kaizen change, an SMED trial, improved OEE, lower waste or lower energy use.',
        'उदाहरण · Kaizen सुधार, SMED ट्रायल, बेहतर OEE, कम वेस्ट या कम ऊर्जा खपत।'));
      const rows=data.projects.filter(row=>(row.kind||'project')===kind);
      for(const row of rows){
        const card=visibleArticle(section,focus===row||rows.length===1);
        const summary=node('summary');
        if(row.title)summary.textContent=row.title;
        else copy(summary,'Entry','जानकारी');
        const title=field(kind==='project'?'Project name':'Title',kind==='project'?'प्रोजेक्ट का नाम':'शीर्षक',
          row.title,value=>{fieldSet(row,'title')(value);summary.textContent=value||label('Entry','जानकारी');},{max:200});
        const year=field('Year','वर्ष',row.year,fieldSet(row,'year'),{max:4});
        year.input.inputMode='numeric';
        card.append(summary,title.wrap,year.wrap);
        if(kind==='project'){
          title.input.placeholder=label('Example: reduce setup time using SMED','उदाहरण: SMED से सेटअप का समय कम करना');
          card.append(field('Project link (optional)','प्रोजेक्ट का लिंक (वैकल्पिक)',row.link,fieldSet(row,'link'),{type:'url',max:500}).wrap);
        }
        if(row.meta)card.append(field('Details from the previous draft','पुराने ड्राफ़्ट की जानकारी',row.meta,fieldSet(row,'meta'),{max:200}).wrap);
        card.append(field(kind==='award'?'Awarding organisation and reason':'What you did and the verified result',
          kind==='award'?'पुरस्कार देने वाली संस्था और कारण':'आपका योगदान और सत्यापित नतीजा',row.desc,fieldSet(row,'desc'),{rows:3,max:8000}).wrap,
          action(...removeLabel,()=>remove(data.projects,row,projects)));
      }
      section.append(action(kind==='project'?'Add project':kind==='award'?'Add award':'Add achievement',
        kind==='project'?'प्रोजेक्ट जोड़ें':kind==='award'?'पुरस्कार जोड़ें':'उपलब्धि जोड़ें',
        ()=>add(data.projects,emptyProject(kind),projects)));
      host.append(section);
    }
    const extras=node('section',{class:'resume-skill-panel'});
    extras.append(copy(node('h2'),'Certifications','प्रमाणपत्र'),
      action('Open certifications','प्रमाणपत्र खोलें',()=>stepChanged(4)));
    host.append(extras);
    const hobbies=node('section',{class:'resume-skill-panel'});
    const interests=field('Your actual hobbies or interests','आपके वास्तविक शौक या रुचियाँ',data.hobbies,fieldSet(data,'hobbies'),{max:1000});
    hobbies.append(copy(node('h2'),'Hobbies and interests (optional)','शौक और रुचियाँ (वैकल्पिक)'),interests.wrap);
    const chips=node('div',{class:'resume-chip-row'});
    for(const [english,hindi] of INTERESTS)chips.append(action('＋ '+english,'＋ '+hindi,()=>{
      const values=data.hobbies.split(',').map(clean).filter(Boolean);
      if(!values.includes(english)){
        const next=[...values,english].join(', ');
        if(next.length<=1000){interests.input.value=next;fieldSet(data,'hobbies')(next);}
      }
    },{class:'resume-chip'}));
    hobbies.append(chips);host.append(hobbies);
  }

  return {
    refresh(){profile();summary();experience();education();skills();projects();},
    showStep(step){showHelp(step);if(step===2)summary();if(step===5)skills();}
  };
}
