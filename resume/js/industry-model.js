import {departmentFor, roleFor, clean} from './career-catalog.js';
import {selfAwarding} from './education-catalog.js';

export const PROFILE_FIELDS={department:100,currentDepartment:100,targetTitle:150,experienceLevel:40,experienceYears:30,outputLanguage:2,hobbies:1000};
export const EXTRA_ROW_FIELDS={
  experiences:{group:60,department:100,responsibilities:8000,ongoing:3,startMonth:7,endMonth:7},
  education:{specialization:150,board:150,university:150,state:150,year:4,institutionType:20,scoreType:15,score:24,scoreScale:12},
  projects:{kind:30,year:4,link:500}
};
export const newGroup=()=>globalThis.crypto.randomUUID();
export const emptyExperience=(group=newGroup(),company='',location='')=>({
  group,company,location,title:'',department:'',responsibilities:'',bullets:'',
  start:'',end:'',startMonth:'',endMonth:'',ongoing:''
});
export const emptyEducation=()=>({
  degree:'',school:'',location:'',start:'',end:'',details:'',specialization:'',board:'',university:'',state:'',year:'',
  institutionType:'',scoreType:'',score:'',scoreScale:''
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
export function educationKind(degree){
  const value=clean(degree).toLowerCase();
  if(/^(8th|10th|12th)$/.test(value))return 'school';
  if(value==='iti'||value==='apprenticeship')return 'trade';
  if(value==='diploma')return 'diploma';
  return value?'degree':'';
}

export function educationDetails(row){
  const kind=educationKind(row.degree);
  const board=kind==='degree'?'':row.board;
  const awarder=kind==='degree'&&(!selfAwarding(row.institutionType)||clean(row.university)!==clean(row.school))?row.university:'';
  return {
    specialization:kind==='school'&&clean(row.degree)!=='12th'?'':row.specialization,
    institution:[row.school,board,awarder,row.location,row.state].filter(value=>clean(value))
      .filter((value,index,values)=>values.findIndex(other=>clean(other).toLowerCase()===clean(value).toLowerCase())===index)
  };
}

const decimal=value=>/^\d+(?:\.\d+)?$/.test(clean(value));
export function scoreNotation(row,hi=false){
  const score=clean(row.score),scale=clean(row.scoreScale);
  if(!score)return '';
  if(row.scoreType==='percentage'&&decimal(score)&&Number(score)<=100)return score+'%';
  if(row.scoreType==='cgpa'&&decimal(score)&&(!scale||(decimal(scale)&&Number(scale)>0&&Number(score)<=Number(scale)))){
    return 'CGPA '+score+(scale?'/'+scale:'');
  }
  if(row.scoreType==='grade')return (hi?'ग्रेड ':'Grade ')+score;
  return '';
}
export const invalidEducationScore=row=>Boolean(row.scoreType&&clean(row.score)&&!scoreNotation(row));

export function employmentMonths(rows,now=new Date()){
  const present=now.getFullYear()*12+now.getMonth();
  const precise=value=>/^\d{4}$/.test(clean(value))?0:monthKey(value);
  const intervals=rows.flatMap(row=>{
    const start=precise(row.startMonth||row.start);
    const ongoing=row.ongoing==='yes'||/^(present|current|वर्तमान)$/i.test(clean(row.end));
    const end=ongoing?present:precise(row.endMonth||row.end);
    return start&&end>=start&&end<=present?[[start,end]]:[];
  }).sort(([first],[second])=>first-second);
  let count=0,last=0;
  for(const [start,end] of intervals){
    count+=Math.max(0,end-Math.max(start,last+1)+1);
    last=Math.max(last,end);
  }
  return count;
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
const endSentence=text=>text.replace(/[.!?।]+$/u,'');
export function suggestSummary(draft,now){
  const hi=draft.outputLanguage==='hi';
  const latest=latestFirst(draft.experiences).find(row=>clean(row.title));
  const current=endSentence(clean(draft.jobTitle))||endSentence(clean(latest?.title));
  const target=endSentence(clean(draft.targetTitle));
  const department=departmentFor(draft.department);
  const actualDepartment=departmentFor(draft.currentDepartment||latest?.department);
  const dept=department?.[hi?'hi':'name']||endSentence(clean(draft.department));
  const actual=actualDepartment?.[hi?'hi':'name']||endSentence(clean(draft.currentDepartment||latest?.department));
  const months=employmentMonths(draft.experiences,now);
  const declared=clean(draft.experienceYears);
  const years=Math.floor(months/12),remainder=months%12;
  const period=months?
    [years&&(hi?years+' वर्ष':years+(years===1?' year':' years')),
      remainder&&(hi?remainder+' महीने':remainder+(remainder===1?' month':' months'))].filter(Boolean).join(hi?' ':' and '):
    /^\d{1,2}(?:\.\d+)?$/.test(declared)&&Number(declared)>0?(hi?declared+' वर्ष':declared+(Number(declared)===1?' year':' years')):'';
  const qualifications=draft.education.filter(completedEducation).slice(0,2)
    .map(row=>endSentence([row.degree,educationDetails(row).specialization].map(clean).filter(Boolean).join(' · ')));
  const skills=[...draft.skillsTech,...draft.skillsSoft].filter(Boolean).slice(0,5).map(endSentence);
  const role=roleFor(draft.currentDepartment||latest?.department,current)||roleFor(draft.department,target);
  const level=draft.experienceLevel||(/manager/i.test(current||target)?'manager':/supervisor|lead/i.test(current||target)?'supervisor':
    /engineer|analyst/i.test(current||target)?'engineer':/technician/i.test(current||target)?'technician':
    /operator/i.test(current||target)?'operator':role?.seniority==='trainee'?'fresher':'other');
  const focus={
    operator:['consistent operations and practical process checks','सही संचालन और नियमित प्रक्रिया जाँच'],
    technician:['hands-on troubleshooting and equipment reliability','व्यावहारिक समस्या-निदान और उपकरण की विश्वसनीयता'],
    engineer:['technical analysis and process improvement','तकनीकी विश्लेषण और प्रक्रिया सुधार'],
    supervisor:['shift coordination and reliable handovers','शिफ़्ट समन्वय और सही ढंग से काम सौंपने'],
    manager:['operating plans, team development and measurable performance','संचालन योजना, टीम विकास और मापे जा सकने वाले कार्य प्रदर्शन']
  }[level];
  const parts=[];
  const roleGoal=target?(dept?target+(hi?' · ':' in ')+dept:target):dept;
  if(level==='fresher'){
    if(qualifications.length)parts.push(hi?qualifications.join(', ')+' की योग्यता के साथ प्रारंभिक भूमिका की तलाश है।':'Entry-level candidate with '+qualifications.join(', ')+'.');
    if(roleGoal)parts.push(hi?'करियर का लक्ष्य '+roleGoal+' है।':'Seeking an entry-level opportunity in '+roleGoal+'.');
  }else{
    if(current||period){
      if(hi)parts.push([period,current?current+' के रूप में':actual?' '+actual+' में':''].filter(Boolean).join(' ')+' काम करने का अनुभव है।');
      else parts.push('Experience'+(period?' spanning '+period:'')+(current?' as '+current:actual?' in '+actual:'')+'.');
    }
    if(roleGoal)parts.push(hi?(target?'लक्षित भूमिका '+roleGoal:roleGoal+' में भूमिका')+(focus?' है। '+focus[1]+' पर ध्यान देना चाहते हैं।':' है।'):
      'Seeking a role '+(target?'as '+target+(dept?' in '+dept:''):'in '+dept)+(focus?' focused on '+focus[0]:'')+'.');
    if(qualifications.length)parts.push((hi?'प्राप्त योग्यताएँ '+qualifications.join(', ')+' हैं।':'Holds '+qualifications.join(', ')+'.'));
  }
  if(skills.length)parts.push(hi?'प्रमुख कौशल '+skills.join(', ')+' हैं।':'Confirmed skills include '+skills.join(', ')+'.');
  return parts.join(' ');
}

export function recommendationFor(department,designation){
  return roleFor(department,designation)||departmentFor(department)?.roles[0];
}
