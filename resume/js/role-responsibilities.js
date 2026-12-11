import {departmentFor,roleFor} from './career-catalog.js';

// Suggestions combine department practice with the designation's level. They are
// prompts for selection by the candidate, never claims added by the application.
const byDepartment={
  Mechanical:[
    ['Inspect equipment for wear, misalignment, vibration and leaks.','उपकरण में घिसाव, गलत अलाइनमेंट, कंपन और रिसाव की जाँच करें।'],
    ['Carry out assigned mechanical maintenance under the applicable isolation procedure.','लागू आइसोलेशन प्रक्रिया के तहत सौंपा गया मैकेनिकल रखरखाव करें।'],
    ['Record faults, work performed, spare parts used and restart checks.','खराबी, किया गया काम, इस्तेमाल किए स्पेयर और दोबारा चालू करने की जाँच दर्ज करें।']
  ],
  Production:[
    ['Monitor output, stoppages and rejections against the shift plan.','शिफ़्ट योजना के अनुसार उत्पादन, रुकावट और रिजेक्शन पर नज़र रखें।'],
    ['Check operating settings and finished product against the job specification.','मशीन सेटिंग और तैयार उत्पाद की जॉब स्पेसिफिकेशन से तुलना करें।'],
    ['Maintain production, changeover and scrap records.','उत्पादन, चेंजओवर और स्क्रैप का रिकॉर्ड रखें।']
  ],
  Fresher:[
    ['Complete assigned workshop or project tasks under guidance.','मार्गदर्शन में सौंपे गए वर्कशॉप या प्रोजेक्ट के काम पूरे करें।'],
    ['Document observations, measurements and questions from practical work.','व्यावहारिक काम की टिप्पणियाँ, माप और सवाल दर्ज करें।'],
    ['Follow safety briefings and check finished work against the assignment.','सुरक्षा निर्देशों का पालन करें और तैयार काम को असाइनमेंट की अपेक्षाओं से मिलाएँ।']
  ],
  'Electrical & Instrumentation':[
    ['Review equipment diagrams, alarms and instrumentation readings during fault checks.','खराबी जाँचते समय उपकरण के चित्र, अलार्म और इंस्ट्रुमेंट की रीडिंग देखें।'],
    ['Perform authorized panel, sensor and calibration checks.','अनुमति के अनुसार पैनल, सेंसर और कैलिब्रेशन की जाँच करें।'],
    ['Record test results and verify restoration with the operating team.','परीक्षण के नतीजे दर्ज करें और संचालन टीम के साथ उपकरण बहाली की पुष्टि करें।']
  ],
  Utility:[
    ['Track utility readings, consumption and deviations from operating limits.','यूटिलिटी की रीडिंग, खपत और संचालन सीमाओं से अंतर दर्ज करें।'],
    ['Inspect applicable compressed-air, cooling, water or steam equipment.','लागू कंप्रेस्ड एयर, कूलिंग, पानी या स्टीम उपकरण की जाँच करें।'],
    ['Report supply interruptions and follow up with maintenance and users.','आपूर्ति बाधा की सूचना दें और रखरखाव टीम व उपयोगकर्ताओं से फ़ॉलो-अप करें।']
  ],
  HR:[
    ['Maintain assigned employee and attendance records with confidential handling.','सौंपे गए कर्मचारी और उपस्थिति रिकॉर्ड गोपनीयता से संभालें।'],
    ['Coordinate applicable recruitment, onboarding or training activities.','लागू भर्ती, नए कर्मचारियों के शामिल होने या प्रशिक्षण के कामों का समन्वय करें।'],
    ['Verify records used in HR reporting and escalate discrepancies.','HR रिपोर्टिंग के रिकॉर्ड जाँचें और अंतर की सूचना दें।']
  ],
  Purchase:[
    ['Compare supplier quotations against specification, price and delivery terms.','सप्लायर के कोटेशन की स्पेसिफिकेशन, कीमत और डिलीवरी शर्तों से तुलना करें।'],
    ['Track purchase orders and follow up on supplier delivery commitments.','खरीद आदेश और सप्लायर के डिलीवरी वादों की प्रगति देखें।'],
    ['Coordinate purchase requirements and receipt issues with internal teams.','आंतरिक टीमों के साथ खरीद की ज़रूरत और माल प्राप्ति की समस्याओं का समन्वय करें।']
  ],
  Store:[
    ['Verify receipts and issues against authorized documents and quantities.','माल की प्राप्ति और जारी मात्रा को अधिकृत दस्तावेज़ और गिनती से मिलाएँ।'],
    ['Maintain location, batch and stock records for stored material.','भंडारित सामग्री की जगह, बैच और स्टॉक का रिकॉर्ड रखें।'],
    ['Reconcile physical counts with inventory records and escalate differences.','भौतिक गिनती को स्टॉक रिकॉर्ड से मिलाएँ और अंतर की सूचना दें।']
  ],
  Accounts:[
    ['Verify transaction documents and record entries in the accounting system.','लेनदेन के दस्तावेज़ जाँचें और लेखा प्रणाली में प्रविष्टियाँ दर्ज करें।'],
    ['Reconcile assigned balances and follow up on unresolved differences.','सौंपे गए खातों का मिलान करें और बचे अंतर पर फ़ॉलो-अप करें।'],
    ['Prepare supporting schedules for period-end reporting.','अवधि के अंत की रिपोर्टिंग के लिए सहायक विवरण तैयार करें।']
  ],
  Management:[
    ['Review operational plans, performance indicators and resource requirements.','संचालन योजनाएँ, प्रदर्शन संकेतक और संसाधनों की ज़रूरत देखें।'],
    ['Coordinate priorities and track commitments across teams.','टीमों के बीच प्राथमिकताएँ तय करें और काम पूरा होने की स्थिति देखें।'],
    ['Document risks, decisions and results for management review.','प्रबंधन समीक्षा के लिए जोखिम, निर्णय और परिणाम दर्ज करें।']
  ],
  QA:[
    ['Maintain controlled quality records and verify the applicable procedure.','नियंत्रित गुणवत्ता रिकॉर्ड रखें और लागू प्रक्रिया की पुष्टि करें।'],
    ['Support internal audits and follow up on corrective actions.','आंतरिक ऑडिट में सहयोग करें और सुधारात्मक कार्रवाइयों पर फ़ॉलो-अप करें।'],
    ['Investigate recurring deviations and check action effectiveness.','बार-बार आने वाले विचलन की जाँच करें और कार्रवाई का असर सत्यापित करें।']
  ],
  QC:[
    ['Take assigned samples and complete tests against the inspection plan.','निर्धारित नमूने लें और जाँच योजना के अनुसार परीक्षण करें।'],
    ['Record measurements and flag results outside the specification.','माप दर्ज करें और स्पेसिफिकेशन से बाहर के परिणाम चिह्नित करें।'],
    ['Verify instrument status and maintain traceability of test records.','उपकरण की स्थिति जाँचें और परीक्षण रिकॉर्ड की ट्रेसबिलिटी बनाए रखें।']
  ],
  'R&D':[
    ['Plan or run assigned trials against agreed test criteria.','तय परीक्षण मानदंड के अनुसार सौंपे गए ट्रायल की योजना बनाएँ या उन्हें चलाएँ।'],
    ['Document sample preparation, test conditions and measured results.','नमूना तैयारी, परीक्षण की स्थिति और मापे गए परिणाम दर्ज करें।'],
    ['Compare prototypes and communicate findings with limitations.','प्रोटोटाइप की तुलना करें और नतीजे उनकी सीमाओं के साथ बताएँ।']
  ],
  PPC:[
    ['Track production schedules against capacity and order priorities.','क्षमता और ऑर्डर प्राथमिकता के अनुसार उत्पादन शेड्यूल देखें।'],
    ['Check material availability and flag shortages before scheduled jobs.','शेड्यूल किए जॉब से पहले सामग्री की उपलब्धता जाँचें और कमी बताएँ।'],
    ['Update plans as constraints change and share revised commitments.','बाधाएँ बदलने पर योजना अपडेट करें और बदली समयसीमा साझा करें।']
  ],
  EHS:[
    ['Record safety observations, incidents and corrective actions.','सुरक्षा टिप्पणियाँ, घटनाएँ और सुधारात्मक कार्रवाइयाँ दर्ज करें।'],
    ['Support risk assessments, inspections and applicable toolbox talks.','जोखिम आकलन, निरीक्षण और सुरक्षा वार्ता में सहयोग करें।'],
    ['Follow up on action closure and retain supporting evidence.','कार्रवाई पूरी होने पर फ़ॉलो-अप करें और उसके प्रमाण रखें।']
  ],
  Logistics:[
    ['Check consignments against dispatch orders and shipping documents.','कंसाइनमेंट को डिस्पैच आदेश और शिपिंग दस्तावेज़ से मिलाएँ।'],
    ['Coordinate pickups, dispatch schedules and delivery updates.','पिकअप, डिस्पैच शेड्यूल और डिलीवरी अपडेट का समन्वय करें।'],
    ['Track transit exceptions and reconcile proof of delivery.','यात्रा में आई समस्या दर्ज करें और डिलीवरी के प्रमाण का मिलान करें।']
  ],
  Sales:[
    ['Capture customer requirements and confirm relevant product specifications.','ग्राहक की ज़रूरत दर्ज करें और संबंधित उत्पाद स्पेसिफिकेशन की पुष्टि करें।'],
    ['Prepare or coordinate quotations, samples and account follow-ups.','कोटेशन, नमूने और ग्राहक फ़ॉलो-अप तैयार करें या उनका समन्वय करें।'],
    ['Maintain opportunity records and communicate commercial or service issues.','बिक्री अवसरों का रिकॉर्ड रखें और व्यापारिक या सेवा की समस्याएँ बताएँ।']
  ],
  Printing:[
    ['Verify artwork, substrate, colour and registration against the job specification.','आर्टवर्क, सब्सट्रेट, रंग और रजिस्ट्रेशन को जॉब स्पेसिफिकेशन से मिलाएँ।'],
    ['Monitor printing settings and take samples during the run.','प्रिंटिंग सेटिंग देखें और रन के दौरान नमूने लें।'],
    ['Track setup waste and record defects or approved corrections.','सेटअप वेस्ट दर्ज करें और दोष या स्वीकृत सुधार लिखें।']
  ],
  Lamination:[
    ['Verify film, adhesive and job settings against the batch instructions.','फिल्म, एडहेसिव और जॉब सेटिंग को बैच निर्देशों से मिलाएँ।'],
    ['Record laminate quality checks, curing information and deviations.','लैमिनेट की गुणवत्ता जाँच, क्योरिंग और विचलन दर्ज करें।'],
    ['Coordinate disposition of affected material with the quality team.','प्रभावित सामग्री के उपयोग या रोक पर गुणवत्ता टीम से समन्वय करें।']
  ],
  Extrusion:[
    ['Check raw materials and approved settings for the extrusion run.','एक्सट्रूज़न रन के कच्चे माल और स्वीकृत सेटिंग की जाँच करें।'],
    ['Monitor film dimensions, surface quality and stable process readings.','फिल्म के माप, सतह की गुणवत्ता और प्रक्रिया रीडिंग पर नज़र रखें।'],
    ['Record throughput, material waste and any corrections made.','आउटपुट, सामग्री की बर्बादी और किए गए सुधार दर्ज करें।']
  ],
  IT:[
    ['Record incidents and requests with the checks already performed.','घटनाएँ और अनुरोध दर्ज करें और की गई जाँच लिखें।'],
    ['Troubleshoot assigned systems within approved access and procedures.','स्वीकृत एक्सेस और प्रक्रियाओं के भीतर सौंपे गए सिस्टम की समस्या दूर करें।'],
    ['Document resolution steps, verification and any follow-up required.','समाधान के चरण, सत्यापन और ज़रूरी फ़ॉलो-अप दर्ज करें।']
  ],
  Administration:[
    ['Coordinate assigned facility or office services and track completion.','सौंपी गई सुविधा या कार्यालय सेवाओं का समन्वय करें और उनकी स्थिति देखें।'],
    ['Maintain service records, requests and supporting documents.','सेवा रिकॉर्ड, अनुरोध और सहायक दस्तावेज़ व्यवस्थित रखें।'],
    ['Follow up with vendors and internal teams on unresolved issues.','बची हुई समस्याओं पर विक्रेता और आंतरिक टीमों से बात करें।']
  ],
  Others:[
    ['Carry out assigned work according to the approved instructions.','स्वीकृत निर्देशों के अनुसार सौंपा गया काम करें।'],
    ['Keep records of work completed and issues requiring follow-up.','पूरे काम और फ़ॉलो-अप की समस्याओं का रिकॉर्ड रखें।'],
    ['Communicate progress and raise deviations to the responsible person.','प्रगति बताएँ और निर्देशों से अंतर की जानकारी ज़िम्मेदार व्यक्ति को दें।']
  ]
};

