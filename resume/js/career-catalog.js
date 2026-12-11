// Curated role suggestions. The order follows a typical range of experience,
// and does not represent hiring frequency, required progression or eligibility.
const catalog = [
  ['Mechanical','मैकेनिकल',
    'Mechanical Trainee|Maintenance Fitter|Maintenance Technician|Senior Maintenance Technician|Mechanical Engineer|Maintenance Supervisor|Assistant Maintenance Manager|Mechanical Maintenance Manager',
    'Preventive maintenance|Breakdown maintenance|Bearings|Hydraulics|Pneumatics|Alignment|Troubleshooting','iti,diploma,be,btech','Reviewed maintenance or breakdown records|Compared downtime before and after a documented change'],
  ['Production','उत्पादन',
    'Trainee|Assistant Operator|Operator|Senior Operator|Production Engineer|Shift Supervisor|Assistant Manager|Production Manager',
    'Production planning|Machine operation|OEE|Process control|Waste reduction|Root cause analysis|5S|MS Excel','iti,diploma,btech,be,apprentice','Checked shift output and recorded process deviations|Compared output, wastage or line availability against a verified baseline'],
  ['Fresher','फ्रेशर',
    'Industrial Trainee|Apprentice|ITI Trainee|Diploma Engineer Trainee|Graduate Engineer Trainee|Quality Trainee|Production Trainee|Junior Operations Executive',
    'Basic engineering drawings|Workshop safety|MS Excel|Project documentation|5S|Basic quality inspection','school,iti,diploma,apprentice,bsc,be,btech,bcom','Describe what you did personally in a college or workshop project|State a real result from your training or practical assessment'],
  ['Electrical & Instrumentation','इलेक्ट्रिकल और इंस्ट्रुमेंटेशन',
    'Electrical Trainee|Electrician|Instrumentation Technician|Electrical Maintenance Technician|Instrumentation Engineer|Electrical Supervisor|Assistant Electrical Manager|Electrical Maintenance Manager',
    'Electrical drawings|PLC diagnostics|VFD troubleshooting|Sensor checks|Instrument calibration|Panel maintenance|Preventive maintenance','iti,diploma,be,btech','Describe an electrical check or instrument calibration you performed|Explain how you verified a fault was resolved'],
  ['Utility','यूटिलिटी',
    'Utility Trainee|Utility Operator|Boiler Operator|Refrigeration Technician|Utility Engineer|Utility Supervisor|Assistant Utility Manager|Utility Manager',
    'Compressed air systems|Water treatment|Chiller operation|Energy monitoring|Utility logs|Preventive maintenance','iti,diploma,be,btech','Describe the utility readings you monitored|Compare documented energy or water use before and after an improvement'],
  ['HR','मानव संसाधन',
    'HR Trainee|HR Assistant|HR Executive|Recruitment Executive|Payroll Executive|Senior HR Executive|Assistant HR Manager|HR Manager',
    'Recruitment coordination|Attendance management|Payroll inputs|Training coordination|HRIS|Labour compliance|MS Excel','bba,ba,bcom,mba,pgdm','Describe a recruitment, payroll or onboarding task you owned|Explain an improvement in turnaround or record accuracy'],
  ['Purchase','खरीद',
    'Purchase Trainee|Purchase Assistant|Buyer|Purchase Executive|Senior Buyer|Procurement Specialist|Assistant Procurement Manager|Procurement Manager',
    'Supplier evaluation|Purchase orders|Commercial comparison|ERP|Inventory coordination|Cost analysis|Supplier performance','bcom,bba,diploma,mba,pgdm','Describe a sourcing decision and your role|Compare verified costs, lead times or supply reliability'],
  ['Store','स्टोर और भंडार',
    'Stores Trainee|Store Assistant|Storekeeper|Inventory Executive|Stores Executive|Warehouse Supervisor|Assistant Stores Manager|Stores Manager',
    'Goods receipt|Inventory reconciliation|FIFO|Batch traceability|Stock counting|Material issue|ERP','school,diploma,bcom,bba','Describe how you checked receipts or reconciled stock|Explain a verified change in stock accuracy or issue time'],
  ['Accounts','लेखा',
    'Accounts Trainee|Accounts Assistant|Accounts Executive|Payables Executive|Accounts Officer|Senior Accountant|Assistant Finance Manager|Finance Manager',
    'Bank reconciliation|Accounts payable|Accounts receivable|GST documentation|Cost accounting|ERP|MS Excel','bcom,mcom,ca,cma,mba','Describe a reconciliation or reporting process you handled|Show how you verified accuracy or improved turnaround'],
  ['Management','प्रबंधन',
    'Management Trainee|Operations Executive|Business Analyst|Operations Lead|Assistant Operations Manager|Operations Manager|Plant Manager|General Manager',
    'Operational planning|Budget tracking|KPI review|Team development|Continuous improvement|Cross-functional coordination','bba,be,btech,mba,pgdm','Describe a decision or project you led|Show its verified operating, quality or financial outcome'],
  ['QA','गुणवत्ता आश्वासन',
    'QA Trainee|QA Assistant|QA Inspector|QA Executive|QA Engineer|QA Supervisor|Assistant QA Manager|QA Manager',
    'Quality systems|Internal audits|CAPA|Document control|Supplier quality|Root cause analysis','diploma,bsc,btech,be,msc','Describe an audit or corrective action you managed|Explain how you verified that the change worked'],
  ['QC','गुणवत्ता नियंत्रण',
    'QC Trainee|Laboratory Assistant|QC Inspector|Laboratory Technician|QC Analyst|QC Supervisor|Assistant QC Manager|QC Manager',
    'Sampling|Film testing|Dimension checks|Inspection records|Calibration|Statistical process control','iti,diploma,bsc,msc,btech','Describe a test or inspection you performed|Use verified defect, recheck or release figures where available'],
  ['R&D','अनुसंधान और विकास',
    'R&D Trainee|Laboratory Assistant|Research Associate|Product Development Executive|Process Development Engineer|Research Scientist|Assistant R&D Manager|R&D Manager',
    'Material trials|Experimental design|Sample evaluation|Technical documentation|Product validation|Test analysis','bsc,msc,btech,mtech','Describe what you tested and what you measured|Explain a validated result and its limitations'],
  ['PPC','उत्पादन योजना और नियंत्रण',
    'PPC Trainee|Planning Assistant|Production Planner|PPC Executive|Production Planning Engineer|Planning Lead|Assistant PPC Manager|PPC Manager',
    'Production scheduling|Capacity planning|Material planning|ERP|Order tracking|MS Excel','diploma,btech,be,bba,mba','Explain a scheduling or capacity problem you worked on|Show a verified effect on schedule adherence or delivery'],
  ['EHS','पर्यावरण, स्वास्थ्य और सुरक्षा',
    'EHS Trainee|Safety Assistant|Safety Technician|EHS Executive|Safety Officer|EHS Lead|Assistant EHS Manager|EHS Manager',
    'Risk assessment|Incident reporting|Safety audits|Permit documentation|Training coordination|Environmental monitoring','diploma,bsc,btech,be,pgdm','Describe a safety improvement you helped implement|Give verified follow-up, training or closure evidence'],
  ['Logistics','लॉजिस्टिक्स',
    'Logistics Trainee|Dispatch Assistant|Dispatch Coordinator|Logistics Executive|Transport Planner|Dispatch Supervisor|Assistant Logistics Manager|Logistics Manager',
    'Dispatch planning|Transport coordination|Shipment tracking|Freight documentation|Carrier performance|ERP','school,bcom,bba,mba','Describe a shipment or process you coordinated|Compare verified dispatch accuracy or delivery time'],
  ['Sales','बिक्री',
    'Sales Trainee|Sales Coordinator|Sales Executive|Technical Sales Executive|Key Account Executive|Sales Lead|Assistant Sales Manager|Sales Manager',
    'Customer discovery|Technical quotations|CRM|Account planning|Sales forecasting|Commercial negotiation','bba,bcom,btech,mba','Describe a customer problem and how you addressed it|Use a documented commercial or service result if you can share it'],
  ['Printing','प्रिंटिंग',
    'Printing Trainee|Printing Assistant|Press Operator|Senior Press Operator|Printing Engineer|Print Shift Supervisor|Assistant Printing Manager|Printing Manager',
    'Flexographic printing|Rotogravure printing|Colour matching|Print registration|Job setup|Print defect checks','iti,diploma,btech','Describe a print setup or defect you handled|Compare documented setup time, reject rolls or colour variation'],
  ['Lamination','लैमिनेशन',
    'Lamination Trainee|Lamination Assistant|Lamination Operator|Senior Lamination Operator|Lamination Process Engineer|Lamination Shift Supervisor|Assistant Lamination Manager|Lamination Manager',
    'Web handling|Adhesive handling|Bond-strength checks|Coating checks|Curing records|Lamination defect analysis','iti,diploma,btech','Describe a lamination process check you performed|Explain how you confirmed a bond or quality improvement'],
  ['Extrusion','एक्सट्रूज़न',
    'Extrusion Trainee|Assistant Extrusion Operator|Extrusion Operator|Senior Extrusion Operator|Extrusion Process Engineer|Extrusion Shift Supervisor|Assistant Extrusion Manager|Extrusion Manager',
    'Film extrusion|Material handling|Thickness monitoring|Process logs|Die setup|Extrusion defect analysis','iti,diploma,btech','Describe a process setting or film characteristic you monitored|Use verified thickness, scrap or throughput data'],
  ['IT','आईटी',
    'IT Trainee|Helpdesk Technician|IT Support Engineer|Systems Administrator|Network Engineer|IT Lead|Assistant IT Manager|IT Manager',
    'Service desk|Network diagnostics|Endpoint setup|Backup operations|Asset management|Access administration','iti,diploma,bca,btech,mca','Describe a support or infrastructure improvement you owned|Provide verified response, recovery or availability measures'],
  ['Administration','प्रशासन',
    'Administration Trainee|Administration Assistant|Facilities Coordinator|Administration Executive|Facilities Executive|Administration Lead|Assistant Administration Manager|Administration Manager',
    'Facilities coordination|Vendor follow-up|Records management|Office administration|Service tracking|MS Excel','school,ba,bba,bcom,mba','Describe the facility or administration process you handled|Use verified service levels, turnaround or spending evidence'],
  ['Others','अन्य',
    'Trainee|Assistant|Technician|Operator|Executive|Supervisor|Assistant Manager|Manager',
    'Work documentation|Safety awareness|Process improvement|MS Excel','school,iti,diploma,ba,bcom,btech,mba','Describe the actual work you were responsible for|State the outcome and how you verified it']
];

