import {rankedQualifications,SPECIALIZATIONS,STATES,UNIVERSITIES} from './career-catalog.js';
import {citiesIn,DIPLOMA_AUTHORITIES,INSTITUTION_TYPES,SCHOOLS,SCHOOL_BOARDS,SCORE_TYPES,
  selfAwarding,STREAMS,TECHNICAL_CAMPUSES,TRADE_AUTHORITIES,VOCATIONAL_CAMPUSES} from './education-catalog.js';
import {educationKind,invalidEducationScore} from './industry-model.js';
import {copy,dropdown,field,label,node,optionsFor,searchField} from './industry-controls.js';

const years=Array.from({length:new Date().getFullYear()-1949},(_,index)=>String(new Date().getFullYear()-index));
const otherOption={value:'',label:'Others · enter what your certificate says',hi:'अन्य · प्रमाणपत्र पर लिखा नाम दर्ज करें'};
const searchOptions=(options,query)=>[...optionsFor(options,query),otherOption];

function relabel(control,en,hi){
  const text=control.wrap.querySelector('label > span');
  if(text.dataset.english===en)return;
  text.dataset.english=en;
  text.replaceChildren();
  copy(text,en,hi);
}

export function buildEducationFields(row,getDraft,edited,title){
  const grid=node('div',{class:'resume-industry-grid'});
  const set=key=>value=>{row[key]=value;edited();};
  const kind=()=>educationKind(row.degree);
  const ranked=()=>rankedQualifications(getDraft().department,getDraft().targetTitle);
  const qualification=searchField('Qualification','योग्यता',row.degree,value=>{
    row.degree=value;
    setTitle();
    sync();
    edited();
  },{options:q=>searchOptions(ranked().filter(item=>item[1]!=='Other qualification').map(item=>item[1]),q),limit:25});
  const specialty=searchField('Trade, branch or specialization','ट्रेड, शाखा या विशेषज्ञता',row.specialization,set('specialization'),{
    options:q=>searchOptions(row.degree==='12th'?STREAMS:
      SPECIALIZATIONS[ranked().find(item=>item[1]===row.degree)?.[2]]||[],q)
  });
  const institutionType=dropdown('Institution type','संस्थान का प्रकार',row.institutionType,INSTITUTION_TYPES,value=>{
    if(selfAwarding(value)&&!selfAwarding(row.institutionType))row.university=row.school;
    else if(!selfAwarding(value)&&selfAwarding(row.institutionType)&&row.university===row.school)row.university='';
    row.institutionType=value;
    awarding.input.value=row.university;
    sync();
    edited();
  });
  const selectType=institutionType.querySelector('select');
  const institution=searchField('School or institute','स्कूल या संस्थान',row.school,value=>{
    if(selfAwarding(row.institutionType)&&row.university===row.school){row.university=value;awarding.input.value=value;}
    set('school')(value);
  },{options:q=>{
    const campuses=kind()==='school'?SCHOOLS:VOCATIONAL_CAMPUSES[kind()];
    if(campuses)return searchOptions(campuses.filter(record=>!row.state||record.state===row.state)
      .map(record=>({value:record.name,record})),q);
    if(kind()==='degree'&&(!row.institutionType||row.institutionType==='national'||row.institutionType==='other')){
      return searchOptions(TECHNICAL_CAMPUSES.map(record=>({value:record.name,label:record.name+' · '+record.city,
        aliases:record.aliases,record})),q);
    }
    if(kind()==='degree'&&['university','deemed','self'].includes(row.institutionType))return searchOptions(UNIVERSITIES,q);
    return searchOptions([],q);
  },onPick:(_value,option)=>{
    const record=option.record;
    if(!record)return;
    row.location=city.input.value=record.city;
    row.state=state.input.value=record.state;
    if(record.board)row.board=board.input.value=record.board;
    if(record.type){
      row.institutionType=selectType.value=record.type;
      row.university=awarding.input.value=record.name;
    }
    sync();
    edited();
  },hint:['Choose a verified suggestion or enter the name on your certificate.',
    'सत्यापित सुझाव चुनें या प्रमाणपत्र पर दिया नाम लिखें।']});
  const board=searchField('Board','बोर्ड',row.board,set('board'),{
    options:q=>searchOptions({school:SCHOOL_BOARDS,trade:TRADE_AUTHORITIES,diploma:DIPLOMA_AUTHORITIES}[kind()]||[],q)
  });
  const awarding=searchField('Degree-awarding university','डिग्री देने वाला विश्वविद्यालय',row.university,set('university'),{
    options:q=>searchOptions(selfAwarding(row.institutionType)?[row.school].filter(Boolean):UNIVERSITIES,q)
  });
  const city=searchField('City','शहर',row.location,set('location'),{
    options:q=>searchOptions(citiesIn(row.state),q),max:120,
    hint:['Select a state for city suggestions, or enter a city manually.','शहर के सुझावों के लिए राज्य चुनें या शहर का नाम लिखें।']
  });
  const state=searchField('State or union territory','राज्य या केंद्र शासित प्रदेश',row.state,value=>{
    row.state=value;
    sync();
    edited();
  },{options:STATES,limit:36});
  const year=searchField('Passing year','उत्तीर्ण वर्ष',row.year,set('year'),{options:years,max:4});
  year.input.inputMode='numeric';

  const scoreType=dropdown('CGPA / Percentage','CGPA / प्रतिशत',row.scoreType,SCORE_TYPES,value=>{
    row.scoreType=value;
    syncScore();
    edited();
  });
  const score=field('Score','प्राप्तांक',row.score,value=>{row.score=value;syncScore();edited();},{max:24});
  const scale=field('Maximum CGPA scale','अधिकतम CGPA स्केल',row.scoreScale,value=>{
    row.scoreScale=value;syncScore();edited();
  },{max:12});
  scale.input.inputMode='decimal';
  const details=field('Other education details','शिक्षा से जुड़ी अन्य जानकारी',row.details,set('details'),{max:5000});

  function setTitle(){
    title.replaceChildren();
    if(row.degree)title.textContent=row.degree;
    else copy(title,'Qualification','योग्यता');
  }
  function syncScore(){
    score.wrap.hidden=!row.scoreType;
    scale.wrap.hidden=row.scoreType!=='cgpa';
    score.input.inputMode=row.scoreType==='grade'?'text':'decimal';
    score.input.setCustomValidity(invalidEducationScore(row)?label('Check the score against the selected format and maximum scale.',
      'चुने हुए प्रकार और अधिकतम स्केल के अनुसार प्राप्तांक जाँचें।'):'');
  }
  function sync(){
    const type=kind();
    const school=type==='school';
    const degree=type==='degree';
    const twelfth=row.degree==='12th';
    specialty.wrap.hidden=!type||(school&&!twelfth);
    institution.wrap.hidden=!type;
    institutionType.hidden=!degree;
    awarding.wrap.hidden=!degree;
    board.wrap.hidden=!['school','trade','diploma'].includes(type);
    relabel(specialty,...(twelfth?['Stream','स्ट्रीम']:type==='trade'?['Trade','ट्रेड']:
      type==='diploma'?['Branch','शाखा']:['Branch or specialization','शाखा या विशेषज्ञता']));
    relabel(institution,...(school?['School name','स्कूल का नाम']:type==='diploma'?['Polytechnic or institute','पॉलिटेक्निक या संस्थान']:
      type==='trade'?['Training institute','प्रशिक्षण संस्थान']:['College or institute name','कॉलेज या संस्थान का नाम']));
    relabel(board,...(school?['Education board','शिक्षा बोर्ड']:type==='diploma'?['Technical board or awarding institution','तकनीकी बोर्ड या प्रमाणपत्र देने वाला संस्थान']:
      ['Trade certifying authority','ट्रेड प्रमाणन प्राधिकरण']));
    relabel(awarding,...(selfAwarding(row.institutionType)?['Degree-awarding institution','डिग्री देने वाला संस्थान']:
      ['Degree-awarding university','डिग्री देने वाला विश्वविद्यालय']));
    [specialty,institution,board,awarding,city].forEach(control=>control.refresh());
    syncScore();
  }

  grid.append(qualification.wrap,institutionType,specialty.wrap,institution.wrap,board.wrap,awarding.wrap,
    state.wrap,city.wrap,year.wrap,scoreType,score.wrap,scale.wrap,details.wrap);
  if(row.start||row.end){
    const previous=node('details');
    previous.append(copy(node('summary'),'Dates from the previous draft','पुराने ड्राफ़्ट की तारीखें'),
      field('Previous start text','पहले की शुरुआत',row.start,set('start'),{max:50}).wrap,
      field('Previous end text','पहले की समाप्ति',row.end,set('end'),{max:50}).wrap);
    grid.append(previous);
  }
  setTitle();
  sync();
  return grid;
}
