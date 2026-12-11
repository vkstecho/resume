// Campus names and locations follow the 2026 JoSAA participating-institute profiles.
// https://josaa.admissions.nic.in/applicant/seatmatrix/instituteview.aspx/
// The Ministry of Education's AISHE directory classifies IITs and NITs as degree-awarding INIs.
const iits=[
  ['Bhubaneswar','Argul (Jatni)','Odisha'],['Bombay','Mumbai','Maharashtra'],
  ['Mandi','Kamand (Mandi)','Himachal Pradesh'],['Delhi','New Delhi','Delhi'],
  ['Indore','Simrol (Indore)','Madhya Pradesh'],['Kharagpur','Kharagpur','West Bengal'],
  ['Hyderabad','Kandi (Sangareddy)','Telangana'],['Jodhpur','Karwar (Jodhpur)','Rajasthan'],
  ['Kanpur','Kanpur','Uttar Pradesh'],['Madras','Chennai','Tamil Nadu'],
  ['Gandhinagar','Palaj (Gandhinagar)','Gujarat'],['Patna','Bihta (Patna)','Bihar'],
  ['Roorkee','Roorkee','Uttarakhand'],['(ISM) Dhanbad','Dhanbad','Jharkhand','IIT Dhanbad'],
  ['Ropar','Rupnagar','Punjab'],['(BHU) Varanasi','Varanasi','Uttar Pradesh','IIT Varanasi'],
  ['Guwahati','Guwahati','Assam'],['Bhilai','Kutelabhata (Durg)','Chhattisgarh'],
  ['Goa','Farmagudi (Ponda)','Goa'],['Palakkad','Kanjikode (Palakkad)','Kerala'],
  ['Tirupati','Yerpedu (Tirupati)','Andhra Pradesh'],['Jammu','Jagti (Jammu)','Jammu and Kashmir'],
  ['Dharwad','Dharwad','Karnataka']
];
const nits=[
  ['Dr. B. R. Ambedkar National Institute of Technology Jalandhar','NIT Jalandhar','Jalandhar','Punjab'],
  ['Malaviya National Institute of Technology Jaipur','MNIT Jaipur','Jaipur','Rajasthan','NIT Jaipur'],
  ['Maulana Azad National Institute of Technology Bhopal','MANIT Bhopal','Bhopal','Madhya Pradesh','NIT Bhopal'],
  ['Motilal Nehru National Institute of Technology Allahabad','MNNIT Allahabad','Prayagraj','Uttar Pradesh','NIT Allahabad'],
  ['National Institute of Technology Agartala','NIT Agartala','Jirania (Agartala)','Tripura'],
  ['National Institute of Technology Calicut','NIT Calicut','Kozhikode','Kerala','NIT Kozhikode'],
  ['National Institute of Technology Delhi','NIT Delhi','Delhi','Delhi'],
  ['National Institute of Technology Durgapur','NIT Durgapur','Durgapur','West Bengal'],
  ['National Institute of Technology Goa','NIT Goa','Cuncolim','Goa'],
  ['National Institute of Technology Hamirpur','NIT Hamirpur','Hamirpur','Himachal Pradesh'],
  ['National Institute of Technology Karnataka, Surathkal','NITK Surathkal','Surathkal (Mangaluru)','Karnataka','NIT Surathkal'],
  ['National Institute of Technology Meghalaya','NIT Meghalaya','Sohra','Meghalaya'],
  ['National Institute of Technology Nagaland','NIT Nagaland','Chümoukedima','Nagaland'],
  ['National Institute of Technology Patna','NIT Patna','Patna','Bihar'],
  ['National Institute of Technology Puducherry','NIT Puducherry','Karaikal','Puducherry'],
  ['National Institute of Technology Raipur','NIT Raipur','Raipur','Chhattisgarh'],
  ['National Institute of Technology Sikkim','NIT Sikkim','Ravangla','Sikkim'],
  ['National Institute of Technology Arunachal Pradesh','NIT Arunachal Pradesh','Jote','Arunachal Pradesh'],
  ['National Institute of Technology Jamshedpur','NIT Jamshedpur','Jamshedpur','Jharkhand'],
  ['National Institute of Technology Kurukshetra','NIT Kurukshetra','Kurukshetra','Haryana'],
  ['National Institute of Technology Manipur','NIT Manipur','Imphal','Manipur'],
  ['National Institute of Technology Mizoram','NIT Mizoram','Aizawl','Mizoram'],
  ['National Institute of Technology Rourkela','NIT Rourkela','Rourkela','Odisha'],
  ['National Institute of Technology Silchar','NIT Silchar','Silchar','Assam'],
  ['National Institute of Technology Srinagar','NIT Srinagar','Srinagar','Jammu and Kashmir'],
  ['National Institute of Technology Tiruchirappalli','NIT Tiruchirappalli','Tiruchirappalli','Tamil Nadu','NIT Trichy'],
  ['National Institute of Technology Uttarakhand','NIT Uttarakhand','Srinagar (Garhwal)','Uttarakhand'],
  ['National Institute of Technology Warangal','NIT Warangal','Warangal','Telangana'],
  ['Sardar Vallabhbhai National Institute of Technology Surat','SVNIT Surat','Surat','Gujarat','NIT Surat'],
  ['Visvesvaraya National Institute of Technology Nagpur','VNIT Nagpur','Nagpur','Maharashtra','NIT Nagpur'],
  ['National Institute of Technology Andhra Pradesh','NIT Andhra Pradesh','Tadepalligudem','Andhra Pradesh']
];
export const TECHNICAL_CAMPUSES=[
  ...iits.map(([campus,city,state,alias])=>({name:'Indian Institute of Technology '+campus,city,state,
    aliases:[alias||'IIT '+campus],type:'national'})),
  ...nits.map(([name,alias,city,state,short])=>({name,city,state,aliases:short?[alias,short]:[alias],type:'national'}))
];