const roleAliases = {
  'Shift Supervisor':['Shift In-charge','Shift Incharge','Shift Leader'],
  'Operator':['Machine Operator','Line Operator'],
  'Assistant Operator':['Assistant Machine Operator','Machine Operator Assistant'],
  'Production Engineer':['Manufacturing Engineer','Process Engineer'],
  'Assistant Manager':['Asst Manager','AM Production','Assistant Manager Production'],
  'Maintenance Fitter':['Mechanical Fitter','Fitter'],
  'Storekeeper':['Store Keeper','Stores Keeper'],
  'Graduate Engineer Trainee':['GET'],
  'Diploma Engineer Trainee':['DET'],
  'Instrumentation Technician':['Instrument Technician','E&I Technician'],
  'Safety Officer':['HSE Officer','EHS Officer'],
  'Purchase Executive':['Procurement Executive'],
  'PPC Executive':['Production Planning Executive'],
  'QA Inspector':['Quality Assurance Inspector'],
  'QC Inspector':['Quality Control Inspector']
};
const seniority = ['trainee','entry','specialist','experienced','professional','lead','assistant-manager','manager'];
const softSkills = [
  ['Teamwork','टीम के साथ काम'],['Clear communication','स्पष्ट संवाद'],['Problem solving','समस्या समाधान'],
  ['Shift handover','शिफ़्ट की जानकारी सौंपना'],['Attention to detail','बारीकियों पर ध्यान'],['Team leadership','टीम का नेतृत्व']
];
const seniorityFocus = [
  ['supervised training and practical learning','प्रशिक्षक की देखरेख में सीखने और व्यावहारिक अभ्यास'],
  ['consistent execution of assigned work','सौंपे गए काम को लगातार सही ढंग से करने'],
  ['practical tasks and reliable records','व्यावहारिक काम और सही रिकॉर्ड रखने'],
  ['process checks and problem solving','प्रक्रिया की जाँच और समस्या समाधान'],
  ['technical analysis and implementation','तकनीकी विश्लेषण और उसे लागू करने'],
  ['team coordination and day-to-day decisions','टीम से समन्वय और रोज़ के निर्णय'],
  ['cross-team coordination and improvement','अलग-अलग टीमों से समन्वय और सुधार'],
  ['planning, team development and verified results','योजना, टीम के विकास और जाँचे गए नतीजों']
];
const skillBySeniority=['Workplace safety','Work documentation','Equipment or tool checks','Troubleshooting',
  'Root cause analysis','KPI reporting','Process improvement','Performance review'];