const byLevel={
  trainee:[['Observe the approved method and practise under supervision.','स्वीकृत तरीका देखें और देखरेख में अभ्यास करें।'],['Prepare tools or materials as instructed before starting.','शुरू करने से पहले निर्देश के अनुसार औज़ार या सामग्री तैयार करें।'],['Record learning and act on supervisor feedback.','सीखी बातें दर्ज करें और सुपरवाइज़र के सुझाव अपनाएँ।']],
  entry:[['Prepare the work area and verify the day’s assigned tasks.','कार्यस्थल तैयार करें और दिन का सौंपा काम जाँचें।'],['Complete routine checks within the assigned authority.','मिली अनुमति के भीतर नियमित जाँच पूरी करें।'],['Escalate exceptions and share status at handover.','असामान्य स्थिति बताएँ और हैंडओवर में मौजूदा स्थिति साझा करें।']],
  specialist:[['Complete standard checks and record findings with traceable evidence.','मानक जाँच पूरी करें और प्रमाण के साथ नतीजे दर्ज करें।'],['Check equipment, tools or records before the assigned work.','काम से पहले उपकरण, औज़ार या रिकॉर्ड की जाँच करें।'],['Verify the result and escalate anything outside the approved scope.','परिणाम की पुष्टि करें और स्वीकृत दायरे से बाहर की बात बताएँ।']],
  experienced:[['Diagnose recurring issues and verify the effect of approved corrections.','बार-बार आने वाली समस्या का कारण खोजें और स्वीकृत सुधार का असर जाँचें।'],['Support colleagues with standard methods and handover information.','मानक तरीकों और हैंडओवर की जानकारी से सहकर्मियों की मदद करें।'],['Review records for incomplete checks and follow through on exceptions.','अधूरी जाँच के लिए रिकॉर्ड देखें और असामान्य मामलों का फ़ॉलो-अप करें।']],
  professional:[['Review operating data to identify the cause of deviations.','विचलन का कारण पहचानने के लिए काम के आँकड़े देखें।'],['Evaluate proposed changes against technical, quality and safety requirements.','प्रस्तावित बदलाव की तकनीकी, गुणवत्ता और सुरक्षा आवश्यकताओं से तुलना करें।'],['Document decisions and verify results with relevant teams.','निर्णय दर्ज करें और संबंधित टीमों के साथ परिणाम जाँचें।']],
  lead:[['Allocate work and monitor completion against day-to-day priorities.','काम बाँटें और रोज़ की प्राथमिकताओं के अनुसार पूरा होने की स्थिति देखें।'],['Coordinate handovers and escalate resource or safety issues.','हैंडओवर का समन्वय करें और संसाधन या सुरक्षा समस्याओं की जानकारी दें।'],['Review team records and coach on agreed work standards.','टीम के रिकॉर्ड देखें और तय कार्य मानकों पर मार्गदर्शन दें।']],
  'assistant-manager':[['Coordinate plans and dependencies with related departments.','संबंधित विभागों के साथ योजना और निर्भर कामों का समन्वय करें।'],['Review performance against targets and assign follow-up actions.','लक्ष्य के अनुसार प्रदर्शन देखें और फ़ॉलो-अप का काम सौंपें।'],['Prepare reliable progress and risk updates for management.','प्रबंधन के लिए प्रगति और जोखिम की सही जानकारी तैयार करें।']],
  manager:[['Set team priorities and plan the required people and resources.','टीम की प्राथमिकताएँ तय करें और ज़रूरी लोग तथा संसाधन योजनाबद्ध करें।'],['Review performance indicators and decide which improvements to prioritize.','प्रदर्शन संकेतक देखकर तय करें कि किन सुधारों को पहले करना है।'],['Review risks, compliance and staff development with accountable leads.','ज़िम्मेदार टीम प्रमुखों के साथ जोखिम, अनुपालन और कर्मचारियों के विकास की समीक्षा करें।']]
};