// Selected secondary schools from KVS's public directory. All other schools can be typed.
export const SCHOOLS=[
  ['Kendriya Vidyalaya NTPC Badarpur','New Delhi','Delhi','CBSE'],
  ['Kendriya Vidyalaya AFS Bawana','New Delhi','Delhi','CBSE'],
  ['Kendriya Vidyalaya Sainik Vihar','New Delhi','Delhi','CBSE'],
  ['Kendriya Vidyalaya IISc','Bengaluru','Karnataka','CBSE'],
  ['Kendriya Vidyalaya NAL Campus','Bengaluru','Karnataka','CBSE'],
  ['Kendriya Vidyalaya No. I Ishapore','Ishapore','West Bengal','CBSE'],
  ['Kendriya Vidyalaya No. II Ishapore','Ishapore','West Bengal','CBSE'],
  ['Kendriya Vidyalaya No. I Srinagar','Srinagar','Jammu and Kashmir','CBSE'],
  ['Kendriya Vidyalaya AFS Begumpet','Hyderabad','Telangana','CBSE'],
  ['Kendriya Vidyalaya No. 1 Golconda','Hyderabad','Telangana','CBSE'],
  ['Kendriya Vidyalaya No. I JIPMER Campus','Puducherry','Puducherry','CBSE'],
  ['Kendriya Vidyalaya No. I Vijayawada','Vijayawada','Andhra Pradesh','CBSE'],
  ['Kendriya Vidyalaya No. II Vijayawada','Vijayawada','Andhra Pradesh','CBSE']
].map(([name,city,state,board])=>({name,city,state,board}));

export const VOCATIONAL_CAMPUSES={
  trade:[
    {name:'Government Industrial Training Institute, Mumbai-1',city:'Mumbai',state:'Maharashtra'},
    {name:'Government Industrial Training Institute, Dadar',city:'Mumbai',state:'Maharashtra'},
    {name:'Government Industrial Training Institute, Haveli',city:'Haveli (Pune)',state:'Maharashtra'}
  ],
  diploma:[
    {name:'Government Polytechnic, Mumbai',city:'Mumbai',state:'Maharashtra'},
    {name:'Government Polytechnic, Pune',city:'Pune',state:'Maharashtra'}
  ]
};