const promptsHindi=[
  ['रखरखाव या मशीन बंद होने के रिकॉर्ड में आपने क्या जाँचा?', 'किसी बदलाव से पहले और बाद का सत्यापित डाउनटाइम बताएँ।'],
  ['शिफ़्ट का आउटपुट और प्रक्रिया में आए बदलाव कैसे दर्ज किए?', 'उत्पादन, वेस्ट या लाइन की उपलब्धता की तुलना सत्यापित रिकॉर्ड से करें।'],
  ['कॉलेज या वर्कशॉप प्रोजेक्ट में अपना योगदान बताएँ।', 'प्रशिक्षण या प्रैक्टिकल में पाया असली नतीजा लिखें।'],
  ['अपनी की हुई इलेक्ट्रिकल जाँच या उपकरण की कैलिब्रेशन बताएँ।', 'समस्या दूर हुई, इसकी पुष्टि आपने कैसे की?'],
  ['यूटिलिटी की कौन सी रीडिंग आपने देखीं?', 'सुधार से पहले और बाद की बिजली या पानी की सत्यापित खपत बताएँ।'],
  ['भर्ती, पेरोल या नए कर्मचारियों से जुड़ा अपना काम बताएँ।', 'रिकॉर्ड में सटीकता या काम में लगे समय का सत्यापित सुधार लिखें।'],
  ['सप्लायर चुनने में अपना निर्णय या योगदान बताएँ।', 'सत्यापित लागत, डिलीवरी समय या सप्लाई की विश्वसनीयता की तुलना करें।'],
  ['माल की प्राप्ति या स्टॉक मिलान कैसे किया?', 'स्टॉक की सटीकता या सामग्री देने के समय में सत्यापित सुधार लिखें।'],
  ['अपना बैंक मिलान, भुगतान या रिपोर्टिंग का काम बताएँ।', 'सटीकता की जाँच कैसे की या काम का समय कैसे घटाया?'],
  ['अपने नेतृत्व में लिया निर्णय या चलाया प्रोजेक्ट बताएँ।', 'उसका सत्यापित परिचालन, गुणवत्ता या वित्तीय परिणाम दें।'],
  ['अपना ऑडिट या सुधारात्मक कार्रवाई का उदाहरण दें।', 'कैसे जाँचा कि बदलाव का असर हुआ?'],
  ['अपनी की हुई जाँच, सैंपलिंग या टेस्ट बताएँ।', 'उपलब्ध होने पर सत्यापित दोष, दोबारा जाँच या रिलीज़ के आँकड़े दें।'],
  ['क्या परखा और क्या मापा, यह लिखें।', 'सत्यापित परिणाम और उसकी सीमाएँ बताएँ।'],
  ['उत्पादन शेड्यूल या क्षमता से जुड़ी हल की गई समस्या बताएँ।', 'समय पर उत्पादन या डिलीवरी पर सत्यापित असर लिखें।'],
  ['सुरक्षा में जिस सुधार में आपने मदद की, उसे बताएँ।', 'सत्यापित फ़ॉलो-अप, ट्रेनिंग या कार्रवाई पूरी होने का प्रमाण दें।'],
  ['अपने समन्वय वाली शिपमेंट या डिस्पैच प्रक्रिया बताएँ।', 'सत्यापित डिस्पैच सटीकता या डिलीवरी समय की तुलना करें।'],
  ['ग्राहक की समस्या और आपने उसका हल कैसे किया, बताएँ।', 'साझा करने योग्य सत्यापित बिक्री या सेवा का परिणाम दें।'],
  ['प्रिंट सेटअप या आपके द्वारा हल किया गया दोष बताएँ।', 'सत्यापित सेटअप समय, रिजेक्ट रोल या रंग के अंतर की तुलना करें।'],
  ['लैमिनेशन प्रक्रिया में अपनी जाँच बताएँ।', 'बॉन्ड स्ट्रेंथ या गुणवत्ता का सुधार आपने कैसे सत्यापित किया?'],
  ['आपने किस प्रक्रिया सेटिंग या फ़िल्म की विशेषता पर नज़र रखी?', 'सत्यापित मोटाई, स्क्रैप या आउटपुट के आँकड़े दें।'],
  ['अपने सपोर्ट या आईटी सिस्टम में किए सुधार का उदाहरण दें।', 'सत्यापित प्रतिक्रिया समय, रिकवरी या उपलब्धता दर्ज करें।'],
  ['सुविधा या प्रशासन से जुड़ी अपनी ज़िम्मेदारी बताएँ।', 'सत्यापित सेवा स्तर, काम में लगा समय या खर्च का आधार दें।'],
  ['आप किस वास्तविक काम के लिए ज़िम्मेदार थे?', 'नतीजा लिखें और बताएँ कि उसकी पुष्टि कैसे हुई।']
];
export const DEPARTMENTS = catalog.map(([name,hi,titles,skills,education,prompts],departmentIndex) => ({
  name,hi,
  roles:titles.split('|').map((title,i)=>({
    name:title, aliases:roleAliases[title] || [], seniority:seniority[i],
    technical:[...new Set([...skills.split('|'),skillBySeniority[i]])], soft:softSkills.filter((_,j)=>j!==5 || i>=5),
    education:education.split(','), prompts:prompts.split('|').map((en,index)=>[en,promptsHindi[departmentIndex][index]]),
    summaryFocus:seniorityFocus[i]
  }))
}));