const productionEngineer=[
  ['Monitor daily production against planned targets.','योजना के लक्ष्यों के अनुसार दैनिक उत्पादन देखें।'],
  ['Optimize process parameters and product quality.','प्रक्रिया पैरामीटर और उत्पाद गुणवत्ता में सुधार करें।'],
  ['Analyze production losses and initiate corrective actions.','उत्पादन नुकसान का विश्लेषण करें और सुधारात्मक कार्रवाई शुरू करें।'],
  ['Coordinate with maintenance, quality and planning departments.','रखरखाव, गुणवत्ता और योजना विभागों के साथ समन्वय करें।'],
  ['Prepare production, rejection, wastage and OEE reports.','उत्पादन, रिजेक्शन, वेस्ट और OEE की रिपोर्ट तैयार करें।'],
  ['Ensure compliance with applicable safety standards.','लागू सुरक्षा मानकों का पालन सुनिश्चित करें।']
];

const specialistTasks={
  'Payroll Executive':['Validate attendance and approved changes before preparing payroll inputs.','पेरोल का विवरण तैयार करने से पहले उपस्थिति और स्वीकृत बदलाव जाँचें।'],
  'Recruitment Executive':['Coordinate interviews and maintain candidate status records.','इंटरव्यू का समन्वय करें और उम्मीदवारों की स्थिति का रिकॉर्ड रखें।'],
  'Boiler Operator':['Record boiler operating checks and report abnormal readings promptly.','बॉयलर संचालन की जाँच दर्ज करें और असामान्य रीडिंग तुरंत बताएँ।'],
  'Research Scientist':['Review experimental reproducibility and propose the next validation step.','प्रयोग के दोहराने योग्य होने की समीक्षा करें और अगला सत्यापन सुझाएँ।'],
  'Network Engineer':['Verify network configuration changes and document rollback steps.','नेटवर्क कॉन्फ़िगरेशन के बदलाव जाँचें और वापस लौटने के चरण दर्ज करें।'],
  'Payables Executive':['Match invoices to approved purchase and receipt records before posting.','प्रविष्टि से पहले इनवॉइस का स्वीकृत खरीद और माल प्राप्ति के रिकॉर्ड से मिलान करें।'],
  'Key Account Executive':['Coordinate sample approval and follow-up for assigned key accounts.','सौंपे गए प्रमुख ग्राहकों के नमूना अनुमोदन और फ़ॉलो-अप का समन्वय करें।']
};

export function responsibilitiesFor(department,title){
  const role=roleFor(department,title);
  if(!role)return [];
  const name=departmentFor(department).name;
  if(name==='Production'&&role.name==='Production Engineer')return productionEngineer;
  const level=name==='Fresher'?(/trainee|apprentice/i.test(role.name)?'trainee':'entry'):role.seniority;
  const distinct=specialistTasks[role.name];
  return [...(distinct?[distinct]:[]),...byDepartment[name],...byLevel[level]];
}
