import {departmentFor, roleFor, clean} from './career-catalog.js';

export const PROFILE_FIELDS={department:100,targetTitle:150,experienceLevel:40,experienceYears:30,outputLanguage:2,hobbies:1000};
export const EXTRA_ROW_FIELDS={
  experiences:{group:60,department:100,responsibilities:8000,ongoing:3,startMonth:7,endMonth:7},
  education:{specialization:150,board:150,university:150,state:150,year:4},
  projects:{kind:30,year:4,link:500}
};
export const newGroup=()=>globalThis.crypto.randomUUID();
export const emptyExperience=(group=newGroup(),company='',location='')=>({
  group,company,location,title:'',department:'',responsibilities:'',bullets:'',
  start:'',end:'',startMonth:'',endMonth:'',ongoing:''
});
export const emptyEducation=()=>({
  degree:'',school:'',location:'',start:'',end:'',details:'',specialization:'',board:'',university:'',state:'',year:''
});
export const emptyProject=(kind='project')=>({title:'',meta:'',desc:'',kind,year:'',link:''});

const splitValues=value=>String(value||'').split(',').map(item=>item.trim()).filter(Boolean);
function names(rows){
  if(!Array.isArray(rows)||rows.length>600||rows.some(name=>typeof name!=='string'||name.length>1200)) throw new Error('Invalid skill list');
  return [...new Set(rows.map(name=>name.trim()).filter(Boolean))];
}
export function migrateIndustryDraft(original,draft) {
  const groups=new Map();
  for(const row of draft.experiences){
    if(row.group)continue;
    const identity=[clean(row.company).toLowerCase(),clean(row.location).toLowerCase()].join('\0');
    if(clean(row.company)){
      if(!groups.has(identity))groups.set(identity,newGroup());
      row.group=groups.get(identity);
    } else row.group=newGroup();
  }
  draft.outputLanguage=draft.outputLanguage==='hi'?'hi':'en';
  draft.skillsTech=names(original.skillsTech ?? splitValues(draft.techSkills));
  draft.skillsSoft=names(original.skillsSoft ?? splitValues(draft.softSkills));
  const supported=['Basic','Conversational','Professional','Native or bilingual'];
  const languages=original.spokenLanguages ?? splitValues(draft.languages).map(name=>({name,proficiency:''}));
  if(!Array.isArray(languages)||languages.length>600)throw new Error('Invalid languages');
  draft.spokenLanguages=languages.map(row=>{
    if(!row||typeof row.name!=='string'||row.name.length>1200||typeof row.proficiency!=='string'||
      (row.proficiency&&!supported.includes(row.proficiency)))throw new Error('Invalid language');
    return {name:row.name,proficiency:row.proficiency};
  });
  draft.summarySuggestion=typeof original.summarySuggestion==='string' && original.summarySuggestion.length<=6000 ?
    original.summarySuggestion : '';
  draft.schemaVersion=3;
  return draft;
}