const cities={
  'Andaman and Nicobar Islands':'Sri Vijaya Puram|Port Blair','Andhra Pradesh':'Amaravati|Guntur|Kakinada|Kurnool|Nellore|Rajamahendravaram|Tirupati|Vijayawada|Visakhapatnam',
  'Arunachal Pradesh':'Itanagar|Naharlagun|Pasighat','Assam':'Dibrugarh|Guwahati|Jorhat|Silchar|Tezpur','Bihar':'Bhagalpur|Gaya|Muzaffarpur|Patna',
  'Chandigarh':'Chandigarh','Chhattisgarh':'Bilaspur|Bhilai|Durg|Raipur','Dadra and Nagar Haveli and Daman and Diu':'Daman|Diu|Silvassa',
  'Delhi':'Delhi|New Delhi','Goa':'Margao|Panaji|Ponda|Vasco da Gama','Gujarat':'Ahmedabad|Ankleshwar|Bharuch|Bhavnagar|Gandhinagar|Rajkot|Surat|Vadodara|Valsad|Vapi',
  'Haryana':'Ambala|Faridabad|Gurugram|Hisar|Karnal|Panipat|Rohtak|Sonipat','Himachal Pradesh':'Baddi|Dharamshala|Mandi|Shimla|Solan',
  'Jammu and Kashmir':'Anantnag|Baramulla|Jammu|Srinagar|Udhampur','Jharkhand':'Bokaro|Dhanbad|Jamshedpur|Ranchi',
  'Karnataka':'Belagavi|Bengaluru|Davanagere|Hubballi|Mangaluru|Mysuru|Tumakuru','Kerala':'Ernakulam|Kannur|Kochi|Kollam|Kozhikode|Palakkad|Thiruvananthapuram|Thrissur',
  'Ladakh':'Kargil|Leh','Lakshadweep':'Kavaratti|Minicoy','Madhya Pradesh':'Bhopal|Gwalior|Indore|Jabalpur|Ujjain',
  'Maharashtra':'Ahmednagar|Amravati|Aurangabad|Chakan|Kolhapur|Mumbai|Nagpur|Nashik|Navi Mumbai|Pune|Sangli|Thane',
  'Manipur':'Imphal|Thoubal','Meghalaya':'Shillong|Sohra|Tura','Mizoram':'Aizawl|Lunglei','Nagaland':'Dimapur|Kohima',
  'Odisha':'Balasore|Bhubaneswar|Cuttack|Rourkela|Sambalpur','Puducherry':'Karaikal|Puducherry','Punjab':'Amritsar|Bathinda|Jalandhar|Ludhiana|Mohali|Patiala',
  'Rajasthan':'Ajmer|Alwar|Bhiwadi|Jaipur|Jodhpur|Kota|Udaipur','Sikkim':'Gangtok|Namchi|Ravangla',
  'Tamil Nadu':'Chennai|Coimbatore|Erode|Hosur|Madurai|Salem|Tiruchirappalli|Tiruppur','Telangana':'Hyderabad|Karimnagar|Khammam|Sangareddy|Warangal',
  'Tripura':'Agartala|Dharmanagar','Uttar Pradesh':'Agra|Aligarh|Ghaziabad|Greater Noida|Kanpur|Lucknow|Meerut|Noida|Prayagraj|Varanasi',
  'Uttarakhand':'Dehradun|Haldwani|Haridwar|Pantnagar|Rudrapur|Srinagar (Garhwal)','West Bengal':'Asansol|Durgapur|Howrah|Kolkata|Siliguri'
};
export function citiesIn(state){
  return [...new Set([...(cities[state]?.split('|')||[]),
    ...[...TECHNICAL_CAMPUSES,...SCHOOLS,...VOCATIONAL_CAMPUSES.trade,...VOCATIONAL_CAMPUSES.diploma]
      .filter(place=>place.state===state).map(place=>place.city)])].sort();
}

export const STREAMS=['PCM','PCB','PCMB','Commerce','Arts/Humanities','Vocational','Others'];
export const SCHOOL_BOARDS=['CBSE','CISCE','NIOS','State Board'];
export const TRADE_AUTHORITIES=['NCVT','SCVT','NCVET','Directorate General of Training (DGT)'];
export const DIPLOMA_AUTHORITIES=['State Board of Technical Education','Board of Technical Education','State Council for Technical Education'];
export const INSTITUTION_TYPES=[
  ['', 'Select institution type','संस्थान का प्रकार चुनें'],
  ['affiliated','Affiliated college','संबद्ध कॉलेज'],['university','University','विश्वविद्यालय'],
  ['deemed','Deemed-to-be University','मानद विश्वविद्यालय'],['national','Institute of National Importance','राष्ट्रीय महत्व का संस्थान'],
  ['self','Self-awarding institution','अपनी डिग्री देने वाला संस्थान'],['other','Others','अन्य']
];
export const SCORE_TYPES=[
  ['', 'Not specified','निर्दिष्ट नहीं'],['percentage','Percentage','प्रतिशत'],['cgpa','CGPA','CGPA'],['grade','Grade','ग्रेड']
];
export const selfAwarding=type=>['university','deemed','national','self'].includes(type);