export const LANGUAGES=['Hindi','English','Bengali','Gujarati','Kannada','Malayalam','Marathi','Odia','Punjabi','Tamil','Telugu','Urdu','Assamese','Nepali','French','German','Arabic','Spanish','Japanese','Mandarin'];
export const PROFICIENCIES=['Basic','Conversational','Professional','Native or bilingual'];
export const INTERESTS=[['Reading','पढ़ना'],['Sports','खेल'],['Gardening','बागवानी'],['Volunteering','स्वयंसेवा'],['Music','संगीत'],['Making and repairing','बनाना और मरम्मत करना']];
export const QUALIFICATIONS=[
  ['school','8th'],['school','10th'],['school','12th'],['iti','ITI','trade'],['diploma','Diploma','technical'],
  ['btech','B.Tech','technical'],['be','B.E.','technical'],['ba','B.A.','arts'],['bsc','B.Sc.','science'],
  ['bcom','B.Com.','commerce'],['bba','BBA','business'],['bca','BCA','computer'],
  ['mtech','M.Tech','technical'],['me','M.E.','technical'],['msc','M.Sc.','science'],['mcom','M.Com.','commerce'],
  ['mba','MBA','business'],['mca','MCA','computer'],['pgdm','PGDM','business'],['ca','CA'],['cma','CMA'],
  ['apprentice','Apprenticeship','trade'],['other','Other qualification']
];
export const SPECIALIZATIONS={
  trade:['Fitter','Electrician','Instrument Mechanic','Machinist','Turner','Welder','Plastic Processing Operator','Electronics Mechanic','Refrigeration and Air Conditioning Technician','Mechanic Machine Tool Maintenance','Computer Operator and Programming Assistant'],
  technical:['Mechanical','Electrical','Instrumentation','Electronics','Chemical','Plastics Technology','Polymer Science','Printing Technology','Packaging Technology','Industrial and Production','Computer Science','Civil','Mechatronics'],
  arts:['English','Economics','Sociology','Psychology','Public Administration'],
  science:['Chemistry','Physics','Mathematics','Materials Science','Computer Science','Environmental Science'],
  commerce:['Accounting','Finance','Taxation','General Commerce'],
  business:['Human Resources','Finance','Operations','Supply Chain Management','Marketing','General Management'],
  computer:['Computer Applications','Information Technology','Software Development','Networking']
};
export const STATES=['Andaman and Nicobar Islands','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chandigarh','Chhattisgarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jammu and Kashmir','Jharkhand','Karnataka','Kerala','Ladakh','Lakshadweep','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Puducherry','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];
export const INSTITUTIONS=['CIPET','Government ITI','Government Polytechnic','Indian Institute of Packaging','National Institute of Technology','Indian Institute of Technology'];
export const BOARDS=['CBSE','CISCE','NIOS','State Board','NCVT','SCVT','State Board of Technical Education'];
export const UNIVERSITIES=['University of Delhi','University of Mumbai','Savitribai Phule Pune University','Anna University',
  'Gujarat Technological University','Dr. A.P.J. Abdul Kalam Technical University','Visvesvaraya Technological University',
  'Indira Gandhi National Open University','Maharshi Dayanand University','University of Calcutta'];
export const CITIES=['Ahmedabad','Amritsar','Aurangabad','Baddi','Bengaluru','Bhavnagar','Bhopal','Bhubaneswar','Chakan',
  'Chennai','Coimbatore','Delhi','Dharwad','Faridabad','Ghaziabad','Guwahati','Haridwar','Hyderabad','Indore','Jaipur',
  'Jammu','Kanpur','Kashipur','Kochi','Kolkata','Lucknow','Ludhiana','Mumbai','Mysuru','Nagpur','Nashik','Navsari',
  'Noida','Panipat','Patna','Pune','Raipur','Rajkot','Rudrapur','Sanand','Silvassa','Surat','Taloja','Thane','Vadodara','Vapi','Visakhapatnam'];

export const clean = text => String(text ?? '').normalize('NFKC').trim();
export const departmentFor = value => DEPARTMENTS.find(dept=>dept.name.toLowerCase()===clean(value).toLowerCase());
export const roleFor = (department,value) => departmentFor(department)?.roles.find(role=>
  [role.name,...role.aliases].some(name=>name.toLowerCase()===clean(value).toLowerCase()));
export const rankedQualifications = (department,designation) => {
  const rank=roleFor(department,designation)?.education || departmentFor(department)?.roles[0].education || [];
  const priority=key=>rank.includes(key)?rank.indexOf(key):rank.length;
  return [...QUALIFICATIONS].sort((a,b)=>priority(a[0])-priority(b[0]));
};