const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
export function monthKey(value,last=false){
  const text=clean(value);
  if(/^\d{4}-\d{2}$/.test(text)){
    const [year,month]=text.split('-').map(Number);
    return month>=1&&month<=12 ? year*12+month-1 : 0;
  }
  if(/^\d{4}$/.test(text))return Number(text)*12+(last?11:0);
  const english=/^([a-z]{3})[a-z]*[ ./-]+(\d{4})$/i.exec(text);
  if(english){
    const index=months.indexOf(english[1].toLowerCase());
    if(index>=0)return Number(english[2])*12+index;
  }
  const numeric=/^(\d{1,2})[/-](\d{4})$/.exec(text);
  return numeric && +numeric[1]>=1 && +numeric[1]<=12 ? +numeric[2]*12+(+numeric[1]-1) : 0;
}
export function latestFirst(rows){
  const begin=row=>monthKey(row.startMonth||row.start);
  const end=row=>row.ongoing==='yes'||/^(present|current|वर्तमान)$/i.test(clean(row.end))?
    Infinity:monthKey(row.endMonth||row.end,true)||begin(row);
  return [...rows].sort((a,b)=>(end(b)>end(a)?1:end(a)>end(b)?-1:begin(b)-begin(a)));
}
export function displayedMonth(iso,legacy,lang){
  if(!iso||!monthKey(iso))return legacy;
  return new Intl.DateTimeFormat(lang==='hi'?'hi-IN':'en-IN',{month:'short',year:'numeric',timeZone:'UTC'})
    .format(new Date(iso+'-01T00:00:00Z'));
}
export function completedEducation(row) {
  return Boolean(clean(row.degree)&&clean(row.degree)!=='Other qualification');
}
export function incompleteLanguages(draft) {
  return draft.spokenLanguages.some(row=>clean(row.name)&&!row.proficiency);
}
export const experienceLevels=[
  ['', 'Select experience level','अनुभव का स्तर चुनें'],
  ['fresher','Fresher or apprentice','फ्रेशर या अप्रेंटिस'],
  ['operator','Operator','ऑपरेटर'],
  ['technician','Technician','तकनीशियन'],
  ['engineer','Engineer or specialist','इंजीनियर या विशेषज्ञ'],
  ['supervisor','Supervisor','सुपरवाइज़र'],
  ['manager','Manager','मैनेजर'],
  ['other','Other professional experience','अन्य पेशेवर अनुभव']
];
const summaries={
  fresher:['Seeking an entry-level opportunity','प्रारंभिक स्तर का अवसर चाहते हैं'],
  operator:['Interested in practical operations roles','व्यावहारिक संचालन से जुड़ी भूमिका में रुचि है'],
  technician:['Seeking hands-on technical work','व्यावहारिक तकनीकी काम की तलाश है'],
  engineer:['Seeking a technical role with responsibility for engineering work','इंजीनियरिंग की ज़िम्मेदारी वाली तकनीकी भूमिका की तलाश है'],
  supervisor:['Seeking a role that involves coordinating day-to-day work','रोज़ के काम के समन्वय वाली भूमिका की तलाश है'],
  manager:['Seeking responsibility for planning and leading teams','योजना बनाने और टीम का नेतृत्व करने वाली ज़िम्मेदारी की तलाश है'],
  other:['Interested in contributing practical experience','व्यावहारिक अनुभव का योगदान देना चाहते हैं']
};
const endSentence=text=>text.replace(/[.!?।]+$/u,'');
export function suggestSummary(draft){
  const hi=draft.outputLanguage==='hi';
  const parts=[];
  const current=endSentence(clean(draft.jobTitle)) || endSentence(clean(latestFirst(draft.experiences).find(row=>clean(row.title))?.title));
  const target=endSentence(clean(draft.targetTitle));
  const department=departmentFor(draft.department);
  const dept=department ? (hi?department.hi:department.name) : endSentence(clean(draft.department));
  const years=clean(draft.experienceYears);
  const hasYears=/^\d{1,2}(?:\.\d+)?$/.test(years) && Number(years)>0;
  if(current)parts.push(hi? current+' के पद पर काम करने का अनुभव है।' : 'Experience as '+current+'.');
  if(hasYears)parts.push(hi?'कुल अनुभव '+years+' वर्ष।' : years+' years of experience.');
  if(target||dept||draft.experienceLevel){
    const lead=(summaries[draft.experienceLevel] || ['Seeking a new role','नई भूमिका की तलाश है'])[Number(hi)];
    if(hi)parts.push(lead+'।'+(target?' लक्षित भूमिका '+target+'।':dept?' पसंदीदा क्षेत्र '+dept+'।':''));
    else parts.push(lead+(target?' as '+target:dept?' in '+dept:'')+'.');
  }
  const focus=roleFor(draft.department,draft.targetTitle)?.summaryFocus;
  if(focus)parts.push(hi?focus[1]+' में रुचि है।':'Interested in '+focus[0]+'.');
  const qualifications=draft.education.filter(completedEducation).slice(0,2)
    .map(row=>endSentence([row.degree,row.specialization].map(clean).filter(Boolean).join(' · ')));
  const skills=[...draft.skillsTech,...draft.skillsSoft].filter(Boolean).slice(0,5).map(endSentence);
  if(qualifications.length)parts.push((hi?'योग्यताएँ ':'Qualifications include ')+qualifications.join(', ')+(hi?'।':'.'));
  if(skills.length)parts.push((hi?'कौशल ':'Skills include ')+skills.join(', ')+(hi?'।':'.'));
  return parts.join(' ');
}

export function recommendationFor(department,designation){
  return roleFor(department,designation)||departmentFor(department)?.roles[0];
}
